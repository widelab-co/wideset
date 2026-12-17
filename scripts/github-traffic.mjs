#!/usr/bin/env node
// Copies the repository's GitHub traffic to a Google Sheet, because GitHub keeps it for 14 days
// only, and next to it the repository's stars, forks and watchers and the packages' npm downloads.
// Run daily by .github/workflows/github-traffic.yaml; see RELEASING.md for the credentials.
//
// Tab `daily`: one row per day. Each run writes the whole 14-day window again, so a missed run
// leaves no gap. GitHub does not say who cloned: `ci_clones` estimates our own CI's part of `clones`
// by counting the checkout steps of every workflow run, and the rest is not only people.
// Tabs `referrers` and `pages`: one row per source, or per visited page, and run date. GitHub gives
// its top ten of each as 14-day totals, so those numbers overlap from day to day and must not be
// added up.
// Tab `repository`: the totals on each run date. Tab `npm`: downloads per package and day, for the
// last year on every run.
//
// The repository is public, and so are its workflow logs: never log the numbers.
import { createSign } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const DAILY = {
  title: 'daily',
  header: ['date', 'views', 'unique_visitors', 'clones', 'unique_cloners', 'ci_clones'],
  keyColumns: 1,
};
export const REFERRERS = {
  title: 'referrers',
  header: ['date', 'referrer', 'views_last_14_days', 'unique_visitors_last_14_days'],
  keyColumns: 2,
};
export const PAGES = {
  title: 'pages',
  header: ['date', 'path', 'views_last_14_days', 'unique_visitors_last_14_days'],
  keyColumns: 2,
};
export const REPOSITORY = {
  title: 'repository',
  header: ['date', 'stars', 'forks', 'watchers'],
  keyColumns: 1,
};
export const NPM = {
  title: 'npm',
  header: ['date', 'package', 'downloads'],
  keyColumns: 2,
};
const NPM_PACKAGES = ['@wideset/react', 'wideset'];

/** Counts the successful `actions/checkout` steps in `jobs` by the day the job started. */
export function checkoutsByDay(jobs) {
  const days = new Map();
  for (const { started_at, steps = [] } of jobs) {
    const checkouts = steps.filter(
      ({ name, conclusion }) => name.startsWith('Run actions/checkout') && conclusion === 'success',
    ).length;
    if (checkouts === 0) continue;
    const date = started_at.slice(0, 10);
    days.set(date, (days.get(date) ?? 0) + checkouts);
  }
  return days;
}

/** `ciClones` is null when it is not known: its cells are then null, see `mergeRows`. */
export function dailyRows(views, clones, ciClones) {
  const days = new Map();
  const day = (timestamp) => {
    const date = timestamp.slice(0, 10);
    const ci = ciClones && (ciClones.get(date) ?? 0);
    if (!days.has(date)) days.set(date, [date, 0, 0, 0, 0, ci]);
    return days.get(date);
  };
  for (const { timestamp, count, uniques } of views) day(timestamp).splice(1, 2, count, uniques);
  for (const { timestamp, count, uniques } of clones) day(timestamp).splice(3, 2, count, uniques);
  return [...days.values()];
}

export function referrerRows(date, referrers) {
  return referrers.map(({ referrer, count, uniques }) => [date, referrer, count, uniques]);
}

export function pageRows(date, paths) {
  return paths.map(({ path, count, uniques }) => [date, path, count, uniques]);
}

/**
 * npm answers 0 for days before the first release and for recent days it has not counted yet, so
 * zeros at both ends are left out. A later run adds the recent ones.
 */
export function npmRows(name, downloads) {
  const counted = ({ downloads: count }) => count > 0;
  const days = downloads.slice(
    Math.max(downloads.findIndex(counted), 0),
    downloads.findLastIndex(counted) + 1,
  );
  return days.map(({ day, downloads: count }) => [day, name, count]);
}

/**
 * Adds `fresh` to the `stored` rows; a fresh row replaces the stored row with the same key. A null
 * cell keeps the stored value, or stays empty when there is none.
 */
export function mergeRows(stored, fresh, keyColumns) {
  const key = (row) => JSON.stringify(row.slice(0, keyColumns));
  const rows = new Map(stored.map((row) => [key(row), row]));
  for (const row of fresh) {
    const old = rows.get(key(row)) ?? [];
    rows.set(
      key(row),
      row.map((cell, i) => cell ?? old[i] ?? ''),
    );
  }
  return [...rows.values()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}

/** The rows under the header. Throws when the tab holds something this script did not write. */
export function storedRows(values, { title, header }) {
  if (values.length === 0) return [];
  const [first, ...rows] = values;
  if (header.some((name, i) => first[i] !== name)) {
    throw new Error(`Tab "${title}" has another header, expected: ${header.join(', ')}`);
  }
  const bad = rows.findIndex((row) => !/^\d{4}-\d{2}-\d{2}$/.test(row[0]));
  if (bad !== -1) {
    throw new Error(`Tab "${title}", row ${bad + 2}: the date is not text like 2026-01-31`);
  }
  return rows;
}

/** One JSON request, tried up to three times when the network or the server fails. */
export async function request(label, url, options = {}, retryDelay = 2_000) {
  for (let attempt = 1; ; attempt++) {
    const retry = attempt < 3;
    let response;
    try {
      response = await fetch(url, { ...options, signal: AbortSignal.timeout(20_000) });
      if (response.ok) return await response.json();
    } catch (error) {
      if (!retry) throw new Error(`${label}: ${error.message}`);
    }
    if (response && !response.ok && !(retry && response.status >= 500)) {
      const body = await response.json().catch(() => ({}));
      const reason = body.error_description ?? body.error?.message ?? body.message ?? '';
      throw new Error(`${label}: HTTP ${response.status} ${reason}`.trim());
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * retryDelay));
  }
}

/** JSON.parse quotes its input in the error, which would put a part of the key in the public log. */
export function parseServiceAccount(key) {
  try {
    return JSON.parse(key);
  } catch {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_KEY is not valid JSON');
  }
}

async function googleToken({ client_email, private_key }) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const audience = 'https://oauth2.googleapis.com/token';
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: client_email,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: audience,
    iat: now,
    exp: now + 600,
  })}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(private_key, 'base64url');
  const { access_token } = await request('Google sign-in', audience, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  return access_token;
}

async function main() {
  const env = (name) => {
    if (!process.env[name]) throw new Error(`${name} is not set`);
    return process.env[name];
  };
  const repository = env('GITHUB_REPOSITORY');
  const githubToken = env('GITHUB_TOKEN');
  const sheetId = env('TRAFFIC_SHEET_ID');
  const serviceAccount = parseServiceAccount(env('GOOGLE_SERVICE_ACCOUNT_KEY'));

  const github = (path) =>
    request(`GitHub ${path || 'repository'}`, `https://api.github.com/repos/${repository}${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${githubToken}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
  const [{ views }, { clones }, referrers, paths, totals] = await Promise.all([
    github('/traffic/views'),
    github('/traffic/clones'),
    github('/traffic/popular/referrers'),
    github('/traffic/popular/paths'),
    github(''),
  ]);

  const pages = async (path, key) => {
    const items = [];
    for (let page = 1; ; page++) {
      const batch = (await github(`${path}&per_page=100&page=${page}`))[key];
      items.push(...batch);
      if (batch.length < 100) return items;
    }
  };
  /** Every job of every workflow run created on `dates`, earlier attempts included. */
  const ciJobs = async (dates) => {
    const runs = [];
    for (const date of dates) {
      runs.push(...(await pages(`/actions/runs?created=${date}`, 'workflow_runs')));
    }
    const jobs = [];
    const worker = async () => {
      for (let run = runs.pop(); run; run = runs.pop()) {
        jobs.push(...(await pages(`/actions/runs/${run.id}/jobs?filter=all`, 'jobs')));
      }
    };
    await Promise.all(Array.from({ length: 8 }, worker));
    return jobs;
  };

  const accessToken = await googleToken(serviceAccount);
  const sheets = (label, path, options = {}) =>
    request(
      `Google Sheets ${label}`,
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}${path}`,
      {
        ...options,
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      },
    );

  const { sheets: tabs } = await sheets('tabs', '?fields=sheets.properties.title');
  const titles = tabs.map(({ properties }) => properties.title);
  const missing = [DAILY, REFERRERS, PAGES, REPOSITORY, NPM].filter(
    ({ title }) => !titles.includes(title),
  );
  if (missing.length > 0) {
    await sheets('add tabs', ':batchUpdate', {
      method: 'POST',
      body: JSON.stringify({
        requests: missing.map(({ title }) => ({ addSheet: { properties: { title } } })),
      }),
    });
  }

  const save = async (updates) => {
    const data = [];
    for (const [tab, fresh] of updates) {
      const range = `${tab.title}!A:${String.fromCharCode(64 + tab.header.length)}`;
      const { values = [] } = await sheets(
        `read ${tab.title}`,
        `/values/${encodeURIComponent(range)}?valueRenderOption=UNFORMATTED_VALUE`,
      );
      const rows = mergeRows(storedRows(values, tab), fresh, tab.keyColumns);
      data.push({ range: `${tab.title}!A1`, values: [tab.header, ...rows] });
    }
    // RAW: a referrer's name is outside text and must never run as a formula.
    await sheets('write', '/values:batchUpdate', {
      method: 'POST',
      body: JSON.stringify({ valueInputOption: 'RAW', data }),
    });
  };

  const today = new Date().toISOString().slice(0, 10);
  await save([
    [REFERRERS, referrerRows(today, referrers)],
    [PAGES, pageRows(today, paths)],
    [REPOSITORY, [[today, totals.stargazers_count, totals.forks_count, totals.subscribers_count]]],
    [DAILY, dailyRows(views, clones, null)],
  ]);
  console.log('Visits, clones, referrers, pages and repository totals saved to the sheet.');

  // After the save: this takes hundreds of requests, and its failure must not lose the numbers above.
  const dates = new Set([...views, ...clones].map(({ timestamp }) => timestamp.slice(0, 10)));
  const jobs = await ciJobs(dates).catch((error) => {
    console.log(`::warning::ci_clones not updated: ${error.message}`);
    return null;
  });
  if (jobs) {
    await save([[DAILY, dailyRows(views, clones, checkoutsByDay(jobs))]]);
    console.log('CI clones saved to the sheet.');
  }

  const npm = await Promise.all(
    NPM_PACKAGES.map(async (name) => {
      const url = `https://api.npmjs.org/downloads/range/last-year/${name}`;
      return npmRows(name, (await request(`npm ${name}`, url)).downloads);
    }),
  );
  await save([[NPM, npm.flat()]]);
  console.log('npm downloads saved to the sheet.');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(`::error::${error.message}`);
    process.exit(1);
  });
}

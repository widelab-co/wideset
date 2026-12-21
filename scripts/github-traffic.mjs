#!/usr/bin/env node
// Copies the repository's GitHub traffic to a Google Sheet, because GitHub keeps it for 14 days
// only, and next to it the repository's stars, forks and watchers and the packages' npm downloads.
// Run daily by .github/workflows/github-traffic.yaml; see RELEASING.md for the credentials.
//
// Tab `daily`: one row per day. Each run fetches the whole 14-day window again, so a missed run
// leaves no gap. GitHub does not say who cloned: `ci_clones` estimates our own CI's part of `clones`
// by counting the checkout steps of every workflow run, and the rest is not only people. A stored
// estimate only goes up: a later run can miss jobs that started long after their run was created.
// Tabs `referrers` and `pages`: one row per source, or per visited page, and run date. GitHub gives
// its top ten of each as 14-day totals, so those numbers overlap from day to day and must not be
// added up. A second run on the same day replaces that day's rows.
// Tab `repository`: the totals on each run date. Tab `npm`: downloads per package and day, for the
// last year on every run.
// Tab `registry`: downloads of each shadcn registry item from wideset.co per day, for the last 28
// days on every run, as Cloudflare deletes them after about a month. The counts are Cloudflare's
// estimates, and installing one item also downloads the items it depends on. A day Cloudflare
// refuses, or one left out of the run's time for it, is filled in by a later run.
// Tabs `site_pages`, `site_countries` and `site_referrers`: page views on every wideset.co host
// (docs, Storybook, the landing page where Cloudflare proxies it) per day, by page, by visitor
// country and by referring site, for the last 28 days on every run. A page view is an HTML answer
// to a GET: Cloudflare's estimate, bots included.
//
// The repository is public, and so are its workflow logs: never log the numbers.
import { createSign } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const DAILY = {
  title: 'daily',
  header: ['date', 'views', 'unique_visitors', 'clones', 'unique_cloners', 'ci_clones'],
  keyColumns: 1,
  highestColumn: 5,
};
export const REFERRERS = {
  title: 'referrers',
  header: ['date', 'referrer', 'views_last_14_days', 'unique_visitors_last_14_days'],
  snapshot: true,
};
export const PAGES = {
  title: 'pages',
  header: ['date', 'path', 'views_last_14_days', 'unique_visitors_last_14_days'],
  snapshot: true,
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
export const REGISTRY = {
  title: 'registry',
  header: ['date', 'item', 'downloads'],
  keyColumns: 2,
};
export const SITE_PAGES = {
  title: 'site_pages',
  header: ['date', 'host', 'path', 'views'],
  keyColumns: 3,
};
export const SITE_COUNTRIES = {
  title: 'site_countries',
  header: ['date', 'host', 'country', 'views'],
  keyColumns: 3,
};
export const SITE_REFERRERS = {
  title: 'site_referrers',
  header: ['date', 'host', 'referrer', 'views'],
  keyColumns: 3,
};
const CLOUDFLARE_DAYS = 28;
const CLOUDFLARE_TIME = 120_000;
const REGISTRY_QUERY = `query ($zone: string!, $since: Time!, $until: Time!) {
  viewer {
    zones(filter: { zoneTag: $zone }) {
      httpRequestsAdaptiveGroups(
        limit: 10000
        filter: {
          datetime_geq: $since
          datetime_lt: $until
          requestSource: "eyeball"
          clientRequestHTTPHost: "wideset.co"
          clientRequestHTTPMethodName: "GET"
          edgeResponseStatus: 200
          clientRequestPath_like: "/r/%"
        }
      ) {
        count
        dimensions { clientRequestPath }
      }
    }
  }
}`;
const SITE_FILTER = `{
  datetime_geq: $since
  datetime_lt: $until
  requestSource: "eyeball"
  clientRequestHTTPMethodName: "GET"
  edgeResponseStatus: 200
  edgeResponseContentTypeName: "html"
}`;
const SITE_QUERY = `query ($zone: string!, $since: Time!, $until: Time!) {
  viewer {
    zones(filter: { zoneTag: $zone }) {
      pages: httpRequestsAdaptiveGroups(limit: 10000, filter: ${SITE_FILTER}) {
        count
        dimensions { clientRequestHTTPHost clientRequestPath }
      }
      countries: httpRequestsAdaptiveGroups(limit: 10000, filter: ${SITE_FILTER}) {
        count
        dimensions { clientRequestHTTPHost clientCountryName }
      }
      referrers: httpRequestsAdaptiveGroups(limit: 10000, filter: ${SITE_FILTER}) {
        count
        dimensions { clientRequestHTTPHost clientRefererHost }
      }
    }
  }
}`;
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

/** The last `count` whole UTC days before `now`, oldest first. */
export function lastDays(count, now = new Date()) {
  const today = Date.parse(now.toISOString().slice(0, 10));
  return Array.from({ length: count }, (_, i) =>
    new Date(today - (count - i) * 86_400_000).toISOString().slice(0, 10),
  );
}

/** One row per registry item; the index `registry.json` is not an item. */
export function registryRows(date, groups) {
  return groups.flatMap(({ count, dimensions }) => {
    const item = dimensions.clientRequestPath.match(/^\/r\/([^/]+)\.json$/)?.[1];
    return item && item !== 'registry' ? [[date, item, count]] : [];
  });
}

/** The rows of the three site tabs for one day; a visit with no referrer is `(direct)`. */
export function siteRows(date, { pages, countries, referrers }) {
  const rows = (groups, name, empty) =>
    groups.map(({ count, dimensions }) => [
      date,
      dimensions.clientRequestHTTPHost,
      dimensions[name] || empty,
      count,
    ]);
  return {
    pages: rows(pages, 'clientRequestPath', '/'),
    countries: rows(countries, 'clientCountryName', '(unknown)'),
    referrers: rows(referrers, 'clientRefererHost', '(direct)'),
  };
}

/**
 * Runs `fetchDay` for each date in turn, without starting one after `time` milliseconds. Returns the
 * rows of the days that worked and, for each date that failed or was not reached, why.
 */
export async function collectDays(dates, fetchDay, time, now = Date.now) {
  const stop = now() + time;
  const rows = [];
  const missed = [];
  for (const date of dates) {
    try {
      if (now() > stop) throw new Error('out of time');
      rows.push(...(await fetchDay(date)));
    } catch (error) {
      missed.push({ date, reason: error.message });
    }
  }
  return { rows, missed };
}

/** The zone in a Cloudflare GraphQL answer, which reports its errors with HTTP 200. */
export function cloudflareZone({ data, errors }) {
  if (errors?.length) {
    throw new Error(`Cloudflare: ${errors.map(({ message }) => message).join('; ')}`);
  }
  const zone = data?.viewer.zones[0];
  if (!zone) throw new Error('Cloudflare: the token cannot read this zone');
  return zone;
}

const byDate = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

/**
 * Adds `fresh` to the `stored` rows of a tab. In a `snapshot` tab the fresh rows replace every stored
 * row of the `replaced` dates, even when there are no fresh rows. Elsewhere a fresh row replaces the stored row with the same key; a null cell
 * keeps the stored value, or stays empty when there is none, and `highestColumn` never goes down.
 */
export function mergeRows(
  stored,
  fresh,
  { keyColumns, highestColumn, snapshot },
  replaced = fresh.map(([date]) => date),
) {
  if (snapshot) {
    const dates = new Set(replaced);
    return [...stored.filter(([date]) => !dates.has(date)), ...fresh].sort(byDate);
  }
  const key = (row) => JSON.stringify(row.slice(0, keyColumns));
  const rows = new Map(stored.map((row) => [key(row), row]));
  for (const row of fresh) {
    const old = rows.get(key(row)) ?? [];
    const merged = row.map((cell, i) => {
      if (cell === null) return old[i] ?? '';
      return i === highestColumn ? Math.max(cell, Number(old[i]) || 0) : cell;
    });
    rows.set(key(row), merged);
  }
  return [...rows.values()].sort(byDate);
}

/** The dates to look CI runs up for: the day before too, whose runs can start jobs after midnight. */
export function runDates(dates) {
  const [first] = [...dates].sort();
  if (!first) return [];
  const before = new Date(Date.parse(first) - 86_400_000).toISOString().slice(0, 10);
  return [before, ...dates];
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

/** The dates of `missed`, and the first reason, which is usually the reason for all of them. */
export function missedMessage(missed) {
  const dates = missed.map(({ date }) => date).join(', ');
  return `saved, except days Cloudflare did not give: ${dates} (first error: ${missed[0].reason})`;
}

const sameCell = (a, b) => String(a ?? '') === String(b ?? '');

/**
 * The part of a tab to write: from the first row that differs from `values`, the tab as read, to the
 * end of `rows`, the tab as it should be, with blank rows to clear what is left below. Rows are
 * sorted by date, so the days before the oldest changed one are not written again.
 */
export function changedRows(values, rows) {
  const width = Math.max(0, ...rows.map((row) => row.length));
  const differs = (i) => {
    const [a = [], b = []] = [values[i], rows[i]];
    return Array.from({ length: Math.max(width, a.length) }, (_, j) => j).some(
      (j) => !sameCell(a[j], b[j]),
    );
  };
  const length = Math.max(values.length, rows.length);
  let start = 0;
  while (start < length && !differs(start)) start++;
  const blank = Array(width).fill('');
  return {
    start,
    rows: Array.from({ length: length - start }, (_, i) => rows[start + i] ?? blank),
  };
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
  const cloudflareToken = process.env.CLOUDFLARE_ANALYTICS_TOKEN;

  const github = (path) =>
    request(`GitHub ${path || 'repository'}`, `https://api.github.com/repos/${repository}${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${githubToken}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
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

  const { sheets: tabs } = await sheets(
    'tabs',
    '?fields=sheets.properties(title,sheetId,gridProperties)',
  );
  const grids = new Map(tabs.map(({ properties }) => [properties.title, properties]));

  const save = async (tab, fresh, replaced) => {
    if (!grids.has(tab.title)) {
      const { replies } = await sheets(`add ${tab.title}`, ':batchUpdate', {
        method: 'POST',
        body: JSON.stringify({ requests: [{ addSheet: { properties: { title: tab.title } } }] }),
      });
      grids.set(tab.title, replies[0].addSheet.properties);
    }
    const range = `${tab.title}!A:${String.fromCharCode(64 + tab.header.length)}`;
    const { values = [] } = await sheets(
      `read ${tab.title}`,
      `/values/${encodeURIComponent(range)}?valueRenderOption=UNFORMATTED_VALUE`,
    );
    const merged = [tab.header, ...mergeRows(storedRows(values, tab), fresh, tab, replaced)];
    const { start, rows } = changedRows(values, merged);
    if (rows.length === 0) return;
    const { sheetId, gridProperties } = grids.get(tab.title);
    const grow = [
      ['ROWS', start + rows.length - gridProperties.rowCount],
      ['COLUMNS', tab.header.length - gridProperties.columnCount],
    ].filter(([, length]) => length > 0);
    // Keep: a values write that runs past the tab's grid fails instead of adding rows.
    if (grow.length > 0) {
      await sheets(`grow ${tab.title}`, ':batchUpdate', {
        method: 'POST',
        body: JSON.stringify({
          requests: grow.map(([dimension, length]) => ({
            appendDimension: { sheetId, dimension, length },
          })),
        }),
      });
      gridProperties.rowCount = Math.max(gridProperties.rowCount, start + rows.length);
      gridProperties.columnCount = Math.max(gridProperties.columnCount, tab.header.length);
    }
    // RAW: a referrer's name is outside text and must never run as a formula.
    await sheets(`write ${tab.title}`, '/values:batchUpdate', {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'RAW',
        data: [{ range: `${tab.title}!A${start + 1}`, values: rows }],
      }),
    });
  };

  /** Each part runs on its own: one that fails turns the run red and does not stop the others. */
  const part = async (label, run) => {
    try {
      await run();
      console.log(`${label}: saved.`);
    } catch (error) {
      console.error(`::error::${label} failed: ${error.message}`);
      process.exitCode = 1;
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  let traffic;
  await part('Visits and clones', async () => {
    const [{ views }, { clones }] = await Promise.all([
      github('/traffic/views'),
      github('/traffic/clones'),
    ]);
    traffic = { views, clones };
    await save(DAILY, dailyRows(views, clones, null));
  });
  await part('Referrers', async () => {
    const referrers = await github('/traffic/popular/referrers');
    await save(REFERRERS, referrerRows(today, referrers), [today]);
  });
  await part('Pages', async () => {
    await save(PAGES, pageRows(today, await github('/traffic/popular/paths')), [today]);
  });
  await part('Repository totals', async () => {
    const { stargazers_count, forks_count, subscribers_count } = await github('');
    await save(REPOSITORY, [[today, stargazers_count, forks_count, subscribers_count]]);
  });
  await part('npm downloads', async () => {
    const rows = await Promise.all(
      NPM_PACKAGES.map(async (name) => {
        const url = `https://api.npmjs.org/downloads/range/last-year/${name}`;
        return npmRows(name, (await request(`npm ${name}`, url)).downloads);
      }),
    );
    await save(NPM, rows.flat());
  });
  if (cloudflareToken) {
    const cloudflare = async (query, date) => {
      const since = `${date}T00:00:00Z`;
      const until = new Date(Date.parse(since) + 86_400_000).toISOString();
      const answer = await request(
        'Cloudflare analytics',
        'https://api.cloudflare.com/client/v4/graphql',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${cloudflareToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query,
            variables: { zone: env('CLOUDFLARE_ZONE_ID'), since, until },
          }),
        },
      );
      return cloudflareZone(answer);
    };
    const missedDays = (missed) => {
      if (missed.length > 0) throw new Error(missedMessage(missed));
    };
    // One day per request: Cloudflare's free plan refuses longer ranges.
    await part('Registry downloads', async () => {
      const fetchDay = async (date) =>
        registryRows(date, (await cloudflare(REGISTRY_QUERY, date)).httpRequestsAdaptiveGroups);
      const { rows, missed } = await collectDays(
        lastDays(CLOUDFLARE_DAYS),
        fetchDay,
        CLOUDFLARE_TIME,
      );
      await save(REGISTRY, rows);
      missedDays(missed);
    });
    await part('Site visits', async () => {
      const fetchDay = async (date) => [siteRows(date, await cloudflare(SITE_QUERY, date))];
      const { rows, missed } = await collectDays(
        lastDays(CLOUDFLARE_DAYS),
        fetchDay,
        CLOUDFLARE_TIME,
      );
      await save(
        SITE_PAGES,
        rows.flatMap(({ pages }) => pages),
      );
      await save(
        SITE_COUNTRIES,
        rows.flatMap(({ countries }) => countries),
      );
      await save(
        SITE_REFERRERS,
        rows.flatMap(({ referrers }) => referrers),
      );
      missedDays(missed);
    });
  } else {
    console.log('::warning::Cloudflare tabs: skipped, CLOUDFLARE_ANALYTICS_TOKEN is not set.');
  }

  // Last: this takes hundreds of requests and can run into the job's time limit.
  if (!traffic) return;
  const { views, clones } = traffic;
  const dates = new Set([...views, ...clones].map(({ timestamp }) => timestamp.slice(0, 10)));
  const jobs = await ciJobs(runDates(dates)).catch((error) => {
    console.log(`::warning::ci_clones not updated: ${error.message}`);
    return null;
  });
  if (!jobs) return;
  await part('CI clones', () => save(DAILY, dailyRows(views, clones, checkoutsByDay(jobs))));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(`::error::${error.message}`);
    process.exit(1);
  });
}

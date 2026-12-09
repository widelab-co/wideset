/**
 * Registry item downloads, read from Cloudflare's zone analytics for wideset.co. No Worker sits on
 * the install path: /r/* stays static assets, and this reads the requests the edge already logged.
 *
 *   CF_ANALYTICS_API_TOKEN=… CF_ZONE_ID=… node apps/docs/scripts/registry-downloads.mjs [days] [--json]
 *
 * The token needs Zone › Analytics › Read on wideset.co. The adaptive dataset keeps 31 days on
 * every plan, so `days` is 1–30 (default 7). Counts are Cloudflare's sampled estimates.
 */
import { pathToFileURL } from 'node:url';

const ENDPOINT = 'https://api.cloudflare.com/client/v4/graphql';
const DAY = 24 * 60 * 60 * 1000;
const ITEM = /^\/r\/(?!registry\.json$)([^/]+)\.json$/;

const QUERY = `query ($zone: string!, $since: Time!, $until: Time!) {
  viewer {
    zones(filter: { zoneTag: $zone }) {
      httpRequestsAdaptiveGroups(
        limit: 10000
        filter: {
          datetime_geq: $since
          datetime_lt: $until
          requestSource: "eyeball"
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

/** Sums request groups into downloads per item, most downloaded first. */
export function countDownloads(groups) {
  const totals = new Map();
  for (const { count, dimensions } of groups) {
    const item = dimensions.clientRequestPath.match(ITEM)?.[1];
    if (item) totals.set(item, (totals.get(item) ?? 0) + count);
  }
  return [...totals]
    .map(([item, downloads]) => ({ item, downloads }))
    .sort((a, b) => b.downloads - a.downloads || a.item.localeCompare(b.item));
}

/** One window per day, so a plan with a one-day query limit still works. */
export function dayWindows(days, now = new Date()) {
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Array.from({ length: days }, (_, i) => ({
    since: new Date(end - (days - i) * DAY).toISOString(),
    until: new Date(end - (days - i - 1) * DAY).toISOString(),
  }));
}

async function query(token, variables) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.errors?.length || !body.data) {
    const reason =
      body.errors?.map((error) => error.message).join('; ') ||
      `${response.status} ${response.statusText}`;
    throw new Error(`Cloudflare analytics: ${reason}`);
  }
  const [zone] = body.data.viewer.zones;
  if (!zone) throw new Error(`Cloudflare analytics: no zone ${variables.zone} for this token.`);
  return zone.httpRequestsAdaptiveGroups;
}

async function main(args) {
  const { CF_ANALYTICS_API_TOKEN: token, CF_ZONE_ID: zone } = process.env;
  if (!token || !zone) throw new Error('Set CF_ANALYTICS_API_TOKEN and CF_ZONE_ID.');
  const given = args.find((arg) => !arg.startsWith('--'));
  const days = given === undefined ? 7 : Number(given);
  if (!Number.isInteger(days) || days < 1 || days > 30) throw new Error('days must be 1–30.');

  const groups = [];
  for (const window of dayWindows(days)) groups.push(...(await query(token, { zone, ...window })));
  const rows = countDownloads(groups);

  if (args.includes('--json')) {
    console.log(JSON.stringify({ days, items: rows }, null, 2));
    return;
  }
  const total = rows.reduce((sum, row) => sum + row.downloads, 0);
  console.log(`Registry downloads, last ${days} full days (UTC): ${total}\n`);
  console.log('| Item | Downloads |\n| --- | ---: |');
  for (const { item, downloads } of rows) console.log(`| ${item} | ${downloads} |`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}

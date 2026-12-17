// Cases for scripts/github-traffic.mjs. CI runs them in the `build` job:
// node --test 'scripts/*.test.mjs'
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  checkoutsByDay,
  DAILY,
  dailyRows,
  mergeRows,
  npmRows,
  pageRows,
  parseServiceAccount,
  referrerRows,
  request,
  storedRows,
} from './github-traffic.mjs';

const at = (date, count, uniques) => ({ timestamp: `${date}T00:00:00Z`, count, uniques });

describe('dailyRows', () => {
  it('joins views, clones and CI clones by day', () => {
    assert.deepEqual(
      dailyRows(
        [at('2026-12-01', 10, 3)],
        [at('2026-12-01', 50, 7)],
        new Map([['2026-12-01', 20]]),
      ),
      [['2026-12-01', 10, 3, 50, 7, 20]],
    );
  });

  it('writes zeros for a day present in only one of the lists', () => {
    assert.deepEqual(dailyRows([at('2026-12-01', 10, 3)], [at('2026-12-02', 50, 7)], new Map()), [
      ['2026-12-01', 10, 3, 0, 0, 0],
      ['2026-12-02', 0, 0, 50, 7, 0],
    ]);
  });
});

describe('parseServiceAccount', () => {
  it('does not repeat the key in the error', () => {
    assert.throws(() => parseServiceAccount('{"private_key":MIIEvQIBAD"}'), {
      message: 'GOOGLE_SERVICE_ACCOUNT_KEY is not valid JSON',
    });
  });
});

describe('checkoutsByDay', () => {
  it('counts successful checkouts by the day the job started', () => {
    const step = (name, conclusion = 'success') => ({ name, conclusion });
    const job = (date, ...steps) => ({ started_at: `${date}T10:00:00Z`, steps });
    const checkout = 'Run actions/checkout@v4';
    const days = checkoutsByDay([
      job('2026-12-01', step(checkout), step('Post Run actions/checkout@v4')),
      job('2026-12-01', step(checkout), step('Run pnpm test', 'failure')),
      job('2026-12-01', step(checkout, 'failure')),
      job('2026-12-02', step('Run pnpm test')),
    ]);
    assert.deepEqual([...days], [['2026-12-01', 2]]);
  });
});

describe('npmRows', () => {
  const day = (date, downloads) => ({ day: date, downloads });

  it('leaves out zeros at both ends and keeps the ones between', () => {
    const downloads = [0, 5, 0, 7, 0].map((count, i) => day(`2026-12-0${i + 1}`, count));
    assert.deepEqual(npmRows('wideset', downloads), [
      ['2026-12-02', 'wideset', 5],
      ['2026-12-03', 'wideset', 0],
      ['2026-12-04', 'wideset', 7],
    ]);
  });

  it('gives no rows for a package without downloads', () => {
    assert.deepEqual(npmRows('wideset', [day('2026-12-01', 0)]), []);
  });
});

describe('mergeRows', () => {
  it('keeps days GitHub no longer returns and replaces the ones it does', () => {
    const stored = [
      ['2026-11-01', 1, 1, 1, 1],
      ['2026-12-01', 2, 2, 2, 2],
    ];
    const fresh = [
      ['2026-12-02', 4, 4, 4, 4],
      ['2026-12-01', 3, 3, 3, 3],
    ];
    assert.deepEqual(mergeRows(stored, fresh, 1), [
      ['2026-11-01', 1, 1, 1, 1],
      ['2026-12-01', 3, 3, 3, 3],
      ['2026-12-02', 4, 4, 4, 4],
    ]);
  });

  it('keeps the stored CI clones when the lookup failed, and leaves a new day empty', () => {
    const stored = [['2026-12-01', 10, 3, 50, 7, 20]];
    const fresh = dailyRows(
      [at('2026-12-01', 11, 4), at('2026-12-02', 5, 2)],
      [at('2026-12-01', 60, 8), at('2026-12-02', 9, 1)],
      null,
    );
    assert.deepEqual(mergeRows(stored, fresh, 1), [
      ['2026-12-01', 11, 4, 60, 8, 20],
      ['2026-12-02', 5, 2, 9, 1, ''],
    ]);
  });

  it('keeps one referrer row per source and run date', () => {
    const referrers = [
      { referrer: 'Google', count: 1, uniques: 1 },
      { referrer: 'github.com', count: 5, uniques: 2 },
    ];
    const first = mergeRows([], referrerRows('2026-12-01', referrers), 2);
    const sameDay = mergeRows(first, referrerRows('2026-12-01', referrers), 2);
    const nextDay = mergeRows(sameDay, referrerRows('2026-12-02', referrers), 2);
    assert.equal(sameDay.length, 2);
    assert.equal(nextDay.length, 4);
  });
});

describe('pageRows', () => {
  it('keeps one row per page and run date', () => {
    const paths = [
      { path: '/widelab-co/wideset', title: 'Wideset', count: 9, uniques: 4 },
      { path: '/widelab-co/wideset/pulls', title: 'Pull requests', count: 5, uniques: 2 },
    ];
    const first = mergeRows([], pageRows('2026-12-01', paths), 2);
    const sameDay = mergeRows(first, pageRows('2026-12-01', paths), 2);
    const nextDay = mergeRows(sameDay, pageRows('2026-12-02', paths), 2);
    assert.deepEqual(sameDay, [
      ['2026-12-01', '/widelab-co/wideset', 9, 4],
      ['2026-12-01', '/widelab-co/wideset/pulls', 5, 2],
    ]);
    assert.equal(nextDay.length, 4);
  });
});

describe('storedRows', () => {
  it('reads an empty tab as no rows', () => {
    assert.deepEqual(storedRows([], DAILY), []);
  });

  it('refuses a tab with another header', () => {
    assert.throws(() => storedRows([['notes']], DAILY), /another header/);
  });

  it('refuses dates turned into numbers, which would duplicate every day', () => {
    assert.throws(() => storedRows([DAILY.header, [46357, 1, 1, 1, 1]], DAILY), /row 2/);
  });
});

describe('request', () => {
  const answers = (t, ...list) =>
    t.mock.method(globalThis, 'fetch', async () => {
      const next = list.shift();
      if (next instanceof Error) throw next;
      return next;
    });

  it('tries again after a network failure and a server error', async (t) => {
    const ok = Response.json({ done: true });
    const { mock } = answers(t, new Error('timeout'), new Response('', { status: 502 }), ok);
    assert.deepEqual(await request('GitHub', 'https://example.com', {}, 0), { done: true });
    assert.equal(mock.callCount(), 3);
  });

  it('gives up after three failures', async (t) => {
    answers(t, new Error('timeout'), new Error('timeout'), new Error('timeout'));
    await assert.rejects(request('GitHub', 'https://example.com', {}, 0), /GitHub: timeout/);
  });

  it('reports a refused request at once', async (t) => {
    const { mock } = answers(t, Response.json({ message: 'Not Found' }, { status: 404 }));
    await assert.rejects(request('GitHub', 'https://example.com', {}, 0), /HTTP 404 Not Found/);
    assert.equal(mock.callCount(), 1);
  });
});

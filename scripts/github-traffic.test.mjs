// Cases for scripts/github-traffic.mjs. CI runs them in the `build` job:
// node --test 'scripts/*.test.mjs'
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  changedRows,
  checkoutsByDay,
  cloudflareZone,
  collectDays,
  DAILY,
  dailyRows,
  lastDays,
  mergeRows,
  missedMessage,
  npmRows,
  pageRows,
  PAGES,
  parseServiceAccount,
  registryRows,
  request,
  runDates,
  siteRows,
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

describe('lastDays', () => {
  it('gives whole UTC days that end before today', () => {
    assert.deepEqual(lastDays(2, new Date('2026-12-01T15:30:00Z')), ['2026-11-29', '2026-11-30']);
  });
});

describe('registryRows', () => {
  it('keeps the items and leaves out the index and other files', () => {
    const group = (clientRequestPath, count) => ({ count, dimensions: { clientRequestPath } });
    const groups = [
      group('/r/button.json', 3),
      group('/r/registry.json', 9),
      group('/r/styles/theme.css', 2),
    ];
    assert.deepEqual(registryRows('2026-12-01', groups), [['2026-12-01', 'button', 3]]);
  });
});

describe('siteRows', () => {
  it('names a visit with no referrer direct', () => {
    const group = (clientRefererHost) => ({
      count: 2,
      dimensions: { clientRequestHTTPHost: 'wideset.co', clientRefererHost },
    });
    const { referrers } = siteRows('2026-12-01', {
      pages: [],
      countries: [],
      referrers: [group('github.com'), group('')],
    });
    assert.deepEqual(referrers, [
      ['2026-12-01', 'wideset.co', 'github.com', 2],
      ['2026-12-01', 'wideset.co', '(direct)', 2],
    ]);
  });
});

describe('collectDays', () => {
  it('keeps the days that worked when another one fails', async () => {
    const fetchDay = async (date) => {
      if (date === '2026-12-02') throw new Error('refused');
      return [[date, 'button', 1]];
    };
    assert.deepEqual(
      await collectDays(['2026-12-01', '2026-12-02', '2026-12-03'], fetchDay, 1000),
      {
        rows: [
          ['2026-12-01', 'button', 1],
          ['2026-12-03', 'button', 1],
        ],
        missed: [{ date: '2026-12-02', reason: 'refused' }],
      },
    );
  });

  it('starts no day once its time is up', async () => {
    let clock = 0;
    const fetchDay = async (date) => {
      clock += 60;
      return [[date, 'button', 1]];
    };
    const result = await collectDays(
      ['2026-12-01', '2026-12-02', '2026-12-03'],
      fetchDay,
      100,
      () => clock,
    );
    assert.deepEqual(result.missed, [{ date: '2026-12-03', reason: 'out of time' }]);
  });
});

describe('missedMessage', () => {
  it('names the missed dates and the first reason', () => {
    const missed = [
      { date: '2026-12-01', reason: 'Cloudflare: not authorized' },
      { date: '2026-12-02', reason: 'out of time' },
    ];
    assert.equal(
      missedMessage(missed),
      'saved, except days Cloudflare did not give: 2026-12-01, 2026-12-02 (first error: Cloudflare: not authorized)',
    );
  });
});

describe('cloudflareZone', () => {
  it('reports an error sent with HTTP 200', () => {
    assert.throws(() => cloudflareZone({ data: null, errors: [{ message: 'not authorized' }] }), {
      message: 'Cloudflare: not authorized',
    });
  });

  it('reports a zone the token cannot read', () => {
    assert.throws(() => cloudflareZone({ data: { viewer: { zones: [] } } }), /cannot read/);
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
    assert.deepEqual(mergeRows(stored, fresh, DAILY), [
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
    assert.deepEqual(mergeRows(stored, fresh, DAILY), [
      ['2026-12-01', 11, 4, 60, 8, 20],
      ['2026-12-02', 5, 2, 9, 1, ''],
    ]);
  });

  it('never lowers a stored CI count, and raises it', () => {
    const stored = [
      ['2026-12-01', 10, 3, 50, 7, 20],
      ['2026-12-02', 10, 3, 50, 7, ''],
      ['2026-12-03', 10, 3, 50, 7, 4],
    ];
    const fresh = [
      ['2026-12-01', 10, 3, 50, 7, 0],
      ['2026-12-02', 10, 3, 50, 7, 6],
      ['2026-12-03', 10, 3, 50, 7, 9],
    ];
    assert.deepEqual(
      mergeRows(stored, fresh, DAILY).map((row) => row[5]),
      [20, 6, 9],
    );
  });

  it('replaces the whole day in a snapshot tab and keeps the other days', () => {
    const page = (path, count) => ({ path, title: path, count, uniques: 1 });
    const yesterday = pageRows('2026-12-01', [page('/a', 9)]);
    const morning = pageRows('2026-12-02', [page('/a', 8), page('/b', 5)]);
    const evening = pageRows('2026-12-02', [page('/a', 7), page('/c', 6)]);
    const stored = mergeRows(yesterday, morning, PAGES);
    assert.deepEqual(mergeRows(stored, evening, PAGES), [
      ['2026-12-01', '/a', 9, 1],
      ['2026-12-02', '/a', 7, 1],
      ['2026-12-02', '/c', 6, 1],
    ]);
  });

  it('empties the day in a snapshot tab when the new list is empty', () => {
    const stored = [
      ['2026-12-01', '/a', 9, 1],
      ['2026-12-02', '/a', 8, 1],
    ];
    assert.deepEqual(mergeRows(stored, [], PAGES, ['2026-12-02']), [['2026-12-01', '/a', 9, 1]]);
  });
});

describe('changedRows', () => {
  const header = ['date', 'host', 'path', 'views'];
  const stored = [
    header,
    ['2026-12-01', 'wideset.co', '/', 5],
    ['2026-12-02', 'wideset.co', '/', 6],
    ['2026-12-02', 'wideset.co', '/docs', 2],
  ];

  it('writes the header and every row to an empty tab', () => {
    const rows = [header, ['2026-12-01', 'wideset.co', '/', 5]];
    assert.deepEqual(changedRows([], rows), { start: 0, rows });
  });

  it('writes nothing when no row changed', () => {
    assert.deepEqual(
      changedRows(
        stored,
        stored.map((row) => [...row]),
      ),
      { start: 4, rows: [] },
    );
  });

  it('leaves the rows before the oldest changed day alone', () => {
    const rows = [...stored.slice(0, 2), ['2026-12-02', 'wideset.co', '/', 7], stored[3]];
    assert.deepEqual(changedRows(stored, rows), { start: 2, rows: rows.slice(2) });
  });

  it('appends new days after the stored ones', () => {
    const added = ['2026-12-03', 'wideset.co', '/', 1];
    assert.deepEqual(changedRows(stored, [...stored, added]), { start: 4, rows: [added] });
  });

  it('clears the rows left below when a day has fewer rows than before', () => {
    const rows = [...stored.slice(0, 2), ['2026-12-02', 'wideset.co', '/', 8]];
    assert.deepEqual(changedRows(stored, rows), {
      start: 2,
      rows: [
        ['2026-12-02', 'wideset.co', '/', 8],
        ['', '', '', ''],
      ],
    });
  });

  it('reads a number stored as a number and an empty cell the sheet left out as unchanged', () => {
    const values = [DAILY.header, ['2026-12-01', 1, 1, 1, 1]];
    const rows = [DAILY.header, ['2026-12-01', 1, 1, 1, 1, '']];
    assert.deepEqual(changedRows(values, rows), { start: 2, rows: [] });
  });
});

describe('runDates', () => {
  it('adds the day before the earliest date', () => {
    assert.deepEqual(runDates(new Set(['2026-12-02', '2026-12-01'])), [
      '2026-11-30',
      '2026-12-02',
      '2026-12-01',
    ]);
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

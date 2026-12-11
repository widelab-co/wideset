import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { countDownloads, dayWindows } from './registry-downloads.mjs';

const group = (path, count) => ({ count, dimensions: { clientRequestPath: path } });

describe('registry downloads', () => {
  it('sums requests per item, most downloaded first', () => {
    const rows = countDownloads([
      group('/r/button.json', 3),
      group('/r/card.json', 5),
      group('/r/button.json', 4),
    ]);
    assert.deepEqual(rows, [
      { item: 'button', downloads: 7 },
      { item: 'card', downloads: 5 },
    ]);
  });

  it('leaves out the registry index and anything that is not an item', () => {
    const rows = countDownloads([
      group('/r/registry.json', 9),
      group('/r/styles/theme.css', 2),
      group('/r/nested/item.json', 1),
    ]);
    assert.deepEqual(rows, []);
  });

  it('covers whole UTC days ending before today', () => {
    const windows = dayWindows(2, new Date('2026-12-08T15:30:00Z'));
    assert.deepEqual(windows, [
      { since: '2026-12-06T00:00:00.000Z', until: '2026-12-07T00:00:00.000Z' },
      { since: '2026-12-07T00:00:00.000Z', until: '2026-12-08T00:00:00.000Z' },
    ]);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { proposal, importReview } from './pair.js';

const line = 'approved-v1\tridge\t1\tglass\t960\t432fcba5-95cf-4beb-adee-8e1a549b2123\n';

test('exports a revision-bound proposal and displays the reviewed pair', () => {
  assert.equal(proposal(960), 'pair-v1\tridge\t0\tglass\t960\n');
  assert.throws(() => proposal(959));
  const rows = importReview(line, 960).bookings;
  assert.deepEqual(rows.map(row => row.start), [960, 840]);
});

test('an unrelated, stale, truncated or multi-line receipt cannot change the screen', () => {
  for (const text of [line.replace('glass', 'guest'), line.replace('\t1\t','\t0\t'),
      line.slice(0, -5), line + line, proposal(960)]) {
    assert.throws(() => importReview(text, 960));
  }
  assert.throws(() => importReview(line, 1080));
});

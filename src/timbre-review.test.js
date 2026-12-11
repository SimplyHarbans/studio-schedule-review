import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { destinationIssue, proposalLine, readSnapshot, reviewOutcome } from './timbre-review.js';

const source = JSON.parse(readFileSync(new URL('./fixtures/timbre-pilot-report.json', import.meta.url)));
const snapshot = readSnapshot(source);
const [booking] = snapshot.bookings;
const id = 'f1234567-1234-4444-a444-123456789abc';

test('reads the real report and never forwards approval, invoice, or customer ID', () => {
  assert.equal(booking.booking_id, 'f94e4649d1aa4207bc4dfb00ca08f848');
  assert.equal(booking.amount_minor, 54000);
  const line = proposalLine(snapshot, booking, 'Cedar', '13:00', id);
  assert.deepEqual(line.split('\t'), ['timbre-change-v1', id, booking.booking_id, 'R-101',
    'Cedar', '10:00', '54000', 'Cedar', '13:00']);
  assert.equal(source.bookings[0].slot, '10:00');
});

test('rejects no-op or occupied destinations and duplicate booking rows', () => {
  assert.match(destinationIssue(snapshot, booking, 'Birch', '10:00'), /occupied/);
  assert.match(destinationIssue(snapshot, booking, 'Cedar', '10:00'), /different/);
  assert.throws(() => readSnapshot({ ...source, bookings: [source.bookings[0], source.bookings[0]] }), /repeats/);
});

test('reads a narrow recovered handoff without inferring availability or consent', () => {
  const recovered = readSnapshot({ schema: source.schema, bookings: source.bookings, events: [] });
  assert.deepEqual(recovered.bookings, snapshot.bookings);
  assert.deepEqual(recovered.occupied, []);
});

test('matches only a complete decision for exactly this proposal, including a repeat', () => {
  const proposal = proposalLine(snapshot, booking, 'Cedar', '13:00', id);
  for (const outcome of ['approved', 'declined', 'outdated']) {
    const decision = outcome + '\t' + proposal + '\n';
    assert.equal(reviewOutcome(decision, proposal), outcome);
    assert.equal(reviewOutcome(decision, proposal), outcome);
    assert.throws(() => reviewOutcome(decision + decision, proposal), /does not match/);
    assert.throws(() => reviewOutcome(decision.replace('13:00', '16:00'), proposal), /does not match/);
  }
});

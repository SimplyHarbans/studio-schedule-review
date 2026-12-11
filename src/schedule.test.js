import assert from 'node:assert/strict';
import test from 'node:test';
import { applyDecision, conflicts, initialBookings } from './schedule.js';

const liveDecision = (action, extra = {}) => ({ room: 'live', conflictId: 'ridge', action, ...extra });

test('adjacent sessions and simultaneous sessions in different rooms are allowed', () => {
  assert.deepEqual(conflicts(initialBookings, { room: 'live', start: 960, end: 1020 }), []);
  assert.deepEqual(conflicts(initialBookings, { room: 'iso', start: 840, end: 960 }), []);
  assert.equal(conflicts(initialBookings, { room: 'live', start: 950, end: 1000 }).length, 1);
});

test('a conflict requires an explicit and current decision', () => {
  for (const action of ['', 'book', 'wrong']) {
    assert.throws(() => applyDecision(initialBookings, liveDecision(action)));
  }
  assert.throws(() => applyDecision(initialBookings, liveDecision('move', { conflictId: 'outdated', laterStart: 960 })), /current/);
});

test('keep leaves the schedule intact and the request unbooked', () => {
  const result = applyDecision(initialBookings, liveDecision('keep'));
  assert.equal(result.bookings, initialBookings);
  assert.match(result.message, /unbooked/);
});

test('switch and direct booking place the request in the available room', () => {
  for (const decision of [liveDecision('switch'), { action: 'book', room: 'iso' }]) {
    const { bookings } = applyDecision(initialBookings, decision);
    assert.equal(bookings[0], initialBookings[0]);
    assert.equal(bookings[1].room, 'iso');
    assert.throws(() => applyDecision(bookings, decision), /already booked/);
  }
});

test('move preserves the reservation duration and adds the request atomically', () => {
  const { bookings } = applyDecision(initialBookings, liveDecision('move', { laterStart: 1080 }));
  assert.deepEqual(bookings.map(({ id, room, start, end }) => [id, room, start, end]), [
    ['ridge', 'live', 1080, 1200], ['glass', 'live', 840, 960],
  ]);
  assert.equal(initialBookings[0].start, 840);
});

test('reject a blocked move, blocked alternative, unknown room and unsupported later time', () => {
  const bookings = [...initialBookings,
    { id: 'other', room: 'live', start: 990, end: 1050 },
    { id: 'iso-other', room: 'iso', start: 840, end: 960 },
  ];
  assert.throws(() => applyDecision(bookings, liveDecision('move', { laterStart: 960 })), /occupied/);
  assert.throws(() => applyDecision(bookings, liveDecision('switch')), /alternative/);
  assert.throws(() => applyDecision(bookings, liveDecision('move', { laterStart: 800 })), /choose/i);
  assert.throws(() => applyDecision(bookings, { room: 'outside', action: 'book' }), /fits/);
  assert.equal(bookings.length, 3);
  assert.equal(bookings[0].start, 840);
});

test('refuse to make a decision that would leave a second overlap unresolved', () => {
  const bookings = [...initialBookings, { id: 'extra', room: 'live', start: 900, end: 930 }];
  assert.throws(() => applyDecision(bookings, liveDecision('move', { laterStart: 960 })), /current/);
});

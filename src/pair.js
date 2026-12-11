import { applyDecision, initialBookings, laterStarts } from './schedule.js';

// One versioned fixture. The coordinator can preview the proposed change but
// the approval exercise in the companion service must return the same slot.
export function proposal(start) {
  if (!laterStarts.includes(start)) throw new Error('Unsupported start time.');
  return ['pair-v1', 'ridge', 0, 'glass', start].join('\t') + '\n';
}

export function importReview(text, start) {
  proposal(start);
  const cells = text.replace(/\r?\n$/, '').split('\t');
  if (cells.length !== 6 || cells.slice(0, 5).join('\t') !==
      ['approved-v1', 'ridge', 1, 'glass', start].join('\t') ||
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(cells[5])) {
    throw new Error('This result does not match the selected change. Check the revision and time.');
  }
  const outcome = applyDecision(initialBookings, {
    room: 'live', action: 'move', conflictId: 'ridge', laterStart: start,
  });
  return { ...outcome, review: cells[5] };
}

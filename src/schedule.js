export const rooms = Object.freeze([
  Object.freeze({ id: 'live', name: 'Live Room', detail: 'Large tracking room', capacity: 8 }),
  Object.freeze({ id: 'iso', name: 'Isolation Room', detail: 'Compact ensemble room', capacity: 4 }),
]);

export const request = Object.freeze({ id: 'glass', name: 'Glass Echo', size: 4, start: 840, end: 960 });
export const initialBookings = Object.freeze([
  Object.freeze({ id: 'ridge', name: 'Ridge Meridian', size: 5, room: 'live', start: 840, end: 960 }),
]);
export const laterStarts = Object.freeze([960, 1080]);

const time = minutes => [Math.floor(minutes / 60), minutes % 60]
  .map(part => String(part).padStart(2, '0')).join(':');
export const timeRange = ({ start, end }) => [time(start), time(end)].join('–');
export const roomName = id => rooms.find(room => room.id === id)?.name;
export const conflicts = (bookings, slot) => bookings.filter(booking =>
  booking.room === slot.room && booking.start < slot.end && slot.start < booking.end);

const fits = (roomId, session) => rooms.some(room => room.id === roomId && room.capacity >= session.size);
export const movedSlot = (booking, start) => ({ ...booking, start, end: start + booking.end - booking.start });

export function applyDecision(bookings, { room, action, conflictId, laterStart }) {
  if (bookings.some(booking => booking.id === request.id)) throw new Error('Session already booked.');
  if (!fits(room, request)) throw new Error('Choose a room that fits the session.');
  const incoming = { ...request, room };
  const overlaps = conflicts(bookings, incoming);

  if (overlaps.length === 0 && action === 'book') {
    return { bookings: [...bookings, incoming], message: `Glass Echo booked in the ${roomName(room)} at ${timeRange(incoming)}.` };
  }
  if (overlaps.length !== 1 || overlaps[0].id !== conflictId) {
    throw new Error('Review the current room availability before applying a decision.');
  }

  const existing = overlaps[0];
  if (action === 'keep') {
    return { bookings, message: `${existing.name} kept its reservation. Glass Echo was left unbooked.` };
  }
  if (action === 'switch') {
    const alternative = rooms.find(candidate => candidate.id !== room &&
      fits(candidate.id, incoming) && conflicts(bookings, { ...incoming, room: candidate.id }).length === 0);
    if (!alternative) throw new Error('No alternative room is available.');
    return applyDecision(bookings, { room: alternative.id, action: 'book' });
  }
  if (action === 'move' && laterStarts.includes(laterStart)) {
    const moved = movedSlot(existing, laterStart);
    if (conflicts([...bookings.filter(booking => booking.id !== existing.id), incoming], moved).length === 0) {
      return {
        bookings: [...bookings.map(booking => booking.id === existing.id ? moved : booking), incoming],
        message: `${existing.name} moved to ${timeRange(moved)}. Glass Echo booked in the ${roomName(room)} at ${timeRange(incoming)}.`,
      };
    }
    throw new Error('The later slot is occupied.');
  }
  throw new Error('Choose how to handle the existing reservation.');
}

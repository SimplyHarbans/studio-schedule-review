import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { proposal, importReview } from './pair.js';
import {
  applyDecision, conflicts, initialBookings, laterStarts, movedSlot, request, roomName, rooms, timeRange,
} from './schedule.js';
import './style.css';

function Choice({ name, value, checked, onChange, children }) {
  return (
    <label className="choice">
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
      <span className="choice-copy">{children}</span>
    </label>
  );
}

function App() {
  const [room, setRoom] = useState('live');
  const [action, setAction] = useState('');
  const [laterStart, setLaterStart] = useState(laterStarts[0]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState('');
  const roomHeading = useRef(null);
  const restart = useRef(null);
  useEffect(() => {
    if (result) restart.current.focus();
  }, [result]);
  const bookings = result?.bookings ?? initialBookings;
  const [conflict] = conflicts(bookings, { ...request, room });
  const alternative = rooms.find(candidate => candidate.id !== room && candidate.capacity >= request.size &&
    conflicts(bookings, { ...request, room: candidate.id }).length === 0);

  function submit(event) {
    event.preventDefault();
    try {
      if (pending) {
        setResult(importReview(receipt, laterStart));
        setPending(false);
      } else if (conflict && action === 'move') {
        setPending(true);
      } else {
        setResult(applyDecision(bookings, { room, action: conflict ? action : 'book', conflictId: conflict?.id, laterStart }));
      }
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }

  function reset() {
    setPending(false);
    setReceipt('');
    setRoom('live');
    setAction('');
    setLaterStart(laterStarts[0]);
    setResult(null);
    setError('');
    roomHeading.current.focus();
  }

  return (
    <>
      <header className="masthead"><div>Copperline Studio</div></header>
      <main>
        <h1>Place a studio session</h1>
        <p className="brief">
          <strong>Session brief</strong><span>{request.name}</span>
          <span>{request.size} performers</span><span>{timeRange(request)}</span>
        </p>
        <form onSubmit={submit} className="workspace">
          <section className="panel" aria-labelledby="rooms-title">
            <h2 id="rooms-title" tabIndex={-1} ref={roomHeading}>Choose a room</h2>
            <p>Compare rooms for the requested time.</p>
            <fieldset className="room-options" aria-label="Room" disabled={Boolean(result || pending)}>
              {rooms.map(candidate => {
                const occupied = conflicts(bookings, { ...request, room: candidate.id }).length > 0;
                return (
                  <Choice key={candidate.id} name="room" value={candidate.id} checked={room === candidate.id}
                    onChange={() => { setRoom(candidate.id); setAction(''); setError(''); }}>
                    <strong>{candidate.name}</strong>
                    <span>{candidate.detail} · Up to {candidate.capacity} performers</span>
                    <span>Requested time {timeRange(request)}</span>
                    <b className={occupied ? 'tag amber' : 'tag'}>{occupied ? 'Reserved' : 'Available'}</b>
                  </Choice>
                );
              })}
            </fieldset>
          </section>
          <section className="panel decision" aria-labelledby="decision-title">
            <div role="status">{result && <><h2 id="decision-title">Decision recorded</h2><p>{result.message}</p></>}</div>
            {result ? (
              <>
                <h3>Resulting schedule</h3>
                {result.review && <p className="review-id">Imported fixture approval · {result.review}</p>}
                <ul className="bookings">
                  {[...bookings].sort((a, b) => a.start - b.start).map(booking =>
                    <li key={booking.id}><strong>{booking.name}</strong><span>{roomName(booking.room)} · {timeRange(booking)}</span></li>)}
                </ul>
                <button type="button" ref={restart} onClick={reset}>Start over</button>
              </>
            ) : pending ? (
              <>
                <h2 id="decision-title">Awaiting review</h2>
                <p role="status">The schedule is unchanged. Ridge Meridian would move to {timeRange(movedSlot(conflict, laterStart))}. Glass Echo would take {timeRange(request)}.</p>
                <p><a download="proposal.tsv" href={'data:text/tab-separated-values;charset=utf-8,' + encodeURIComponent(proposal(laterStart))}>Download the proposal</a> and run the <a href="https://github.com/SimplyHarbans/SpringSecurity-#review-a-pair">Java approval exercise</a>.</p>
                <label htmlFor="review">Paste the returned line, including tabs</label>
                <textarea id="review" rows="3" value={receipt} onChange={e => setReceipt(e.target.value)} />
                <p>The file demonstrates a handoff between two local examples. Anyone can edit it.</p>
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={!receipt}>Read review result</button>
                <button type="button" onClick={reset}>Cancel proposal</button>
              </>
            ) : (
              <>
                <h2 id="decision-title">{conflict ? 'Scheduling conflict' : 'Room available'}</h2>
                {conflict ? (
                  <>
                    <p>The {roomName(room)} is already reserved at this time.</p>
                    <div className="reservation"><strong>Conflicting reservation</strong>
                      <span><b>{conflict.name}</b><br />{roomName(room)} · {timeRange(conflict)}</span>
                    </div>
                    <fieldset className="decision-options">
                      <legend>What would you like to do?</legend>
                      <Choice name="action" value="keep" checked={action === 'keep'} onChange={() => setAction('keep')}>
                        <strong>Keep the reservation</strong><span>Leave Glass Echo unbooked.</span>
                      </Choice>
                      {alternative && <Choice name="action" value="switch" checked={action === 'switch'} onChange={() => setAction('switch')}>
                        <strong>Use another room</strong><span>Book Glass Echo in the {alternative.name} at {timeRange(request)}.</span>
                      </Choice>}
                      <Choice name="action" value="move" checked={action === 'move'} onChange={() => setAction('move')}>
                        <strong>Move the reservation</strong><span>Move {conflict.name} later and give Glass Echo the requested slot.</span>
                      </Choice>
                    </fieldset>
                    {action === 'move' && (
                      <label className="later">New time for {conflict.name}
                        <select value={laterStart} onChange={event => setLaterStart(Number(event.target.value))}>
                          {laterStarts.map(start => <option key={start} value={start}>{timeRange(movedSlot(conflict, start))}</option>)}
                        </select>
                      </label>
                    )}
                  </>
                ) : <p>Book Glass Echo in the {roomName(room)} at {timeRange(request)}.</p>}
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={Boolean(conflict && !action)}>{action === 'move' ? 'Prepare proposal' : conflict ? 'Apply decision' : 'Book session'}</button>
              </>
            )}
          </section>
        </form>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

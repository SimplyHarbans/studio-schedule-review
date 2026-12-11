import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import sample from './fixtures/timbre-pilot-report.json';
import { destinationIssue, MAX_RECEIPT_BYTES, MAX_REPORT_BYTES, proposalLine, readSnapshot, reviewOutcome, rooms, slots } from './timbre-review.js';
import './review.css';

const sampleSnapshot = readSnapshot(sample);
const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'NOK', currencyDisplay: 'code' });
const reviewer = 'https://github.com/SimplyHarbans/SpringSecurity-/tree/review/timbre-booking-change#review-a-timbre-booking';
const resultText = {
  approved: ['Approved for planning', 'The reviewer accepted this proposal for planning. The recorded reservation is unchanged.'],
  declined: ['Proposal declined', 'The reviewer declined this change. Keep the recorded reservation.'],
  outdated: ['Proposal outdated', 'The proposal no longer fits the supplied review snapshot. Load a current report before drafting again.'],
};

function App() {
  const [snapshot, setSnapshot] = useState(sampleSnapshot);
  const [source, setSource] = useState('Recorded Timbre report');
  const [id, setId] = useState(sampleSnapshot.bookings[0].booking_id);
  const [room, setRoom] = useState('Cedar');
  const [slot, setSlot] = useState('10:00');
  const [line, setLine] = useState('');
  const [outcome, setOutcome] = useState('');
  const [reportError, setReportError] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reading, setReading] = useState(false);
  const sourceRead = useRef(0);
  const receiptRead = useRef(0);
  const sourceInput = useRef(null);
  const receiptInput = useRef(null);
  const handoffHeading = useRef(null);
  const booking = snapshot.bookings.find(row => row.booking_id === id);
  const issue = destinationIssue(snapshot, booking, room, slot);

  function clearReview() {
    receiptRead.current += 1;
    if (receiptInput.current) receiptInput.current.value = '';
    setLine('');
    setOutcome('');
    setReviewError('');
  }

  function select(row) {
    setId(row.booking_id);
    setRoom(rooms.includes(row.room) ? row.room : rooms[0]);
    setSlot(row.slot);
    clearReview();
  }

  function load(next, label) {
    setSnapshot(next);
    setSource(label);
    select(next.bookings[0]);
    setReportError('');
    setReading(false);
  }

  async function importReport(event) {
    const file = event.target.files[0];
    if (!file) return;
    const read = ++sourceRead.current;
    clearReview();
    setReading(true);
    setReportError('');
    try {
      if (file.size > MAX_REPORT_BYTES) throw new Error('The report exceeds 128 KB.');
      const next = readSnapshot(JSON.parse(await file.text()));
      if (read === sourceRead.current) load(next, file.name);
    } catch (error) {
      if (read !== sourceRead.current) return;
      setReading(false);
      setReportError(error instanceof SyntaxError ? 'The selected report is not valid JSON.' : error.message);
    }
  }

  function prepare(event) {
    event.preventDefault();
    if (issue || reading || reportError) return;
    setLine(proposalLine(snapshot, booking, room, slot, crypto.randomUUID()));
    setOutcome('');
    setReviewError('');
    handoffHeading.current.focus();
  }

  async function importDecision(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    const read = ++receiptRead.current;
    setReviewError('');
    try {
      if (file.size > MAX_RECEIPT_BYTES) throw new Error('The decision exceeds 1 KB.');
      const status = reviewOutcome(await file.text(), line);
      if (read !== receiptRead.current) return;
      if (outcome && status !== outcome && status !== 'outdated') {
        throw new Error('A different decision is already shown for this proposal.');
      }
      setOutcome(status);
    } catch (error) {
      if (read === receiptRead.current) setReviewError(error.message);
    }
  }

  return (
    <>
      <a className="skip-link" href="#content">Skip to booking review</a>
      <header className="mast">
        <div className="frame mast-inner">
          <a className="wordmark" href="./">Studio Schedule</a>
          <nav aria-label="Studio exercises">
            <a href="./" aria-current="page">Booking review</a>
            <a href="./copperline.html">Copperline demonstration</a>
          </nav>
        </div>
      </header>
      <main id="content" className="frame">
        <div className="intro">
          <h1>Review a studio booking</h1>
          <p>Compare a recorded Timbre booking with a proposed change and send it for independent review.</p>
        </div>
        <div className="workspace">
          <section className="source" aria-labelledby="source-title">
            <h2 id="source-title">Timbre report</h2>
            <label htmlFor="report-file">Open a local report</label>
            <input id="report-file" type="file" accept=".json,application/json" ref={sourceInput} onChange={importReport} />
            <button className="secondary" onClick={() => {
              sourceRead.current += 1;
              sourceInput.current.value = '';
              load(sampleSnapshot, 'Recorded Timbre report');
            }}>Use recorded Timbre report</button>
            {reportError && <p role="alert" className="error">{reportError} The previous report is still shown.</p>}
            <p className="source-note" role="status">{reading ? 'Reading report…' : source}</p>
            <div className="source-booking">
              <h3>Confirmed booking</h3>
              {snapshot.bookings.length > 1 && (
                <label>Request
                  <select value={id} onChange={event => select(snapshot.bookings.find(row => row.booking_id === event.target.value))}>
                    {snapshot.bookings.map(row => <option key={row.booking_id} value={row.booking_id}>{row.request_id}</option>)}
                  </select>
                </label>
              )}
              <dl>
                <div><dt>Request</dt><dd>{booking.request_id}</dd></div>
                <div><dt>Booking ID</dt><dd className="identifier">{booking.booking_id}</dd></div>
              </dl>
            </div>
          </section>

          <section className="recorded" aria-labelledby="current-title">
            <h2 id="current-title">Current booking</h2>
            <p>Confirmed in the source report.</p>
            <dl className="comparison">
              <div><dt>Room</dt><dd>{booking.room}</dd></div>
              <div><dt>Start</dt><dd>{booking.slot}</dd></div>
              <div><dt>Approved price</dt><dd>{money.format(booking.amount_minor / 100)}</dd></div>
            </dl>
          </section>

          <section className="proposed" aria-labelledby="proposed-title">
            <h2 id="proposed-title">Proposed change</h2>
            <p>Choose a step-free room and a start time.</p>
            <form onSubmit={prepare}>
              <div className="comparison">
                <label className="choice" htmlFor="proposed-room"><span>Room</span>
                  <select id="proposed-room" value={room} onChange={event => { setRoom(event.target.value); clearReview(); }}>
                    {rooms.map(value => <option key={value}>{value}</option>)}
                  </select>
                </label>
                <label className="choice" htmlFor="proposed-start"><span>Start</span>
                  <select id="proposed-start" value={slot} onChange={event => { setSlot(event.target.value); clearReview(); }}>
                    {slots.map(value => <option key={value}>{value}</option>)}
                  </select>
                </label>
              </div>
              <p className="guidance" role="status">{issue || 'Check availability and price separately.'}</p>
              <button type="submit" disabled={Boolean(issue || reading || reportError || line)}>Prepare proposal</button>
            </form>
          </section>
        </div>

        <section className="handoff" aria-labelledby="handoff-title">
          <h2 id="handoff-title" tabIndex={-1} ref={handoffHeading}>Independent review</h2>
          {line ? (
            <>
              <p>Review {booking.room} at {booking.slot} → {room} at {slot}. The recorded booking stays unchanged.</p>
              <ol>
                <li><a download="timbre-proposal.tsv" href={'data:text/tab-separated-values;charset=utf-8,' + encodeURIComponent(line + '\n')}>Download proposal</a>.</li>
                <li>Open <a href={reviewer}>Studio Schedule Approvals</a> with a separately selected report snapshot.</li>
                <li><label htmlFor="decision-file">Open the returned decision file</label>
                  <input id="decision-file" type="file" accept=".tsv,text/tab-separated-values,text/plain" ref={receiptInput} onChange={importDecision} />
                </li>
              </ol>
              <p>The returned file is an unsigned local review record.</p>
              {reviewError && <p role="alert" className="error">{reviewError}</p>}
              <div className="outcome" role="status">
                {outcome ? <><h3>{resultText[outcome][0]}</h3><p>{resultText[outcome][1]}</p></> : 'Awaiting a review decision.'}
              </div>
              <button className="secondary" onClick={clearReview}>Discard local proposal</button>
            </>
          ) : <p>Prepare a proposal to compare the two booking options with a reviewer.</p>}
        </section>
      </main>
      <footer className="frame">Local synthetic exercise. Decisions don’t update a calendar or carry customer consent.</footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

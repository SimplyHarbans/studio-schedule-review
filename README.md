# Studio schedule review · React

[Portfolio in one minute](https://simplyharbans.github.io/#overview) · [Measure what happens to the reviewer’s queue](https://simplyharbans.github.io/blog/review-time/)

<a id="separate-a-proposed-move-from-an-accepted-change"></a>

## Who agreed to move the rehearsal?

A musician accepted Cedar at 10:00. Moving that booking to 13:00 keeps the room and the price intact, but changes the agreement. I built the review UI to make that distinction explicit.

[Build and test scripts](package.json) · [Java approval service](https://github.com/SimplyHarbans/studio-schedule-approvals#review-a-timbre-booking) · [Compare the read-only views](https://simplyharbans.github.io/studio-workspace/)

The browser prepares a proposal. The service checks it against an independently selected report. A returned decision must refer to the proposal under review.

[Try an approval change](https://simplyharbans.github.io/workspace/#/demo) · [Inspect human approval in a release](https://simplyharbans.github.io/ai-engineering/?logic=version&release=approval#walkthrough)

## Run the proposal exchange

Use the booking review at the Vite home page to draft a room or start-time change from a local Timbre report. Open **Copperline demonstration** for the original room conflict exercise.

```sh
npm ci
npm run dev
npm test
npm run build
```

Choose **Use recorded Timbre report** or open a local `timbre.pilot.v1` report. The recorded fixture is a byte-for-byte copy of the [published Timbre pilot report at website revision `690564d8`](https://raw.githubusercontent.com/SimplyHarbans/simplyharbans.github.io/690564d8c3c82b23eca8557630a74d8cf46f8f71/pilot-report.json), SHA-256 `2bf2c3960b1471b2938cf5b93fb07c2f3273767e8ce58fc602c46cd1438e1353`. For this fixture, choose Cedar at 13:00. The original Cedar booking is at 10:00 and cost NOK 540.00. Birch at 10:00 is occupied in the report.

Prepare and download `timbre-proposal.tsv`. Pass it and a separately selected current report to [Studio Schedule Approvals](https://github.com/SimplyHarbans/studio-schedule-approvals#review-a-timbre-booking). For a first run, give the reviewer `src/fixtures/timbre-pilot-report.json` as the current report. Open the reviewer’s `timbre-decision.tsv` in the browser. Approval is for planning only, and all review outcomes leave the original booking visible. The independent project documents decline, replay, and changed-snapshot checks.

The reviewer matches the recorded booking ID, request, room, start and price against the selected snapshot. The local files are editable and unsigned. The report supplies no complete calendar, end time, transferable consent or proposed price. Room choices cover the two step-free rooms in the Timbre fixture. Confirm suitability and current availability separately. Files stay local.

## Copperline demonstration

[Companion Spring example](https://github.com/SimplyHarbans/studio-schedule-approvals) · [More studio projects](https://simplyharbans.github.io/#timbre)

Glass Echo needs two hours for four performers. The Live Room has more space, but Ridge Meridian already reserved it. The Isolation Room fits the group and is available. This interactive demo lets a coordinator see those trade-offs and decide exactly what to do with the existing reservation.

## Run locally

Use Node.js 22.12 or newer and npm. From this repository root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The dependency install may contact the npm registry. The running demo uses local, fictional data and makes no service calls.

```sh
npm test       # Scheduling rules using Node's built-in runner
npm run build  # Production bundle written to dist/
```

## Try the decision

- **Keep the reservation** leaves Glass Echo unbooked and protects Ridge Meridian's slot.
- **Use another room** places Glass Echo in the Isolation Room at the requested time.
- **Move the reservation** prepares a paired change. Download the proposal and use the [Java fixture reviewer](https://github.com/SimplyHarbans/studio-schedule-approvals#review-a-pair). Paste the returned tab-separated line to display the approved schedule. Try changing the time before importing a result. An old revision, wrong time or malformed line leaves the schedule untouched.
- Selecting the available Isolation Room directly lets you book it without a conflict decision.

Each outcome displays the resulting schedule. **Start over** restores the original fixture. Use Tab to move between controls, arrow keys to change a radio selection, and Enter or Space to activate a focused button. Conflict and availability appear in text as well as color.

## Scope

The demo covers one fictional studio day and one incoming request. Changes live in React state and disappear on reload. The exchange format is an editable test fixture. It proves that the two programs agree on a proposed change. Real operations require an authenticated service with durable storage and server-side approval. Run `npm test` without installing React to exercise the scheduling rules and file contract.

---

[Harbans Singh Grewal](https://github.com/SimplyHarbans) · [Software Delivery Intelligence](https://simplyharbans.github.io/ai-engineering/#walkthrough) · [Studio architecture](https://simplyharbans.github.io/timbre/) · [All components](https://simplyharbans.github.io/#projects) · [Engineering blog](https://simplyharbans.github.io/blog/) · [CV](https://simplyharbans.github.io/cv/)

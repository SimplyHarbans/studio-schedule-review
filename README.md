# Studio schedule review · React

<a id="separate-a-proposed-move-from-an-accepted-change"></a>

## Who agreed to move the rehearsal?

A musician accepted Cedar at 10:00 for NOK 540. A coordinator proposes 13:00 in the same room. The React review keeps the original booking visible and checks that the returned decision matches that exact proposal. The new price and the musician’s consent still need confirmation.

[Inspect the review rules](src/timbre-review.js) · [Read the proposal tests](src/timbre-review.test.js) · [Open the Java reviewer](https://github.com/SimplyHarbans/studio-schedule-approvals#review-a-timbre-booking)

This local exercise reads `timbre.pilot.v1` reports. Use the [included pilot](src/fixtures/timbre-pilot-report.json) here. The [current Studio demo](https://simplyharbans.github.io/workspace/#/demo) has a separate export format and its own [Python checker](https://github.com/SimplyHarbans/timbre-acceptance/tree/master/workspace-review). [Explore all demos](https://simplyharbans.github.io/#demos).

## Run locally

With Node.js 22.12 or newer and npm, run the scheduling and file-contract tests from the repository root. They need no React installation.

```sh
npm test
```

To build both views and try them locally, install the locked dependencies and start Vite. Open the URL it prints.

```sh
npm ci
npm run build
npm run dev
```

## Run the proposal exchange

1. Choose **Use recorded Timbre report**. Try Birch at 10:00. A competing booking blocks it. Cedar at 10:00 is already the current booking.
2. Choose Cedar at 13:00, then **Prepare proposal** and **Download proposal**. The file includes the original price in øre and the proposed room and time.
3. Give `timbre-proposal.tsv` and a separately selected report to [Studio Schedule Approvals](https://github.com/SimplyHarbans/studio-schedule-approvals#review-a-timbre-booking). Use `src/fixtures/timbre-pilot-report.json` for the first review. Open the returned `timbre-decision.tsv` in the browser.
4. Change the proposed start to 16:00, prepare a fresh proposal and try the previous decision file. The [review screen](src/review-main.jsx) rejects it. Even a new proposal for the same time has a different ID.

The reviewer can approve a plan, decline it or mark it outdated. All three outcomes preserve the original booking. The unsigned files demonstrate agreement on a proposal. They provide no authenticated identity, complete calendar or proof of customer consent.

The [published fixture](https://raw.githubusercontent.com/SimplyHarbans/simplyharbans.github.io/690564d8c3c82b23eca8557630a74d8cf46f8f71/pilot-report.json) has SHA-256 `2bf2c3960b1471b2938cf5b93fb07c2f3273767e8ce58fc602c46cd1438e1353`.

## Copperline demonstration

Open **Copperline demonstration** for a separate one-day [scheduling exercise](src/schedule.js). Glass Echo needs a room for four from 14:00 to 16:00. Ridge Meridian already holds the Live Room. The Isolation Room fits four and is available.

## Try the decision

- **Keep the reservation** protects Ridge Meridian’s slot and leaves Glass Echo unbooked.
- **Use another room** books Glass Echo in the Isolation Room.
- **Move the reservation** prepares a paired change. Send the proposal to the [Java fixture reviewer](https://github.com/SimplyHarbans/studio-schedule-approvals#review-a-pair) and paste the returned line to display both changes. A stale revision or a different start time fails the [pair check](src/pair.js).

## Scope

Copperline updates a fictional schedule in React state. **Start over** or reloading the page restores the original schedule. Neither exercise updates a live calendar.

---

[Local scripts](package.json) · [Compare React and Angular](https://simplyharbans.github.io/studio-workspace/) · [Studio components](https://simplyharbans.github.io/#timbre) · [Test missing approval](https://simplyharbans.github.io/ai-engineering/?logic=version&release=approval#walkthrough)

[Portfolio in one minute](https://simplyharbans.github.io/#overview) · [Measure what happens to the reviewer’s queue](https://simplyharbans.github.io/blog/review-time/)

[Harbans Singh Grewal](https://github.com/SimplyHarbans) · [Software Delivery Intelligence](https://simplyharbans.github.io/ai-engineering/#walkthrough) · [Studio architecture](https://simplyharbans.github.io/timbre/) · [All components](https://simplyharbans.github.io/#projects) · [Engineering blog](https://simplyharbans.github.io/blog/) · [CV](https://simplyharbans.github.io/cv/)

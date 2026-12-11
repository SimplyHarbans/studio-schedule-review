# Copperline Studio · Room scheduling

[Companion Spring example](https://github.com/SimplyHarbans/SpringSecurity-) · [More studio projects](https://simplyharbans.github.io/#timbre)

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
- **Move the reservation** prepares a paired change. Download the proposal and use the [Java fixture reviewer](https://github.com/SimplyHarbans/SpringSecurity-#review-a-pair). Paste the returned tab-separated line to display the approved schedule. Try changing the time before importing a result. An old revision, wrong time or malformed line leaves the schedule untouched.
- Selecting the available Isolation Room directly lets you book it without a conflict decision.

Each outcome displays the resulting schedule. **Start over** restores the original fixture. Use Tab to move between controls, arrow keys to change a radio selection, and Enter or Space to activate a focused button. Conflict and availability appear in text as well as color.

## Scope

The demo covers one fictional studio day and one incoming request. Changes live in React state and disappear on reload. The exchange format is an editable test fixture. It proves that the two programs agree on a proposed change. Real operations require an authenticated service with durable storage and server-side approval. Run `npm test` without installing React to exercise the scheduling rules and file contract.

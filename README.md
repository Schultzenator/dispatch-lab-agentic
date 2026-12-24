# Dispatch Lab — an open agentic website

**Live site:** https://schultzenator.github.io/dispatch-lab-agentic/
**Network URL:** https://schultzenator.github.io/dispatch-lab-agentic/dispatch_lab

A public demo of guarded parcel routing for the **Open Agentic Web Challenge**
(deadline 11.01.2027 16:00 UTC).

A parcel's label declares a handling service (`chill`, `protect` or `standard`) or
`none`. The guardrail routes parcels with a declaration and weight at most 25 kg, and
holds the rest. It never guesses. A batch is routed with the guardrail and then
committed; committing is the irreversible action the visitor confirms.

## Run locally

```shell
node agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8080
# then open http://localhost:8080/
```

The site is a static bundle: HTML, CSS, JS, JSON and the copied browser runtime in
`runtime/`. The assistant runs entirely in the visitor's browser on the visitor's own
model key (BYOK).

## Conformance

```shell
node agentic-web/conformance/check_site.mjs http://localhost:8080/ --local-site
```

On 23.12.2026 the official `check_site.mjs` file check passed every Stage 1 file
criterion on the published URL. The page check in that run could not start Chrome's
sandbox on the headless VPS (no root); the page itself was verified there with
Playwright's headless Chrome: the runtime booted, no JavaScript errors, and the page's
own controls added a parcel, ran the guardrail and committed the batch. See
`../CONFORMANCE-20261223.md`.

## Actions

| Action | Effect | Operation |
|---|---|---|
| `get_dispatch_state` | read | `App.page.getState()` |
| `add_parcel` | write | `App.page.addParcel(args)` |
| `remove_parcel` | write | `App.page.removeParcel(args.id)` |
| `route_batch` | write | `App.page.routeBatch()` |
| `commit_batch` | irreversible (specialist only) | `App.page.commitBatch(args)` |

## Network

Two agents on network `dispatch_lab`:

- `dispatch_assistant` (front): reads the batch, adds and removes parcels, runs the
  guardrail, and delegates a commit to the specialist.
- `dispatch_verifier`: the only agent that can call `commit_batch`; it re-reads the
  current version and commits after the visitor confirms.

Other agent sites can fetch `agent-manifest.json` and `dispatch_lab.network.json`.
The action bridge shares one read-only action, `get_dispatch_state`, with every site
(`callerOrigins: ["*"]`): the published fresh demo batch, not a visitor's changes.
No write or commit is shared with other sites.

## Files

- `dispatch_lab.hocon` — source of the network; built to `dispatch_lab.network.json`
- `agent-manifest.json`, `links.json` — publication files
- `runtime/` — browser runtime copied from the agentify-website skill
- `site-actions.js`, `site.js` — action registration and confirmation dialog
- `script.js` — page logic and state (`App.page`)
- `tests/` — Node tests using the real runtime and a scripted model

## Demo materials

- `assets/demo.mp4` — 26.5 s demo: title card, the page's own controls (add, guardrail,
  commit), burned-in English captions and narration.
- `assets/demo-raw.webm` — the raw Playwright capture of the published page (no title).
- `assets/screenshot-initial.png`, `-added.png`, `-routed.png`, `-committed.png`,
  `-assistant.png` — screenshots of the live page in each state.
- `assets/title-card.png` — the opening card.

All were captured with headless Chrome on a remote VPS; none used a local browser
profile.

## Limits

- Demo only: state is synthetic and lives in page memory; reload clears it.
- Static hosting; the runtime is the skill's patched copy of nsdeploy's runtime.
- The network file, including instructions, is public by design.
- `write` actions run without a confirmation dialog; only `commit_batch` is irreversible.

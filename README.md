# Dispatch Lab — an open agentic website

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

## Actions

| Action | Effect | Operation |
|---|---|---|
| `get_dispatch_state` | read | `App.page.getState()` |
| `add_parcel` | write | `App.page.addParcel(args)` |
| `remove_parcel` | write | `App.page.removeParcel(args.id)` |
| `route_batch` | write | `App.page.routeBatch()` |
| `commit_batch` | irreversible | `App.page.commitBatch(args)` |

## Network

One agent, `dispatch_assistant`, on network `dispatch_lab`. It calls the five
`website_*` tools above. Other agent sites can fetch `agent-manifest.json` and
`dispatch_lab.network.json`; no site tools are shared through the bridge.

## Files

- `dispatch_lab.hocon` — source of the network; built to `dispatch_lab.network.json`
- `agent-manifest.json`, `links.json` — publication files
- `runtime/` — browser runtime copied from the agentify-website skill
- `site-actions.js`, `site.js` — action registration and confirmation dialog
- `script.js` — page logic and state (`App.page`)
- `tests/` — Node tests using the real runtime and a scripted model

## Limits

- Demo only: state is synthetic and lives in page memory; reload clears it.
- Static hosting; the runtime is the skill's patched copy of nsdeploy's runtime.
- The network file, including instructions, is public by design.
- `write` actions run without a confirmation dialog; only `commit_batch` is irreversible.

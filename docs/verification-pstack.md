# QuickDraw verification PStack

Use the [shared PStack guide](https://github.com/tverderesi/arch_docs/blob/main/verification-pstack.md).
This is a browser-only shared-screen application. The roster lives in Recoil,
the draw owns an in-memory snapshot, and the reveal owns temporary presentation
state. No API, authentication, recipient-specific access control or persistence
for people/assignments exists. Do not claim cryptographic randomness or
privacy against someone controlling the browser. App preferences (theme and
language) may persist. The draw shuffles a copied roster into a single cycle:
for at least three distinct names, each person gives and receives exactly once,
no self-match. It does not sample all possible derangements and does not
support exclusions. Entry rejects exact duplicate strings, not normalized identities.

| Entry | Owner | Invariant and observable evidence |
| --- | --- | --- |
| Home, add/remove | participant_entry / shared roster | Exact duplicates rejected; minimum three people before Start; temporary duplicate feedback restarts from latest rejection |
| Start Draw | draw_results session + pure draw | Copy roster, one cycle with no self-match, every name exactly once, original roster unchanged |
| Results, Next/Previous | useReveal | Cursor stays within roster, only selected recipient visible when revealed, navigation hides previous assignment |
| Reveal and restart timer | useReveal | Two seconds from latest reveal, old timeout cannot hide a newer reveal, no stale reveal after navigation |
| Back/forward, roster edit, restart | Router and draw session | Unchanged roster preserves assignments but not visible reveal; changed roster invalidates; restart clears both roster and assignments; direct fresh results route is unavailable |
| Locale change | i18next | EN, PT-BR, ES catalogs alphabetized and placeholders identical; language changes labels without redrawing or switching participant |
| Storage | Recoil and browser preferences | No roster or assignments in local/session storage, app preferences only |

See [participant entry](../src/features/participant_entry/README.md),
[draw session](../src/features/draw_results/README.md), and [reveal states](results-reveal.md).

Run the exact checks from a clean checkout with Node 24 and npm lockfile:

```sh
npm ci --ignore-scripts
npm run lint:translations
node --test automation/dependabot-patch.test.cjs automation/translation-catalogs.test.cjs
npm test -- --watchAll=false --runInBand
npm run build
```

CI runs these gates on PRs and master. React Testing Library exercises the
real App/router/Recoil with synthetic names and fake clocks, plus isolated draw
and component fixtures. For a built-browser smoke, serve build/ with history fallback, enter three synthetic
names, use the real Start/Reveal/Next/Restart controls, check recipient uniqueness,
reveal expiry and storage, and reload /results to verify it is unavailable.
Verify keyboard and assistive-technology/device behavior separately; do not equate
jsdom or a Chromium smoke with broader device certification. No live participant data, production writes or
deployment setting changes are needed. PR proof records exact commit, checks,
observed behavior and gaps.

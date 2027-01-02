# QuickDraw agent guide

- QuickDraw is a browser-only Secret Santa app on React, TypeScript, CRA and Recoil. Use Node 24 and the existing npm lockfile; do not add pnpm or upgrade CRA/TypeScript as a side effect of a feature change.
- Follow the [PStack verification guide](https://github.com/tverderesi/arch_docs/blob/main/verification-pstack.md) and [QuickDraw feature contract](docs/verification-pstack.md).
- Apply the [React architecture](https://github.com/tverderesi/arch_docs/blob/main/frontend-architecture.md) in vertical slices. Keep draw/reveal rules pure and route/UI wiring thin. The [result reveal invariants](docs/results-reveal.md) are a regression contract: only the selected person's recipient can be shown, the timer is reset by navigation, and participants and assignments are never persisted.
- Keep explicit locale keys for en, pt-BR and es in sync, alphabetized, with identical interpolation placeholders. Language switching must not redraw results or change the selected participant.
- Production deploys from `master`. Use GitHub CI or local builds for PR verification rather than changing the site's preview policy.

## Checks

```sh
npm ci --ignore-scripts
npm run lint:translations
node --test automation/dependabot-patch.test.cjs automation/translation-catalogs.test.cjs
npm test -- --watchAll=false --runInBand
npm run build
```

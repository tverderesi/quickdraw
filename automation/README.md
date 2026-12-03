# QuickDraw patch merge policy

Dependabot opens independent npm patch PRs and groups npm minor updates for manual review. GitHub Actions, major, minor, grouped, transitive-only, prerelease, and ambiguous npm changes are not unattended merges.

The protected gate starts after the normal **CI** workflow has reported a successful pull-request run. It loads its own workflow from the default branch and never checks out PR code or downloads PR artifacts. It requires an authentic, single signed Dependabot commit on an open same-repository PR, the same CI head and tested base, explicit passing install/test/build steps, an authentic successful Vercel preview status, and a change limited to one direct npm package version. Anything it cannot prove stays manual. The only write is an exact-head squash merge using the repository's short-lived GitHub Actions token.

The merge API confirms the expected head atomically but has no expected-base parameter. The gate rechecks the tested base immediately before merging; consider strict server-side required checks as well if direct branch pushes can require CI. GitHub suppresses default-branch push workflows triggered by the built-in token, so the safety checks here happen before the merge. Do not assume a post-merge workflow or production deployment until verified. If GitHub permissions prevent the squash merge, the workflow fails rather than using broader credentials.

## Activation

The workflow is observation-only unless the repository variable `QUICKDRAW_PATCH_AUTOMERGE` is exactly `true`. After merging the workflow itself, leave the variable unset. On the first genuine eligible Dependabot PR, verify the real CI and Vercel runs, read the gate run's “Dry run” notice, and confirm the PR was not merged. If the owner approves activation after that evidence, set the repository variable; otherwise leave it unset. No elevated PAT is needed or used.

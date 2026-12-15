# ReMind 4.0 — Priority Roadmap

Branch: `v4.0-dev`  
Scope: the six priorities explicitly selected by the user.  
Safety boundary: do not modify `v3.6.0`, its tag, or its release. Do not publish a release from this work.

## Progress scale

- 0% — not started.
- 25% — foundation or initial structure exists.
- 50% — a working prototype exists and can be exercised.
- 75% — core behavior is integrated; remaining work is polish, edge cases, and regression testing.
- 100% — acceptance checks pass and the feature is verified.

Percentages below are an initial code-audit estimate, not a claim that the feature is complete.

## Selected priorities and audited starting point

| Priority | Area | Starting estimate | Evidence / remaining work |
|---:|---|---:|---|
| 1 | Data safety and regression tests | 75% | Backup, staged write, interruption recovery, corrupt/stale rejection and future-schema quarantine are implemented and covered. Final CI and app-level restore check remain. |
| 2 | ReMind Arena combat | 75% | Dedicated JSON/CSV pool, one-use-per-run question tracking, boss question budget, multi-hit Boss, pause/resume, abandon and save-failure rollback are integrated. Full CI and manual playthrough remain. |
| 3 | Bosses and monsters | 75% | Four data-driven monster profiles, distinct SVG silhouettes, per-enemy telegraphs, Boss HP scaling and acceptance tests are integrated. Visual playthrough remains. |
| 4 | Fire Spirit | 75% | Tested daily progress, streak, protection, memorial/revival, relic rewards, species forms and mood reactions are integrated. Final UI/persistence playthrough remains. |
| 5 | Companion animations | 75% | Idle float, happy/support reactions and reduced-motion fallback are integrated for the staged SVG companions. Manual visual check remains. |
| 6 | Knowledge-tree animation | 75% | Seedling, growing, mature and dormant states now have stage-aware motion plus reduced-motion fallback. Manual visual check remains. |

## Work sessions (30–60 minutes each)

Each session should end with a focused test, a GitHub commit on this branch, and an updated progress row. If a task cannot be completed safely in one session, split it rather than claiming completion.

| Session | Timebox | Scope | Deliverable / acceptance check | Status |
|---:|---:|---|---|---|
| 0 | 30–45 min | Baseline audit | Confirm branch head, current CI, selected modules and test coverage. No feature percentage increase from inspection alone. | Done: baseline audit; CI run #333 succeeded. |
| 1 | 45–60 min | Data safety | Validate staged payload schema; reject stale/unversioned staged data, preserve future-version staged data, quarantine it without blocking ordinary saves, and test promotion by a later schema. | Code and tests committed; CI run #406 succeeded with the final changes |
| 2 | 45–60 min | Arena combat | Add dedicated uploaded question pool, consume each answer once across the full run, support multi-hit Boss and preserve paused runs; verify wave clear, reward idempotency, question budget and equipment snapshot. | Code and tests committed; CI run #401 includes the final changes; manual playthrough pending |
| 3 | 45–60 min | Bosses and monsters | Define data-driven enemy/Boss profiles, unique art and readable telegraphs; test scaling while preserving existing reward/damage baselines. | Code and tests committed; CI run #401 includes the final changes |
| 4 | 45–60 min | Fire Spirit | Centralize daily progress, goal rewards, streak, protection and memorial transitions; add state-driven companion reactions and tests. | Code and tests committed; CI run #401 includes the final changes |
| 5 | 45–60 min | Companion animation | Add happy/support reactions on top of idle motion and reduced-motion fallback while preserving SVG fallback. | Code and tests committed; CI run #401 includes the final changes |
| 6 | 45–60 min | Knowledge-tree animation | Add seedling/growing/mature/dormant motion and reduced-motion fallback. | Code and tests committed; CI run #401 includes the final changes |
| 7 | 45–60 min | Integration regression | Run the full test suite and Windows installer workflow; inspect artifacts and regressions. | CI run #406 succeeded; installer artifact uploaded and verified; manual Windows playthrough still required |

## Working rules

1. Work only on `v4.0-dev`.
2. Read current files and branch head before every write; never overwrite a newer change.
3. Keep data migrations backward-compatible and preserve the original save before mutation.
4. Do not invent Gacha odds, pity thresholds, reward amounts, or game-balance values as part of these priorities.
5. A session is not complete until its code/test change is committed and CI outcome is checked.
6. Never claim work continues in the background. Progress is updated when a concrete session is performed.
7. Do not create a GitHub Release or modify the stable `v3.6.0` tag.

## Current baseline verification

- Latest feature-code commit at this update: `7849ba02ef5a786b9230e73468b1b4f90e16fa75` (subsequent commits update this roadmap and the regression suite).
- Data-safety commits: schema validation, stale/unversioned rejection, future-schema quarantine, and recovery by a later schema. The final implementation and tests are included in CI run #401.
- GitHub Actions run #401 failed because a renderer regression test still expected the old inline Fire Spirit progression logic; the implementation had been moved into the tested Spirit helper. The assertions were updated.
- GitHub Actions run #406 completed successfully: syntax checks, the complete `npm test` suite, Windows installer build and artifact upload all passed. Run: https://github.com/vietanhkz/flashcard/actions/runs/49529825826.
- Installer artifact: `ReMind-4.0.0-dev.1-Setup.exe` (artifact ID `16873531751`, 152,655,858 bytes, SHA-256 `286e03bf85f1dd9fc93594c7e4f5fc9a599e5ff3ba11896ffdfd89d41faa2efd`). The artifact expires on 2026-12-29.
- The installer was verified as a Windows PE/NSIS executable. This environment cannot launch Windows installers, so a real GUI playthrough is still pending.
- No release has been created. The stable `v3.6.0` tag and release remain untouched.
- Acceptance is not 100% until CI passes and the built Windows app completes a manual playthrough.

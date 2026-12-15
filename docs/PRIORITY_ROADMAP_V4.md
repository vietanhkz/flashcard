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

Percentages below are current progress estimates, not a claim that the feature has passed manual acceptance.

## ReMind 4.0 Base — snapshot scope (15 Dec 2026)

The current development line is being stabilized as a reusable base, not declared a public production release.

- Frozen snapshot branch: `v4.0-base` (created from the tested source plus documentation snapshot; do not use it for ongoing feature commits).
- Active development branch: `v4.0-dev`.
- Stable line `v3.6.0`, its tag and release are not modified.
- No GitHub Release is created from this baseline.
- Beginner guide: [docs/USER_GUIDE_V4.md](./USER_GUIDE_V4.md).
- Recent hardening: Arena CSV import now handles escaped quotes, commas, CRLF and quoted multi-line cells, and rejects malformed quote placement with a readable error. Dedicated regression tests cover these cases.
- GitHub Actions run #409 completed successfully: 139/139 tests, Windows installer build, silent installation smoke test and artifact upload. Manual interactive gameplay acceptance remains open.

## Selected priorities and current status

| Priority | Area | Current estimate | Evidence / remaining work |
|---:|---|---:|---|
| 1 | Data safety and regression tests | 75% | Backup, staged write, interruption recovery, corrupt/stale rejection and future-schema quarantine are implemented and covered. CI passed; app-level restore check remains. |
| 2 | ReMind Arena combat | 85% | Dedicated JSON/CSV pool, cross-wave unique-question tracking, multi-hit Boss, Endless wave progression, pause/reopen/resume, idempotent rewards and save-failure rollback are covered by integration tests. Manual Windows playthrough remains. |
| 3 | Bosses and monsters | 80% | Four data-driven monster profiles, distinct SVG silhouettes, per-enemy telegraphs, Boss HP scaling and a complete four-monster-plus-Boss wave are covered by integration tests. Visual playthrough remains. |
| 4 | Fire Spirit | 75% | Tested daily progress, streak, protection, memorial/revival, relic rewards, species forms and mood reactions are integrated. Final UI/persistence playthrough remains. |
| 5 | Companion animations | 75% | Idle float, happy/support reactions and reduced-motion fallback are integrated for the staged SVG companions. Manual visual check remains. |
| 6 | Knowledge-tree animation | 75% | Seedling, growing, mature and dormant states now have stage-aware motion plus reduced-motion fallback. Manual visual check remains. |

## Work sessions (30–60 minutes each)

Each session should end with a focused test, a GitHub commit on this branch, and an updated progress row. If a task cannot be completed safely in one session, split it rather than claiming completion.

| Session | Timebox | Scope | Deliverable / acceptance check | Status |
|---:|---:|---|---|---|
| 0 | 30–45 min | Baseline audit | Confirm branch head, current CI, selected modules and test coverage. No feature percentage increase from inspection alone. | Done: baseline audit; CI run #333 succeeded. |
| 1 | 45–60 min | Data safety | Validate staged payload schema; reject stale/unversioned staged data, preserve future-version staged data, quarantine it without blocking ordinary saves, and test promotion by a later schema. | Code and tests committed; CI run #407 succeeded with the final changes |
| 2 | 45–60 min | Arena combat | Add dedicated uploaded question pool, consume each answer once across the full run, support multi-hit Boss and preserve paused runs; verify wave clear, reward idempotency, question budget and equipment snapshot. | Code and tests committed; CI run #407 succeeded; manual playthrough pending |
| 3 | 45–60 min | Bosses and monsters | Define data-driven enemy/Boss profiles, unique art and readable telegraphs; test scaling while preserving existing reward/damage baselines. | Code and tests committed; CI run #407 succeeded |
| 4 | 45–60 min | Fire Spirit | Centralize daily progress, goal rewards, streak, protection and memorial transitions; add state-driven companion reactions and tests. | Code and tests committed; CI run #407 succeeded with the final changes |
| 5 | 45–60 min | Companion animation | Add happy/support reactions on top of idle motion and reduced-motion fallback while preserving SVG fallback. | Code and tests committed; CI run #407 succeeded with the final changes |
| 6 | 45–60 min | Knowledge-tree animation | Add seedling/growing/mature/dormant motion and reduced-motion fallback. | Code and tests committed; CI run #407 succeeded with the final changes |
| 7 | 45–60 min | Integration regression | Run the full test suite and Windows installer workflow; inspect artifacts and regressions. | CI run #409 succeeded; installer artifact uploaded and verified; manual Windows playthrough still required |

## Additional stabilization work

| Area | Change | Acceptance |
|---|---|---|
| Arena CSV import | Strict quote-state parser; escaped quotes and embedded newlines supported; malformed quotes rejected instead of silently corrupting question rows. | Regression tests added; CI run #409 passed (139/139 tests). |

## Working rules

1. Work only on `v4.0-dev`.
2. Read current files and branch head before every write; never overwrite a newer change.
3. Keep data migrations backward-compatible and preserve the original save before mutation.
4. Do not invent Gacha odds, pity thresholds, reward amounts, or game-balance values as part of these priorities.
5. A session is not complete until its code/test change is committed and CI outcome is checked.
6. Never claim work continues in the background. Progress is updated when a concrete session is performed.
7. Do not create a GitHub Release or modify the stable `v3.6.0` tag.

## Current baseline verification

- Arena CSV parser hardening commit: `cc3babd2e42a4bc352938d7a58f4045ab5ed2e56`; regression tests: `83000494c204a74b7589db314f2ceea9e011f6a9`.
- Data-safety implementation and tests, including future-schema quarantine and later-schema recovery, passed in CI run #407.
- GitHub Actions run #401 failed because one regression test still expected the old inline Fire Spirit progression logic. Run #402 exposed two additional stale assertions after the tree/Spirit refactors. Those tests were corrected.
- GitHub Actions run #409 completed successfully: JavaScript syntax checks, all 139/139 tests, Windows installer build, silent installation smoke test and artifact upload all passed. Run: https://github.com/vietanhkz/flashcard/actions/runs/49536025013.
- Installer artifact: `ReMind-4.0.0-dev.1-Setup.exe` (artifact ID `16877739858`, 152,662,449 bytes, SHA-256 `d67e6b6516c330eb5d5b0c91741016a4c1ab37f26edac367948f07c5e1dd1839`). The artifact expires on 2026-12-29.
- The installer was verified as a Windows PE/NSIS executable and silently installed successfully on the Windows runner. This environment cannot launch an interactive Windows playthrough, so manual gameplay acceptance is still pending.
- No release has been created. The stable `v3.6.0` tag and release remain untouched.
- Acceptance is not 100% until the built Windows app completes a manual playthrough.


## 8. Arena end-to-end integration hardening (15 Dec 2026)

- `answerArena` now commits combat state, player HP, question consumption, rewards, tree progress and unique-question progress as one save operation. If the safe save fails, the turn and its related rewards/progress are rolled back in memory so the same question can be retried without losing or duplicating rewards.
- Arena surge activation now restores Tempo and effect state when persistence fails.
- Fixed a cross-wave selection bug: `nextArenaWave` previously passed a `Set` to a selector that accepts arrays, which could cause previously answered questions to appear again. It now passes the deduplicated IDs as an array.
- Added `tests/arena-integration.test.cjs`. The integration harness covers start, one-question progress, pause, JSON save/reload, resume from both mid-fight and a cleared-wave result, defeating four monsters and a multi-hit Boss, exact reward totals, entering and clearing later Endless waves, cross-wave no-repeat behavior, and rollback after failed answer/surge saves. It also verifies the legacy `challengeState` remains byte-for-byte unchanged.
- `exitArena` now records the state being paused and `resumeArena` restores that exact state (`running`, `wave-cleared`, `defeated`, or `questions-exhausted`) instead of always forcing combat mode.
- GitHub Actions run #425 completed successfully: JavaScript syntax checks, 143/143 tests, Windows NSIS installer build, silent installation smoke test and artifact upload all passed. Run: https://github.com/vietanhkz/flashcard/actions/runs/49540341368.
- Windows installer artifact: `ReMind-Windows-Installer` (artifact ID `16880365375`, 152,662,691 bytes; expires 2026-12-29). This is a development build, not a stable release.
- The six goals are now covered by integration tests except the final interactive gameplay acceptance on a real user Windows session. Keep Arena at 85%; do not mark 100% until that manual playthrough is recorded.

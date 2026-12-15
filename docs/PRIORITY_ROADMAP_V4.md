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
| 1 | Data safety and regression tests | 75% | Staged write, backup, pending recovery and focused tests exist. Expand interruption/corruption and app-level regression coverage. |
| 2 | ReMind Arena combat | 75%* | Question cursor, per-answer progression, Boss HP scaling, dedicated JSON/CSV question pool, pause/resume and focused pool/combat tests added. Await full CI and manual playthrough before accepting this estimate. |
| 3 | Bosses and monsters | 25% | Encounter generation and Boss naming/health/reward hooks exist. Need distinct enemy definitions, readable telegraphs/attacks, scaling and acceptance tests. |
| 4 | Fire Spirit | 50% | Spirit data normalization, streak stages, species selection, collection, memorial/revival and relic hooks exist. Verify progression UI, save/load and all transitions. |
| 5 | Companion animations | 25% | Four species have staged SVG assets and a basic float treatment. Need state-based idle/happy/support transitions, reduced-motion fallback and visual checks. |
| 6 | Knowledge-tree animation | 25% | Tree progression and stage artwork exist. Need stage-transition/growth motion, reduced-motion fallback and visual checks. |

## Work sessions (30–60 minutes each)

Each session should end with a focused test, a GitHub commit on this branch, and an updated progress row. If a task cannot be completed safely in one session, split it rather than claiming completion.

| Session | Timebox | Scope | Deliverable / acceptance check | Status |
|---:|---:|---|---|---|
| 0 | 30–45 min | Baseline audit | Confirm branch head, current CI, selected modules and test coverage. No feature percentage increase from inspection alone. | Done: baseline audit; CI run #333 succeeded. |
| 1 | 45–60 min | Data safety | Validate staged payload schema; reject stale/unversioned staged data, preserve future-version staged data, and test the recovery decisions. | Code and tests committed; CI pending |
| 2 | 45–60 min | Arena combat | Add dedicated uploaded question pool, consume each answer once, differentiate Boss HP/scaling, preserve paused runs; verify correct/wrong answers, player defeat, wave clear, reward idempotency and equipment snapshot. | Code committed; CI/manual playthrough pending |
| 3 | 45–60 min | Bosses and monsters | Define data-driven enemy/Boss profiles and test HP/damage/reward scaling and encounter validity without changing economy values arbitrarily. | Planned |
| 4 | 45–60 min | Fire Spirit | Verify stage boundaries, species switching, collection deduplication, memorial/revival and persistence; fix gaps found. | Planned |
| 5 | 45–60 min | Companion animation | Add state-driven animation hooks for idle/happy/support, preserve static SVG fallback and respect reduced-motion. | Planned |
| 6 | 45–60 min | Knowledge-tree animation | Add stage-aware growth/transition animation, static fallback and reduced-motion behavior. | Planned |
| 7 | 45–60 min | Integration regression | Run the full test suite and Windows installer workflow; inspect artifacts and regressions. | Planned |

## Working rules

1. Work only on `v4.0-dev`.
2. Read current files and branch head before every write; never overwrite a newer change.
3. Keep data migrations backward-compatible and preserve the original save before mutation.
4. Do not invent Gacha odds, pity thresholds, reward amounts, or game-balance values as part of these priorities.
5. A session is not complete until its code/test change is committed and CI outcome is checked.
6. Never claim work continues in the background. Progress is updated when a concrete session is performed.
7. Do not create a GitHub Release or modify the stable `v3.6.0` tag.

## Current baseline verification

- Branch head at audit: `7287fe8ea12d6b2bfc9a17bdccd8928386248fff`.
- Data-safety session commits: `d550090` (schema validation), `31cdfaf` (stale/unversioned tests), `46b5427` (preserve future-version staged saves), `e00e4e7` (future-version test).
- GitHub Actions run #333: success (syntax checks, `npm test`, Windows installer build and artifact upload).
- This verifies the baseline commit only. Subsequent commits require their own CI verification.
- The data-safety changes above are committed, but their final CI result is not yet confirmed.

# ReMind 4.0 — v3.6.0 Baseline Audit

Audit source: tag v3.6.0, commit de88ab0f1efa9b9ea06f4871a126e1afecbb1d80.  
Working branch: v4.0-dev. This is a source-level audit; the Windows installer has not been executed in this environment.

## 1. Baseline map

| Area | v3.6.0 implementation | v4.0 handling |
|---|---|---|
| Main state | `localStorage` key `remind-desktop-data-v1`, loaded in `app/renderer.js` | Keep key and migrate in-place only after backup and validation |
| Study data | `decks`, `cards`, review `logs`, study preferences and occlusion assets | Preserve study progress and card content; keep large binary payloads out of localStorage |
| XP/profile | Unified `data.xp`, profile XP reconciled with max(existing values) | Preserve XP and level; rewards need idempotent transactions |
| Economy | `app/economy-manager.js`; coin multiplier thresholds 0/1000/2000/3000 with multipliers 1/2/4/5 | Preserve exact thresholds and price rounding |
| Spirit Fire | `data.fireSpirit`; pet, species, streak, best streak, coins, daily progress, inventory, collection, memorials, protection and XP boost flags | Versioned migration; retain all known fields and unknown extension fields |
| Spirit progression | Species: cat/dog/dragon/phoenix; four stages; stage boundaries at 3/10/30 streak | Preserve progression; visual evolution must not mutate gameplay save data |
| Arena | Existing challenge modes in `app/gamification.js`; normal 100Q/30m/300XP/30 coins, hard 150Q/30m/500XP/100 coins, impossible 200Q/0-minute setting/2000XP/500 coins | Audit actual timer behavior before replacing; implement combat and Endless separately |
| Assets | Small SVG assets for items, trees/companions and arena banner; existing companion art paths point to SVG stage assets | Replace/augment selected fantasy game assets with authored high-quality art and real animation; do not change flashcard images |
| Build | Electron 45.7.0; package version 3.6.0; NSIS Windows x64; source includes FSRS 6.0.1 | Keep desktop architecture initially; measure texture/audio loading and installer size as art packs are added |

## 2. Confirmed findings and gaps

1. State is currently loaded directly from JSON in localStorage. The save function writes the entire `data` object in one call and only reports a quota error. There is no visible backup-before-migration layer in this initialization path.
2. Renderer initialization normalizes many top-level arrays and merges defaults into Spirit Fire, but this is not yet a versioned, transactional migration. The standalone `spirit-system.js` helper normalizes known Spirit Fire fields and records collection forms.
3. Spirit Fire data currently includes `pet`, `goalPreset`, `streak`, `bestStreak`, `coins`, `dailyProgress`, `inventory`, `collection`, `memorials`, `protectedNext`, `xpBoostNext`, and `lastGoalDate`. Existing relic IDs include `fireCharm`, `phoenixFeather`, and `reviveHeart`.
4. Challenge modes exist, but the Impossible mode stores `minutes: 0`. The actual challenge start/timer logic must be inspected before changing it; zero cannot safely be interpreted as the user's intended random 10–20 minute rule.
5. The audited `gamification.js` contains challenge/shop/economy logic but no matching `endless` implementation was found by the initial source scan. A dedicated combat state machine and persistence model will be needed rather than layering combat effects onto the existing quiz loop.
6. Current visual assets are predominantly small SVG illustrations. Companion stage files are SVG paths generated from species and stage. CSS includes a floating animation for the current companion image and reduced-motion handling, but that is not equivalent to authored character animation with anticipation, attack, hit, and recovery states.
7. The sidebar still labels the app `V3.5.3` while the document title, stylesheet cache key and package metadata say `3.6.0`. This is a confirmed version-label inconsistency.
8. Existing renderer save error warns about storage being full and suggests exporting a backup and reducing image size. ReMind 4.0 should instead keep large art/audio out of localStorage and must never delete study progress or inventory automatically.

## 3. Data migration contract

- Keep the original localStorage key readable until migration is validated.
- Write a byte-for-byte backup of the original serialized payload before any mutation.
- Add an explicit schema version and migration marker.
- Preserve unknown fields when copying old objects, rather than rebuilding a narrower object and dropping extensions.
- Validate critical arrays, finite numeric values, Spirit Fire species/stage, inventory quantities, and XP before commit.
- Write the migrated payload to a temporary key, read it back, verify its checksum/shape, then promote it to the active key.
- Retain the backup until a later successful launch confirms the new schema is stable.
- Never auto-delete cards, decks, review history, XP, coins, inventory, unlocked forms, memorials, or equipment.

## 4. Implementation order

1. Add migration and safe storage primitives with tests first.
2. Extract challenge question selection and validation without changing existing study behavior.
3. Add a persisted arena combat state machine, unique reward transaction IDs, and recovery tests.
4. Add Endless progression and bank/exit behavior; preserve already-earned kill rewards.
5. Add equipment/drop tables and Gacha pity as a separate deterministic module with injected RNG for tests.
6. Build the fantasy asset manifest and animation runtime; then integrate the high-quality item, tree, companion, monster and boss art packs.
7. Run the full Node test suite and Windows packaging workflow; inspect the built app and record installer size, load time, memory, and frame pacing.

## 5. Decisions still requiring product confirmation

- When a Legendary draw occurs, does it reset Epic pity as well as Legendary pity?
- Are the Epic/Legendary hard-pity thresholds 30/60 draws, with the guarantee on the draw that reaches the threshold?
- If both pity counters are eligible on the same draw, which rarity takes priority?
- What exact soft-pity probability curve should be used?
- What is the exact Endless wave/boss schedule and the bank/defeat settlement rule?

No uncertain rule above is silently implemented in this baseline audit.


## 6. ReMind 4.0 development updates

- Added `app/storage-safety.js` transactional staging: a legacy backup is retained, the next payload is written to a pending key and verified before promotion, and a verified pending payload can be recovered on the next launch after an interrupted write.
- Added tests for pending-write recovery and failed active-record promotion. The original active record remains untouched if backup or staging fails.
- Added `app/arena-combat.js` as a deterministic combat-domain module. It supports enemy and boss HP, correct-hit / wrong-answer counterattack turns, Tempo (maximum 5), Spark streak tiers (3/6/9), debuff progress and cleanse rewards, idempotent enemy reward IDs, and Endless wave transitions that preserve accumulated rewards and player HP.
- Connected the engine to the existing Challenge Mode page as a separate Endless Survival entry, without replacing the legacy timed quiz or changing its 300-question unlock requirement and reward rules.
- Arena currently uses up to 20 unique questions per wave (minimum 10 available), spawns a Boss on every fifth encounter, persists the combat state in the existing local save object, pays each enemy reward once when defeated, preserves earned rewards across defeat/exit, and carries remaining player HP into the next wave.
- Correct answers attack; wrong answers trigger counterattacks. The interface exposes player HP, enemy HP, Tempo, Spark streak tier, debuff progress, a double-XP burst and a debuff-cleansing surge. Even-wave debuffs are progressively cleared by correct answers.
- Added responsive fantasy battlefield styling and custom inline SVG artwork for the normal monster, Boss dragon and Fire Spirit. Hit, counterattack and spirit-strike feedback now have separate CSS animations, with reduced-motion support. This is scalable vector art and lightweight motion, not yet the final high-resolution animated art pack requested for the full release.
- The app shell loads the combat engine and CI syntax-checks both `arena-combat.js` and `gamification.js`. The Windows build workflow is being rerun against the integrated UI.
- Added `app/gacha-system.js` as a configurable, deterministic Gacha core with injected RNG, per-rarity pity counters, explicit pity priority/reset rules, duplicate-to-shard conversion, and transaction IDs that prevent duplicate grants. The engine deliberately refuses to run until drop weights, pity thresholds, reset rules and duplicate shard values are supplied; no arbitrary odds or thresholds are bundled as product defaults.
- Added focused Node tests for configurable hard pity, priority, duplicate conversion, transaction idempotency and invalid/missing pity configuration.
- Gacha UI, equipment inventory integration, and the high-resolution animated asset pack remain unfinished. The Arena uses custom SVG placeholders and CSS motion for now, not the final production character animation set.
- Latest work is on branch `v4.0-dev`; the existing `v3.6.0` tag and release remain unchanged.

- Added `app/equipment-system.js` as a validated equipment-domain layer with fixed slots (weapon, armor, charm, companion), ownership checks, safe equip/unequip operations, revision tracking, and derived stat aggregation. The module does not invent equipment definitions or balance values; stats are supplied by a future approved catalog.
- Initialized the versioned equipment state in the existing renderer save object, so it is persisted through the current save path without replacing or rewriting existing cards, XP, coins, inventory, or Spirit Fire data. Added the script to the app shell and syntax-check workflow.
- Added focused tests for ownership gating, slot replacement, idempotency, derived bonuses, and invalid catalog rejection. Equipment presentation, item catalog, Gacha-to-collection grant wiring, and balance remain future integration work.

- Added a read-only equipment loadout view model that groups catalog entries by the four fixed slots and exposes ownership counts, equipped state, display metadata and supplied stats. It does not mutate save data or grant items, so a future inventory UI can render from one validated projection without duplicating equipment rules.
- Added regression coverage for the loadout projection, missing ownership maps, stale equipped IDs, stable slot ordering, and non-mutation of the persisted equipment state.
- Windows workflow run #318 completed successfully on 2026-12-15. JavaScript syntax checks, the complete Node test suite, Windows NSIS packaging and artifact upload passed; the GitHub Release step was skipped. This validates the run's tested commit (80e20969e88e0219fed2aca88baa9d1ab4555ac6); the subsequent equipment view-model commits are awaiting their own CI run.

- Gacha configuration validation was tightened after review: priority rarities must be unique, every configured pity rarity must appear in the explicit priority order, and at least one weighted rarity must have an item in the active pool. This prevents a configuration from appearing valid while silently making a pity tier unreachable or leaving weighted selection with no candidate. No odds, thresholds, reset policy, or duplicate shard values were changed.

- Gacha pool validation now requires each item to have a non-empty string ID and rejects duplicate IDs before a draw. This prevents ambiguous collection ownership, duplicate detection and grant accounting when malformed pool data is supplied. Added regression coverage for duplicate and non-string IDs; no drop weights, pity rules or shard values changed.


## 9. Equipment inventory read model (15 Dec 2026)

- Added a read-only inventory projection for UI consumers. It exposes owned quantity, slot, rarity, description, stats and equipped state without changing the save payload.
- Unknown inventory IDs are retained in the view as orphaned entries instead of being silently dropped, protecting legacy or future item data from disappearing in the UI.
- Invalid, negative, fractional and zero quantities are excluded from the display projection; the source inventory is never mutated.
- Added regression coverage for equipped markers, quantity handling, orphan preservation and immutability. This is a view model only; inventory UI and item-grant transactions remain separate work.


## 10. Equipment inventory UI wiring (15 Dec 2026)

- Added an equipment section to the existing inventory page. It reads the validated loadout and inventory projections from `equipment-system.js` and displays the four slots, equipped item state, owned quantities and derived bonuses.
- Added equip and unequip actions with save rollback: if the existing transactional storage save fails, the previous equipment state is restored in memory and the user is not shown a success message.
- The view uses an explicitly supplied `data.equipmentCatalog` and `data.equipmentInventory`. Both default to empty values; no item definitions, Gacha drop odds, rarity balance or equipment stats are invented. Unknown inventory entries remain visible as preserved legacy items.
- This is the first UI integration layer. Gacha reward grants, approved equipment catalog, item art and combat stat application remain unfinished.


## 11. Arena equipment-stat integration (15 Dec 2026)

- Arena snapshots the currently equipped bonuses when a run starts. Changing equipment during an active run does not retroactively alter that run.
- Supported combat modifiers: attack and fire add to outgoing damage; defense reduces incoming counterattack damage (minimum zero); hp increases starting and maximum player health.
- Values are normalized to finite non-negative numbers. With no catalog or owned equipment configured, combat retains its previous baseline values.
- Added unit tests for stat normalization, outgoing damage, defense mitigation, health bonus and neutral defaults.
- Critical chance and other unrecognized stats remain display-only until a separate combat rule is specified.


## 12. Fantasy asset manifest groundwork (15 Dec 2026)

- Added `app/assets/fantasy/manifest.json` to inventory current Arena, Spirit, item and Vườn Lửa visual files and distinguish existing SVG placeholders from art still planned.
- The manifest records stable asset IDs, visual roles, intended production-art targets and non-gameplay motion state names. It does not define combat timing, rewards, item values or progression rules.
- Added regression tests that verify unique IDs, existing local paths, safe repository-relative paths, explicit planned entries, and the static/reduced-motion fallback policy.
- This is asset-pipeline groundwork, not a completed high-resolution art pack or runtime animation implementation. Existing SVG assets remain unchanged.


## 13. Arena CSV header regression (15 Dec 2026)

- Windows CI run #365 exposed a real regression in the Vietnamese CSV header mapper: normalized `Phương án B` becomes `phuonganb`, but the alias table only recognized the different spelling `phuongban`. The reordered-header regression test failed (121 passed, 1 failed), so the Windows packaging step was correctly skipped.
- Updated the option-B alias to recognize the normalized header. This is an import-compatibility fix only; it does not change Arena question eligibility, combat rules, encounter schedule, rewards or economy.
- CI run #367 was still in progress when this note was prepared and targets the immediately preceding Arena UI commit, not the CSV fix. The fix has been committed separately and requires its own CI confirmation.


## 14. Arena CSV normalized-header safety (15 Dec 2026)

- The CSV header mapper now rejects duplicate column names after Vietnamese accent/case/punctuation normalization. For example, `Phương án A` and `Phuong an A` resolve to the same normalized key; silently selecting the first column could import the wrong answer choices.
- Added a regression test for this ambiguous-header case. Existing valid reordered Vietnamese headers, UTF-8 BOM, quoted fields, escaped quotes, CRLF and multiline fields remain covered by the Arena question-pool tests.
- This is a fail-fast import validation only. It does not change question eligibility, combat, encounter progression, rewards or economy. The new test and implementation require the next Windows CI run for execution evidence.


## 15. Endless Arena persistence and reward integration (15 Dec 2026)

- Combat turns now save atomically at the application level: if the safe storage write fails, the combat state, player HP, question cursor, XP, coins, tree progression and unique-question progress are restored to their pre-turn values.
- Surge use similarly rolls back Tempo and surge effects on failed persistence.
- Fixed Endless cross-wave question selection to pass a list of previously used IDs into the selector. Answered questions are not reused in later waves.
- Pausing now records the exact prior Arena state. Reopening and resuming restores an active fight or a cleared/failed result screen without forcing the player back into an invalid combat screen.
- Added integration tests for save/reload, mid-fight resume, result-screen resume, four monsters plus a multi-hit Boss, exact XP/coin settlement, later Endless waves, no-repeat questions, failed-save rollback and preservation of the legacy Challenge state.
- GitHub Actions run #425 passed: 143/143 tests, JavaScript syntax checks, Windows NSIS installer build, silent installation smoke test and artifact upload. Development artifact ID: 16880365375. Run: https://github.com/vietanhkz/flashcard/actions/runs/49540341368.
- Manual interactive playthrough on a real Windows desktop remains the final acceptance step. No stable release was created and the v3.6.0 tag/release were not changed.

## 16. Arena encounter identity validation (15 Dec 2026)

- `createState()` now rejects duplicate enemy/Boss IDs within one encounter wave. Arena reward transaction IDs are derived from wave number and encounter ID; duplicate IDs could otherwise cause two distinct defeats to share one idempotency key and silently suppress the second reward.
- Added a regression test proving duplicate encounter IDs fail fast before combat begins.
- This is an input-integrity guard only. It does not change enemy stats, encounter count, reward values, wave schedule, Gacha odds, pity or shard conversion.
- Local execution is not available through the GitHub connector. The change must be confirmed by the next Windows CI run before it is considered verified.

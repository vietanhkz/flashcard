# ReMind 4.0 Official Visual Audit

**Status:** First requested visual migration implemented and CI/install verified; manual visual and performance review remains.  
**Working branch:** `v4.0-visual`  
**Base:** `686d119ba3d061114ca60f64a0416ae2955af515` (`v4.0-dev` at branch creation)  
**Safety:** This branch is isolated from `v4.0-dev`. No files on `v4.0-dev` were changed; no gameplay logic, save schema, item IDs, enemy IDs or economy values were changed.

## Confirmed baseline

- The latest Windows build for the earlier inspected Basic commit completed successfully. The Basic branch has since advanced, so its CI must be rechecked before integration.
- The repository contains `app/assets/fantasy/manifest.json`. This branch versions it as `4.0.0-visual.4`, marks the Arena environment and 13 item icons as upgraded, and records local fallbacks and preload priorities.
- Normal Arena monsters remain procedural SVG in `arenaMonsterArt`; the Hỏa Long Boss and player spirit now resolve dedicated local SVG assets through the Asset Manager.
- Arena motion uses CSS transforms plus impact flashes and a Boss ember aura. Full frame-by-frame Boss animation-state assets are still not present.
- Shop and Fire Spirit relic items use the Asset Manager to resolve local SVGs with lazy loading. Existing item IDs and filenames are preserved.
- Spirit stage art now resolves through the Asset Manager. Four species have four existing stage SVGs each; these 16 stage illustrations have not yet received a full art refresh or dedicated idle/happy/support animation states.
- Arena and other screens use SVG environment backgrounds via CSS. Replacing these requires mapping all call sites, not just swapping one file.
- The Windows package includes `app/**/*`, so assets stored locally under `app/assets` can be packaged without runtime network access.

## Registered manifest assets

| Asset ID | Current path | Finding |
|---|---|---|
| `arena.background` | `app/assets/challenge-arena.svg` | Upgraded Vườn Lửa arena scene |
| `arena.hero` | `app/assets/arena/hero-spirit.svg` | Dedicated Arena player illustration |
| `arena.monster` | procedural SVG in `app/gamification.js` | Four distinct enemy families; no separate files |
| `arena.boss.dragon` | `app/assets/arena/boss-dragon.svg` | Dedicated Hỏa Long Boss illustration |
| `spirit.cat` | `app/assets/spirits/cat-stage-1.svg` | Placeholder; four stages exist |
| `spirit.dog` | `app/assets/spirits/dog-stage-1.svg` | Placeholder; four stages exist |
| `spirit.dragon` | `app/assets/spirits/dragon-stage-1.svg` | Placeholder; four stages exist |
| `spirit.phoenix` | `app/assets/spirits/phoenix-stage-1.svg` | Placeholder; four stages exist |
| `item.fireCharm` | `app/assets/items/fire-charm.svg` | Upgraded fantasy icon |
| `item.phoenixFeather` | `app/assets/items/phoenix-feather.svg` | Upgraded fantasy icon |
| `item.reviveHeart` | `app/assets/items/fire-heart.svg` | Upgraded fantasy icon |
| `world.vuonLua` | `app/assets/shops/vuon-lua-bg.svg` | Existing art; not refreshed in this pass |

Remaining asset families include subject icons, shop banner/background, mountain/forest backgrounds, and 16 Spirit-stage SVGs. The Spirit stages are registered and routed but have not been repainted in this pass.

## Next steps, isolated from Basic

1. Recheck latest `v4.0-dev` HEAD and CI before every integration step.
2. Map all asset IDs to every runtime call site, including Arena, Shop, Inventory, spirits, backgrounds and result screens.
3. Extend the manifest with immutable asset IDs, version/hash, local path, format, dimensions, animation states, fallback and preload priority. Keep this separate from gameplay/save data.
4. Implement a small local-only Asset Manager with static fallback, lazy loading/cache, reduced-motion support and no writes to save data.
5. Migrate one isolated visual family at a time; retain legacy paths until offline and production packaging checks pass.
6. Add automated checks for missing files, invalid manifest paths and unregistered runtime references.
7. Add visual review and measure FPS/memory on target hardware. Do not claim 60 FPS until measured.
8. Rebase onto the latest Basic branch and integrate only through a reviewed PR after Basic stabilizes. Never merge this branch blindly.

## Acceptance status

| Requirement | Status |
|---|---|
| Initial repository asset inventory | Complete for current tracked tree |
| Full runtime usage map | Shop items, Spirit forms, Arena hero and Boss integrated; remaining surfaces still need review |
| Premium item art | All 13 Shop and Spirit relic icons refreshed and routed through the manager |
| Unique animated monster/Boss art | Four distinct procedural monster silhouettes and dedicated Hỏa Long SVG are integrated; animated Boss states remain |
| Combat VFX | Impact flash, Boss ember aura and reduced-motion-safe behavior implemented; final visual tuning remains |
| Runtime Asset Manager | Implemented: immutable local registry, preload/cache, missing-image fallback and safe static fallback |
| Versioned local asset bundle | Implemented: `4.0.0-visual.4` manifest metadata |
| Offline/production asset validation | 158 tests pass; Windows installer build and silent-install smoke test pass; installer is unsigned without a configured code-signing certificate |
| Save/gameplay compatibility | No gameplay/save code changed |
| Challenge compatibility | No Challenge/gameplay/save logic changed; all 158 automated tests pass |
| 60 FPS / memory target | Not measured |

## Implemented in the visual branch

- Added `app/asset-manager.js` and loaded it before the game renderers.
- Registered existing item icons, all 16 Spirit stage illustrations, the Arena background and Vườn Lửa environment.
- Routed Shop item icons and Spirit stage art through stable Asset IDs.
- Added local-only preload/cache behavior, reduced-motion preference detection, same-family image fallback and loop protection.
- Repainted `app/assets/challenge-arena.svg` as a volcanic Vườn Lửa arena scene.
- Extracted the Arena hero and Hỏa Long Boss into reusable local SVG assets and routed both through the Asset Manager.
- Enriched the four procedural enemy families (Slime, Wolf, Guardian and Knight) with distinct silhouettes, markings and glow details.
- Refreshed all 13 Shop and Fire Spirit relic icons into a consistent ornate fantasy SVG set.
- Added automated checks for duplicate IDs, local paths, manifest/runtime consistency, missing-image fallbacks and the Arena SVG.
- Added the `v4.0-visual` branch to the Windows CI workflow. CI run [#468](https://github.com/vietanhkz/flashcard/actions/runs/49545458224) passed on the tested code commit: 158 tests passed, Windows installer built, silently installed and `ReMind.exe` was found.

**Conclusion:** The requested first visual scope (13 item icons, Arena environment, four procedural enemy families, dedicated Boss/player art and combat VFX) is implemented on the isolated branch and passed 158 automated tests plus the Windows installer smoke test. This is code/build verified, not manually visually or performance certified. Remaining work before official integration: review on target screen sizes/devices, measure FPS/memory, refresh the 16 Spirit stage illustrations if they are in the final art scope, and add animated Boss states if desired. `v4.0-dev` remains untouched.


## Latest verified Windows build

- Workflow run: [#468](https://github.com/vietanhkz/flashcard/actions/runs/49545458224)
- Automated tests: **158 passed, 0 failed**.
- Registered local visual assets: **33 files, 60.3 KiB total** (SVG-only bundle; the complete Windows installer is larger because it includes the application runtime).
- Windows setup: built successfully, silent installation succeeded, and `ReMind.exe` was found at the expected user install path.
- Artifact: [ReMind-Windows-Installer](https://github.com/vietanhkz/flashcard/actions/runs/49545458224/artifacts/16881358352) (about 153 MB, retained for 14 days).
- The installer is **not code-signed** because no signing certificate is configured in repository secrets. The workflow also reports existing dependency/action deprecation warnings; they did not fail this build.
- The tested code commit is `9dd53c45`; the current branch head contains only documentation updates after that tested commit. `v4.0-dev` remains unchanged.

## Premium Arena monster artwork update · 2026-12-15

- Added four dedicated local SVG illustrations: molten crystal Slime, magma Dire Wolf, ancient rune Guardian, and Ember Wraith Knight.
- Replaced the normal-enemy runtime renderer with Asset Manager lookups for the four dedicated files. The prior procedural renderer remains as a defensive fallback when the Asset Manager is unavailable.
- Added dedicated registry IDs: `arena.monster.slime`, `arena.monster.wolf`, `arena.monster.guardian`, and `arena.monster.knight`; manifest/runtime version is now `4.0.0-visual.5`.
- Added a subtle monster idle float and drop-shadow treatment, with a reduced-motion override.
- The 13 existing 512×512 ornate fantasy item SVGs remain registered and in use; no item IDs, prices, inventory data, combat rules, or save schema were changed.
- Automated Windows CI for the current head is pending. Do not mark this revision release-ready until that run succeeds and the app has been visually inspected at desktop and narrow viewport sizes.
- This update is isolated to `v4.0-visual`; it is not merged into `v4.0-dev`.


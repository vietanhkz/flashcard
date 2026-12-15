# ReMind 4.0 Official Visual Audit

**Status:** Initial audit complete; visual replacement not started.  
**Audit branch:** `v4.0-visual-audit`  
**Audit base:** `2072cae40534c70e7911276da53e80cab042b82e` on `v4.0-dev`  
**Scope:** Read-only inspection of the current application tree, asset manifest, Arena renderer, shop rendering, and production build configuration.

## 1. Safety boundary

- This work is isolated on `v4.0-visual-audit`; it does not modify `v4.0-dev`.
- The audit branch was created from the inspected `v4.0-dev` HEAD.
- The latest Windows build workflow for that HEAD completed successfully (run 425, conclusion: success).
- No gameplay logic, save schema, item IDs, enemy IDs, economy values, or production assets were changed during this audit.
- The visual branch must be rebased or recreated from the latest `v4.0-dev` HEAD before any integration. Do not merge this audit branch blindly if the Basic work has advanced.

## 2. Confirmed current asset inventory

The repository currently has a central manifest at `app/assets/fantasy/manifest.json`. It explicitly labels the listed SVGs as placeholders and says the manifest is inventory-only, not gameplay/economy data.

| Asset ID | Current asset | Audit finding |
|---|---|---|
| `arena.background` | `app/assets/challenge-arena.svg` | Placeholder; target is painted background |
| `arena.hero` | none | Planned; no character art registered |
| `arena.monster` | none | Planned; no enemy art registered |
| `arena.boss.dragon` | none | Planned; no boss art registered |
| `spirit.cat` | `app/assets/spirits/cat-stage-1.svg` | Placeholder; four-stage family exists |
| `spirit.dog` | `app/assets/spirits/dog-stage-1.svg` | Placeholder; four-stage family exists |
| `spirit.dragon` | `app/assets/spirits/dragon-stage-1.svg` | Placeholder; four-stage family exists |
| `spirit.phoenix` | `app/assets/spirits/phoenix-stage-1.svg` | Placeholder; four-stage family exists |
| `item.fireCharm` | `app/assets/items/fire-charm.svg` | Placeholder |
| `item.phoenixFeather` | `app/assets/items/phoenix-feather.svg` | Placeholder |
| `item.reviveHeart` | `app/assets/items/fire-heart.svg` | Placeholder |
| `world.vuonLua` | `app/assets/shops/vuon-lua-bg.svg` | Placeholder; target is painted environment |

Additional registered SVG families include item icons for double-gold, heart, help, skip, streak-shield, time boosts, XP boosts; shop banner/background; subject icons; hero-mountains and sidebar-forest; and 16 spirit evolution-stage SVGs. Their presence does not prove Premium RPG quality. They still require visual review and usage mapping.

## 3. Confirmed runtime usage and gaps

### Arena

- Arena markup and encounter rendering are currently in `app/gamification.js`.
- `arenaMonsterArt(enemy)` builds inline SVG markup for the boss and regular enemy rather than resolving a registered art asset.
- `arenaSpiritArt()` also builds inline SVG markup.
- The Arena CSS uses CSS gradients, glows, emoji-like rune/orb symbols, and CSS motion for the battlefield.
- Existing motion includes floating, hit recoil, strike, and counter-recoil. These are UI transforms, not complete character animation sets (idle/attack/hit/defeat with dedicated frames).
- The manifest has no current art for the Arena hero, ordinary enemy, or boss dragon.

### Shop and inventory

- `app/gamification.js` renders item images from `./assets/items/<filename>.svg` with lazy loading.
- Item IDs and filenames are coupled in existing shop data. Any future asset migration must preserve IDs and retain a compatibility mapping for filenames.
- Existing item SVGs are lightweight vector illustrations; they are not evidence of the requested high-detail cinematic item art.

### Spirits

- `app/renderer.js` resolves spirit evolution art through `ReMindSpiritUtils.artPath(...)`, with a static SVG fallback.
- The 4 species × 4 stages currently have separate SVG files, but no separate animation-state assets were found in the registered asset inventory.

### Environments

- CSS references `challenge-arena.svg`, `hero-mountains.svg`, `sidebar-forest.svg`, and the Vườn Lửa shop background in multiple screens.
- The Arena and shop environments therefore need an explicit usage map before replacement, not a simple filename swap.

## 4. Architecture findings

- The manifest is a useful starting point but is not yet a runtime Asset Manager.
- `app/index.html` loads `arena-combat.js` and `arena-question-pool.js`; combat rules are separated from the main renderer.
- The current build packages `app/**/*`, so local assets placed under `app/assets` can be included in the desktop build without a remote dependency.
- The manifest already states useful policies: local files only, never mutate save data, respect reduced motion, and use a static fallback.
- No evidence was found in this initial pass of a versioned asset bundle, runtime preload/cache layer, or automated missing-asset validation for the complete manifest.

## 5. Required next work, in safe order

1. Refresh the base from the latest `v4.0-dev` HEAD; do not assume this audit snapshot remains current.
2. Complete a usage map for every item, spirit, monster, boss, background, and effect, including all rendering call sites.
3. Design a stable manifest schema with immutable Asset IDs, version/hash metadata, local paths, dimensions, format, animation states, fallback, and preload priority. Keep gameplay IDs separate.
4. Implement and test a small read-only Asset Manager behind the existing rendering boundary. It must not write to player save data.
5. Replace one isolated asset family at a time on this visual branch. Keep legacy paths available until production packaging and offline loading are verified.
6. Add automated checks for missing manifest paths, invalid image formats, and unregistered runtime references.
7. Add visual regression/manual review and production build checks. Measure FPS and memory on the stated target device before claiming the 60 FPS goal.
8. Only after the Basic branch is stable, rebase the visual branch and integrate through a reviewed PR. Do not merge into the Basic branch while its Arena implementation is actively changing.

## 6. Acceptance status

| Requirement | Initial status |
|---|---|
| Full asset inventory | Partial; repository-wide file inventory captured, full call-site mapping remains |
| Replace all placeholders | Not started |
| Unique premium item art | Not started |
| Unique animated enemy and boss art | Not started |
| Dedicated combat VFX | Not started |
| Central runtime Asset Manager | Not implemented |
| Stable Asset IDs and versioned bundles | Manifest IDs exist; versioned runtime bundles not implemented |
| Offline/production asset validation | Not verified |
| Save/gameplay compatibility | No gameplay or save code changed in this audit |
| Challenge compatibility | Not tested in this visual audit |
| 60 FPS / memory target | Not measured |

**Conclusion:** The repository already has an inventory manifest and some SVG assets, but the Arena still draws its monster, boss, and spirit directly in code. The official visual upgrade is therefore a real asset-and-rendering project, not just a replacement of a few icons. The safe next deliverable is a tested Asset Manager and one isolated asset family, while the Basic branch remains untouched.

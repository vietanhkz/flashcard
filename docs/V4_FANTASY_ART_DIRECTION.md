# ReMind 4.0 Fantasy Visual Standard

Status: implementation baseline for the v4.0-dev branch  
Source baseline: release tag v3.6.0 (commit de88ab0f1efa9b9ea06f4871a126e1afecbb1d80)

## Visual direction

ReMind 4.0 uses a premium fantasy RPG art direction. The supplied visual reference is the style anchor: richly rendered subjects, cinematic lighting, luminous magical accents, deep atmospheric backgrounds, dimensional materials, and a coherent color language. UI icons must not be substituted for the primary illustrations of creatures, trees, equipment, monsters, or bosses.

The user explicitly accepts an installer larger than 1 GB when the added size provides real visual and animation quality. Do not downscale or flatten artwork merely to hit a small installer target.

## Art requirements by asset family

### Equipment and consumables
- Each item has a unique silhouette and material identity (for example forged metal, enchanted wood, flame glass, crystal, leather, or cloth).
- Rarity is communicated through both border treatment and controlled VFX: Common, Special, Rare, Epic, Legendary.
- Provide a clean transparent-background inventory render and a richer presentation render where useful.
- Required states: idle presentation, hover/selection, acquisition reveal, equip/activate, and (where applicable) cooldown or depleted state.

### Knowledge trees and garden
- Species must have distinct silhouettes, branching structures, foliage, blossoms, and seasonal/material details. Recoloring one base tree is not an acceptable substitute for unique species art.
- Growth stages must be visually authored, not only scaled versions of one image.
- Required transitions: seed placement, sprout, growth, mature idle, harvest, and special mutation/rarity reveal where supported by game data.

### Fire Spirit companions
- Preserve the existing four species and their progression data from v3.6.0: cat, dog, dragon, phoenix.
- Author distinct character models/sprite sets for each species and evolution stage.
- Required animation states: idle/breathing, blink, float/move, expression changes, correct-answer celebration, low-HP reaction, battle/action, victory, and evolution.
- Never infer or rewrite the user's saved species, stage, streak, collection, memorials, or perks from visual asset filenames.

### Arena monsters and bosses
- Each enemy needs a readable silhouette, idle loop, attack tell, attack, hit reaction, defeat, and boss entrance/victory presentation.
- Combat feedback must communicate damage, misses, player damage, status effects, and phase changes without obscuring the question UI.

## Animation quality bar

- Prefer authored frame animation or skeletal animation for character motion; use particles and shaders for supporting effects, not as a replacement for character animation.
- Avoid the single-image scale/pulse trick as the only animation.
- Loops must have seamless timing and no visible popping.
- Animation must have clear anticipation, action, and recovery; attacks must communicate direction and impact.
- Effects should be layered: subject motion, secondary motion, particles, lighting, and impact response.
- Respect reduced-motion settings and provide a static fallback.
- Keep animation timing consistent across inventory, garden, companion, and arena contexts.

## Technical asset pipeline

- Keep large art/audio files outside localStorage. Store only stable asset IDs, metadata, and gameplay state there.
- Use lossless source masters and export optimized runtime formats per target. Keep transparency for isolated item/character art.
- Use sprite atlases or skeletal rigs where they improve runtime performance, while retaining source files for future edits.
- Load assets by feature pack (core UI, inventory, garden, companions, arena) and cache decoded resources. Do not block initial app startup on optional packs.
- Keep high-resolution presentation art separate from small inventory thumbnails.
- Add explicit dimensions, frame rate, frame count, scale, pivot, and licensing/source metadata to each animation manifest entry.
- Do not silently replace missing high-quality art with emoji. Show a deliberate fallback and report missing asset IDs in diagnostics.

## Performance and packaging

- A package larger than 1 GB is acceptable when justified by high-quality artwork, animation, and audio.
- Do not impose an arbitrary global asset-size ceiling. Instead measure load time, memory, frame pacing, and package size per asset pack.
- Use lazy loading for non-active areas and release decoded textures when safe.
- Target smooth animation on the supported desktop hardware; measure frame pacing rather than relying only on nominal FPS.
- Never trade away visual fidelity without explicit approval. Compression settings must be visually reviewed.

## Acceptance checklist

- [ ] Equipment art is unique, dimensional, and coherent across all rarity tiers.
- [ ] Tree species and growth stages are individually distinguishable.
- [ ] All four Fire Spirit species retain their existing saved progression and have the required animation states.
- [ ] Arena enemies and bosses have authored combat animation states and readable combat feedback.
- [ ] No primary game asset is represented by emoji.
- [ ] No game artwork or audio payload is stored in localStorage.
- [ ] Reduced-motion fallback exists.
- [ ] Feature packs load independently and missing assets are diagnosable.
- [ ] Visual review is performed at actual in-app display size.
- [ ] Build size, load time, memory, and frame pacing are recorded before release.

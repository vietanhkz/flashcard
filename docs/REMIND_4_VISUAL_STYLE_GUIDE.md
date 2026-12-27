# ReMind 4.0 — Visual Style Guide (Approved Reference)

Status: APPROVED ART DIRECTION  
Target branch: `v4.0-artwork`  
Scope: all 35 production assets and their animation/VFX exports.

## 1. Visual north star

Use the user-approved ReMind 4.0 concept board supplied on 2026-12-15 as the visual north star. The board is a style reference only; it is not a runtime sprite sheet and must never be shipped as a single in-game image.

- Premium dark-fantasy / fantasy-RPG rendering with cinematic 3D-painterly finish.
- Dominant near-black / deep charcoal environments, volcanic red-orange fire, molten gold trim, restrained ember particles and luminous runes.
- Strong silhouette readability, layered materials, believable metal/stone/leather/feather/flame surfaces, dramatic rim light and controlled bloom.
- Characters and creatures should feel like members of one world, while retaining unique silhouettes, proportions and visual identities.
- UI-scale legibility is mandatory. Remove unnecessary micro-detail that disappears at actual display size.
- Isometric pixel-HD maps are a separate but harmonized art family: crisp miniature geometry, rich lighting, fire-lit architecture and saturated environmental accents.

## 2. Color and material language

- Base: obsidian, charcoal, deep navy and dark aubergine.
- Energy: ember orange, vermilion, molten red and warm amber.
- Premium accents: antique gold and bright polished gold used selectively.
- Secondary accents: cyan/blue for arcane or time-related items; violet for rare/evolution rewards.
- Metal: clear edge highlights, engraved details and controlled reflections.
- Stone: fractured edges, rune seams, ash and subtle heat emission.
- Organic forms: layered fur, feather, scales and flame tongues with readable anatomy.

## 3. Asset families

### Arena cast (6)
Hero, Slime Dung Nham, Sói Lửa, Hộ Vệ Đá Lửa, Hiệp Sĩ Hỏa Ngục and Hỏa Long Thần. Each gets isolated transparent artwork, a clean silhouette, separated animation-ready parts and its own state set.

### Shop items (13)
Each item must be a distinct collectible object, not a flat generic symbol. Use material, silhouette and glow color to communicate its gameplay identity. Required states: idle, hover, reveal, activate and VFX.

### Fire Spirits (16)
Four companion families × four evolution stages: Mèo Lửa, Chó Lửa, Rồng Lửa and Phượng Hoàng. Preserve recognizable family identity across all four stages while increasing scale, ornament, energy and complexity. Required states: idle, blink, move, happy, support, battle, victory, evolution and VFX.

## 4. Animation production standard

Do not treat CSS scaling, rotation or glow on a static image as completed character animation.

- Character/enemy: idle, run/move, attack, skill, hit, death, victory.
- Boss: idle, telegraph, attack, hit, phase transition, death, victory, skill.
- Items: idle loop, hover response, reveal, activation burst and return-to-idle.
- Companions: idle, blink, move, happy, support, battle, victory and evolution.
- Use a skeletal/part-rig workflow where practical. Where a rig is not suitable, use authored frame animation with consistent registration, frame dimensions and timing.
- Keep VFX as separate layers where possible so gameplay can trigger them independently.
- Include reduced-motion fallback frames and respect the app's offline-first runtime.

## 5. Required delivery structure

For every production asset, provide:
1. Editable layered source/master.
2. Transparent high-resolution PNG/WebP export.
3. Rig/project data or authored sprite sheets with frame metadata.
4. Runtime-optimized offline export.
5. Animation state map, frame rate, frame bounds, anchor/pivot and loop metadata.
6. Preview sheet and visual QA evidence at desktop and mobile UI sizes.

Suggested layout:
- `app/assets/production/<asset-id>/source/`
- `app/assets/production/<asset-id>/runtime/`
- `app/assets/production/<asset-id>/animation/`
- `app/assets/production/<asset-id>/preview/`

## 6. Acceptance gates

An asset is not complete until all relevant gates pass:
- Style match to the approved concept board.
- Unique, polished artwork with transparent background.
- Correct dimensions, padding, pivots and no baked checkerboard/background.
- All required animation states present and visually coherent.
- Runtime loading through the existing local Asset Manager.
- Offline behavior, reduced-motion fallback and missing-asset fallback verified.
- Desktop and mobile readability verified.
- Performance and regression tests pass.

## 7. Integration safety

- Work only on `v4.0-artwork` until reviewed.
- Do not modify `main`, `v4.0-dev` or stable release branches as part of art production.
- Do not change gameplay, save data, rewards or balancing as a side effect of artwork work.
- Keep existing fallback assets until each replacement passes its acceptance gates.
- Never mark an asset complete because a concept image or contact sheet exists.

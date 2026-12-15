# ReMind 4.0 Arena Animation Audit

## Scope of this pass

- Arena character animation states are now driven by combat outcomes, not random timers.
- Correct answers trigger enemy impact and player strike states.
- Incorrect answers trigger enemy counterattack and player recoil states.
- Enemy defeat triggers a dedicated fall/fade state.
- Local ember, aura, slash, counter and defeat effects are CSS-only and require no network access.
- Reduced-motion preferences disable the added motion effects.
- No combat values, save schema, reward rules, question selection or economy logic are changed.

## Current visual-art status

The four existing monster SVGs are still legacy vector placeholders. They are deliberately marked `placeholder` in the asset manifest and must not be described as premium artwork. The premium target is painterly fantasy game art with layered, rig-ready parts and distinct silhouettes for slime, wolf, guardian and knight. A static illustration alone is not a substitute for a rigged animation source.

## Required next production stage

1. Produce four distinct high-resolution creature illustrations and a separate Boss illustration.
2. Prepare layered source files for head, torso, limbs, armor, weapon, cape, eyes and emissive effects.
3. Rig the layers and author Idle, Attack, Hit, Death and Boss phase animations.
4. Export optimized local runtime assets and integrate them through Asset Manager.
5. Verify actual Arena screenshots, reduced-motion behavior, offline loading and Windows packaging.

## Verification

- `tests/arena-animation.test.cjs` checks event-state hooks, animation keyframes and reduced-motion support.
- `tests/fantasy-asset-manifest.test.cjs` verifies the asset inventory and local fallbacks.
- CI must pass on the final branch head before this pass is considered verified.

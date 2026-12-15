# ReMind 4.0 Visual Quality & Animation Audit

## Current scope

The visual branch is isolated as `v4.0-artwork`. The ReMind 4.0 development branch remains untouched.

### Runtime animation foundation implemented
- Arena enemy impact, counterattack, defeat, player strike and recoil are driven by the current combat outcome.
- Boss has separate idle breathing, aura pulse, hit and attack motion.
- Player art responds to strike and hit outcomes.
- All item illustrations have idle motion, a hover sheen and an activation pulse.
- All spirit companion growth cards and memorial/species cards have idle and unlock motion.
- Ember, aura, slash, counter and defeat VFX are local CSS effects.
- Reduced-motion preferences disable the new motion layer.
- No combat numbers, economy rules, study data or save schema are changed.

## Complete asset inventory

- Arena enemies: slime, wolf, guardian and knight.
- Boss: Fire Dragon.
- Player: Hỏa Linh warrior artwork slot.
- Items: 13 item SVGs tracked in the manifest and Asset Manager.
- Companions: cat, dog, dragon and phoenix, four growth stages each (16 files).

## Quality gate: not yet complete

The current monster, boss, hero and 16 companion SVGs are legacy vector assets. They are explicitly marked `placeholder` in the manifest. They do not yet meet the approved Premium Fantasy RPG / Dark Fantasy / Cinematic 3D reference standard. Do not describe them as finished premium artwork.

The 13 item SVGs are tracked as upgraded ornate fantasy icons. The animation layer is in place, but each icon still needs visual QA against the approved reference and correction if its material rendering, silhouette or distinctiveness falls short.

Generated concept sheets are art-direction references only. They are not yet production assets, are not rigged, and are not wired into the runtime. They must not be mistaken for completed implementation.

## Production art and animation requirements

1. Create separate high-resolution production art for each of the four monsters, the Boss and the player character.
2. Prepare editable layered source assets for body, head, limbs, armor, weapon, cape, eyes, emissive cracks and VFX.
3. Build four distinct companion species across all 16 evolution stages, preserving silhouette and progression.
4. Review and, where needed, repaint all 13 item icons so metal, crystal, leather, fire and magic materials are clearly differentiated.
5. Rig and author Idle, Attack, Hit, Death, Victory, Skill and Boss phase transitions where appropriate.
6. Export optimized offline assets and integrate through Asset Manager without external runtime network dependencies.
7. Inspect actual in-app screenshots at desktop and mobile sizes; verify contrast, silhouette, clipping, load performance and reduced-motion behavior.
8. Run all unit tests and Windows installer smoke tests on the final branch head.

## Verification
- `tests/arena-animation.test.cjs`: event-state and motion keyframe coverage.
- `tests/fantasy-asset-manifest.test.cjs`: inventory and local fallback coverage.
- `tests/asset-manager.test.cjs`: registry and file-path integrity.
- GitHub Actions Windows build and installer smoke test must pass on the final commit before declaring completion.

## Latest verification — 2026-12-15

- Branch head checked before this update: `d6c01ff799af54e2b93578abade55d9229aa4c27`.
- Windows workflow run `49556834326`: **success**. JavaScript syntax, offline generator tests, Windows installer build and installer smoke test all passed. Release publication was skipped.
- `v4.0-dev` remains at `232a2cbf2da747a3cb25c5897b20c65c3b05853c`; `main` remains at `456cc231172e0c295c0d35efbf1962c7d1470aa0`.
- PR #7 remains open as a draft against `v4.0-visual`.

## Current production-art blocker

A separate molten-slime art direction render has been generated for review, but it is not a production runtime asset: its checkerboard background is baked into the image, it has no independently editable rig layers, and it has not been integrated or visually tested in the app. The available GitHub file-write actions accept UTF-8 text only and do not provide binary repository uploads. Therefore the generated render must remain a reference until a supported binary asset-upload path and proper transparent/layered exports are available. No monster or companion is promoted from `placeholder` on the strength of this render.

**Next object remains:** Slime Dung Nham. Its gate is still open; do not advance to Sói Lửa until production art, layered motion sources, runtime integration and visual QA are complete.


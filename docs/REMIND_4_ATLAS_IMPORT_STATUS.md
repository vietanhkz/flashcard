# ReMind 4.0 Atlas Import Status

Approved source atlas:
- Repository path: `Bộ Atlas Tài Nguyên ReMind 4.0.png`
- Role: visual direction and layout reference only; it is not a runtime sprite.

## Uploaded Hỏa Long Thần sprite

- Repository path: `Sprite Hỏa Long Thần phun lửa.png`
- Imported into Arena through `app/gamification.js` and `app/styles.css`.
- Runtime animation metadata: `app/arena-dragon-sprite.js`.
- States mapped from the 4×4 sheet:
  - Idle: row 1 (4 frames)
  - Roar: row 2 (4 frames)
  - Fire Breath: row 3 (4 frames)
  - Recover: row 4 (4 frames)
- Combat class triggers:
  - `is-player-striking` → Roar
  - `is-countered` → Fire Breath
  - `is-enemy-defeated` → Recover
  - Default → Idle

## Important limitations

- The integration uses the uploaded composite sprite sheet as-is. If checkerboard pixels are baked into the PNG, they will remain visible; verify the source alpha channel before production.
- This is a 16-frame prototype with four short states, not a full boss animation set.
- Run/Fly, Claw Attack, Tail Sweep, Hit, Death, Victory, Phase 2 and independent VFX are still outstanding.
- The animation uses CSS sprite-sheet playback, not skeletal rigging.
- Desktop/mobile visual QA and full Arena regression tests remain required.

## Production rule

The uploaded sprite is now wired into the Arena Boss display on `v4.0-artwork`, while the legacy SVG remains available as fallback/reference. Do not promote this branch to the official release until transparency, frame registration, offline packaging and in-app QA pass.

# ReMind 4.0 Atlas Import Status

Approved source atlas is present on branch `v4.0-artwork`:

- Repository path: `Bộ Atlas Tài Nguyên ReMind 4.0.png`
- Role: visual direction and layout reference only.
- It is a flattened composite atlas, not a set of isolated source sprites.

## First animation prototype

Boss: Hỏa Long Thần  
Prototype package: `ReMind4_HoaLongThan_AnimationPack.zip` (prepared separately for upload)

The prototype contains:
- 4×4 source sheet
- 16 extracted frame PNG crops
- GIF preview
- `animation.json` mapping Idle (01–04), Roar (05–08), Fire Breath (09–12), Recover (13–16)

## Known limitations

- Checkerboard appearance is baked into the generated RGB sheet; no true alpha channel.
- The 16 frames are concept crops, not rigged animation.
- Frame registration and pose consistency require cleanup.
- Run/Fly, Claw Attack, Tail Sweep, Hit, Death, Victory, Phase 2 and independent VFX are not included.
- Do not replace the current Arena Boss runtime asset until transparency cleanup, frame QA, offline loading and in-app tests pass.

## Production rule

Use the atlas as the style reference. Create each character, item and companion as a separate asset family with dedicated frame sequences and metadata. Never ship the whole atlas as an in-game sprite.

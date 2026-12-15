# ReMind 4.0 Base — Snapshot Notes

## Purpose

This branch is the reusable starting point for future ReMind 4.x development. Keep it as a reference snapshot. Continue new feature work on `v4.0-dev`, not directly on this branch.

## Snapshot contents

- Desktop application package: `4.0.0-dev.1`.
- Flashcard library, multi-question formats, review scheduling and FSRS integration.
- Existing Challenge Mode plus the separate Endless Arena combat foundation.
- Dedicated Arena JSON/CSV question pool with unique-question tracking.
- Fire Spirit progression, streak protection, memorial/revival and species forms.
- 70-tree collection and stage progression.
- Store, inventory projections and four equipment slots.
- Transactional local-save staging and recovery protection.
- Detailed beginner guide: [USER_GUIDE_V4.md](USER_GUIDE_V4.md) on the development branch; the guide is also included in this snapshot.

## Verification

- Arena CSV parser hardening: source commit `cc3babd2e42a4bc352938d7a58f4045ab5ed2e56`.
- CSV regression tests: commit `83000494c204a74b7589db314f2ceea9e011f6a9`.
- GitHub Actions run #409: [Build ReMind for Windows](https://github.com/vietanhkz/flashcard/actions/runs/49536025013).
- Result: 139/139 Node tests passed; JavaScript syntax checks passed; Windows NSIS installer built; silent installation smoke test passed; installer artifact uploaded.
- Installer artifact ID: `16877739858`.
- SHA-256: `d67e6b6516c330eb5d5b0c91741016a4c1ab37f26edac367948f07c5e1dd1839`.
- Artifact retention ends: 29 Dec 2026.

## Known limitations

- Manual interactive gameplay on a user's Windows desktop has not been performed.
- Arena, Spirit, tree animations and data migration still require hands-on visual and persistence checks.
- Gacha UI, approved rarity weights, pity thresholds/reset policy, complete equipment catalog and final high-resolution fantasy art are not complete.
- This is a development baseline, not a public production release. No GitHub Release is associated with this branch.

## Branch policy

- `v4.0-base`: preserve this baseline for reference.
- `v4.0-dev`: continue development and future improvements.
- `v3.6.0`: stable release line; do not rewrite its tag or release.

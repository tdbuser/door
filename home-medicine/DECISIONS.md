# DECISIONS

- 2026-12-26: Build inside existing repository tdbuser/door, branch main; do not create a new repository.
- 2026-12-26: Dedicated page path is home-medicine/.
- 2026-12-26: Main use is family-wide inventory, not treatment guidance.
- 2026-12-26: User enters product photos and package information; the app tracks inventory, expiry, quantities and categories.
- 2026-12-26: The app must not independently prescribe medicines or doses. The family consults a doctor before use.
- 2026-12-26: IndexedDB is the local-first storage for records and uploaded photos; JSON export/import is the backup route.
- 2026-12-26: Do not imply cloud synchronization exists until a backend is implemented and tested.
- 2026-12-26: Estimated expiry dates must be explicitly labelled as estimates until confirmed from package EXP marking.

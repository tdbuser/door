# DECISIONS

- 2026-12-26: Build inside existing repository tdbuser/door, branch main; do not create a new repository.
- 2026-12-26: Dedicated page path is home-medicine/.
- 2026-12-26: Main use is family-wide inventory, not treatment guidance.
- 2026-12-26: User enters product photos and package information; the app tracks inventory, expiry, quantities and categories.
- 2026-12-26: The app must not independently prescribe medicines or doses. The family consults a doctor before use.
- 2026-12-26: IndexedDB is the local-first storage for records and uploaded photos; JSON export/import is the backup route.
- 2026-12-26: Do not imply cloud synchronization exists until a backend is implemented and tested.
- 2026-12-26: Estimated expiry dates must be explicitly labelled as estimates until confirmed from package EXP marking.

- 2026-12-26: HEALTH LINE 5 ml stock is split into 8 units with expiry year 2030 and 1 unit with expiry year 2031; month/day are unknown and must not be invented.

- 2026-12-26: Add a separate batch of 3 HEALTH LINE / NAVBAHOR SANOAT 5 ml syringes; production 2026-11 and expiry 2031-11. Preserve the earlier 8+1 stock records separately.

- 2026-12-26: HOME MEDICINE navigation organized into Overview, Catalogue and Backup; dashboard first, search visible, advanced filters grouped in a collapsible panel.

- 2026-12-26: Product catalogue is image-first. Image tap opens photo viewer; Details opens product information separately. Long fields are expandable, not deleted.

- 2026-12-26: Catalogue cards use square image-first tiles (2 columns on phones); photo tap zooms, info icon opens details, empty photo tile opens editor to add a photo. Long text stays out of the catalogue grid.

- 2026-12-26: Product categories and subcategories are filterable and groupable; quantity summaries remain separated by unit and are never converted between unlike units.

- 2026-12-26: On phones the primary inventory view should be a compact OLX-style two-column photo grid; detailed fields belong in the product detail view, not in each catalogue card.

- 2026-12-26: The primary UX priority is visual comprehension without reading: strong photo hierarchy, category glyphs, color-coded expiry states, prominent stock counts and a modern futuristic emerald/mint visual system.

- 2026-12-26 (v12, Claude, under the redesign brief): one lime accent on a dark green-graphite base; amber, coral and grey are reserved for expiry states and always come with an icon.
- 2026-12-26 (v12): stock changes need a separate Save tap; "low" means 1 unit or less unless the record has its own threshold.
- 2026-12-26 (v12): stored category and unit values stay in Uzbek; Russian is a display label only.

- 2026-12-26 (v18): prepared products are published only encrypted; the owner asked not to import files by hand.

- 2026-12-26 (v19): the owner asked to show the usual amount and course from the official leaflet for general understanding. This narrows the earlier "no doses" rule: reference text with a source is allowed, advice is not.

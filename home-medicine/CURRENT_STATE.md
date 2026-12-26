# CURRENT STATE

Last updated: 2026-12-26

## Status
MVP implemented in repository; Pages deployment and real-device behavior still need verification.

## Done
- Created home-medicine/index.html as a mobile-first inventory PWA.
- Added IndexedDB persistence for records and photos.
- Added product create/edit/delete, search, category/expiry filters and sorting.
- Added JSON backup export/import.
- Added initial records HL-005 and HL-002.
- Added manifest and service worker.
- Added project docs.

## Works in code, not yet device-tested
IndexedDB, photo uploads, search, filters, sort, JSON backup/restore.

## Known limitations
- GitHub Pages is static: no cloud sync or multi-device database yet.
- Initial photo assets from chat are not embedded; user can attach original photos from the device in the product editor.
- HL-002 EXP day is not confirmed. 2030-09 is an estimated month based on user-reported manufacture month and 5-year shelf life.
- HL-005 quantity and dates are unknown.

## Next exact step
Open https://tdbuser.github.io/door/home-medicine/ after Pages deployment; add original package photos and test adding/editing one record, refresh persistence, and backup/restore on iPhone Safari.

## Owner input
No further input required to open the MVP. For cloud sync, owner must later choose/approve a backend.


## Inventory update — 2026-12-26
- Added Kiddi 2 ml single-use syringe record: 3 pcs.
- Manufacturer UZ-KOREA MEDICAL CO., LTD.; Luer-A Slip; 25G × 1 inch (0.5 × 25 mm); sterile EO.
- Marked production 2024-02 and expiry 2029-02 as read from uploaded package photos; exact expiry day not confirmed, so stored as estimated month.
- Barcode left blank because digits are not reliably legible.
- Existing local users receive the new starter record on next app load if that ID is not already present.
- Uploaded photo files are not yet embedded in the published catalogue record.


## 2026-12-26 — HEALTH LINE 5 ml inventory update
- Confirmed 8 syringes with expiry year 2030 and 1 syringe with expiry year 2031.
- Barcode read from package: 4780016400020 (EAN-13 check digit valid).
- Package markings: 5 ml; 22G × 1¼ in (0.7 × 32 mm); sterile EO; stated shelf life 5 years; storage +5…+40 °C.
- Manufacture date and exact expiry month/day are not confirmed. UI labels expiry as year-only; 31 December is an internal date placeholder, not a claim about the printed EXP date.
- Existing untouched HL-005 starter entry is migrated to quantity 8; a separate record is seeded for the one syringe expiring in 2031. User-edited records are not overwritten.
- Original photos have not been embedded in the catalogue; user can attach them from device.


## 2026-12-26 — HEALTH LINE / NAVBAHOR SANOAT 5 ml batch
- Added a separate batch record for 3 syringes.
- Manufacture month confirmed by user: 2026-11; expiry month confirmed: 2031-11. Exact days are not shown as confirmed.
- Package: 5 ml; needle 22G × 1¼ in (0.7 × 32 mm); sterile EO; storage +5…+40 °C; stated shelf life 5 years.
- Manufacturer/packaging line: NAVBAHOR SANOAT; barcode read as 4780016404400 (EAN-13 checksum valid).
- Record is separate from the earlier 8 units (2030) and 1 unit (2031, month not specified).


## 2026-12-26 — Navigation and usability redesign
- Reorganized the first screen into a clear dashboard with four summary counters, quick actions and an attention list.
- Added three destinations: overview, product catalogue, and backup.
- Catalogue search is immediately visible; category, expiry and sort controls are grouped in a collapsible Filters and sorting panel.
- Added compact persistent navigation on mobile and horizontal navigation on desktop.
- Preserved IndexedDB, product forms, photos, CRUD, search/filter/sort and JSON backup/restore. Service-worker cache bumped to v5.
- Deployment propagation and real-device testing are still pending.

- Final navigation polish: desktop uses one top navigation row; mobile uses the fixed bottom bar. Removed automatic search focus to avoid unexpectedly opening the iPhone keyboard.


## 2026-12-26 — Visual catalogue redesign
- Replaced the text-heavy dashboard-first layout with a compact, image-led product catalogue as the landing view.
- Product cards prioritize a large image, name, compact quantity/expiry chips and one Details action.
- Tapping an image opens a separate photo viewer; Details opens product information separately.
- Long metadata remains available in expandable groups; it is hidden from the card, not deleted.
- Sorting uses a compact styled selector; category and expiry filters are grouped behind a filter icon.
- Preserved IndexedDB data, product CRUD, image uploads, search, filters, sorting and JSON backup/restore. Service-worker cache bumped to v6.
- Actual iPhone Safari and Pages deployment still require verification.


## 2026-12-26 — Циклоферон inventory entry
- Added a separate medicine record for Cycloferon solution for injection: 125 mg/ml, 2 ml ampoules, quantity 3.
- Read from package: manufacturer ООО «НТФФ Полисан» (Russia), batch 371123, barcode 4603191002202, expiry 10.2028, storage 0–25 °C protected from light, prescription-only, IM/IV routes as printed.
- Expiry precision is month/year only; internal date 31.10.2028 is a technical placeholder, not a confirmed day. Production date and shelf-life duration were not printed/read and remain blank.
- Photos supplied in chat are not yet attached to the local inventory record; they can be added from the device in the product editor.
- Service-worker cache bumped to v7. Existing user records are preserved; startup inserts the record only if its ID is absent.


## 2026-12-26 — Product tile catalogue layout
- Reworked catalogue cards into square image-first tiles: two columns on phones, three on medium screens and four on wide screens.
- Removed the large Details text button from each tile. Product information is opened with a compact info icon; tapping an existing image opens the photo viewer.
- If a product has no photo yet, tapping its image placeholder opens that product editor to add one.
- Reduced visible metadata to product name, brand/category, size and quantity; expiry status is a small overlay. Sorting remains compact beside search and filters.
- Preserved IndexedDB data, seed entries, photo viewer, details, edit/delete, search, filters, sort and JSON backup/restore. Cache bumped to v8.
- JavaScript syntax parsed successfully in the source. Visual testing in iPhone Safari and live Pages deployment remain unverified.


## 2026-12-26 — Categories, subcategories, grouping and stock totals
- Added a subcategory field to product records; existing records are categorized at display time using safe inference (e.g. syringes -> Shpritslar, ampoules -> Ampulalar) without changing existing saved records.
- Added grouping modes: none, category, subcategory; category and subcategory filters; sorting by name, quantity, expiry, category, volume and date added.
- Added stock summary chips: product type count, quantity totals separated by unit label, and category counts. Quantities are never converted between units or treated as equivalent (e.g. packs are not converted into ampoules).
- Added subcategory suggestions per category in the product form. Saving a product stores its chosen/inferred subcategory.
- Existing IndexedDB records, photos, CRUD, search, expiry filters, sorting and JSON backup/import remain in place. No database version change required; cache bumped to v9.
- JavaScript syntax parsed successfully. Actual Safari behaviour and published deployment still require verification.


## 2026-12-26 — Compact photo-first catalogue redesign
- Reworked mobile catalogue density toward a familiar OLX-style product grid: two cards per row, landscape 4:3 photo area, compact title, brand/volume, quantity and expiry status.
- Reduced header, search, sort, grouping, filter and summary control heights; arranged mobile controls into two compact rows to preserve screen space.
- Product details remain behind the info action; no long manufacturer/barcode/storage panels in the catalogue grid.
- Added a clear 'Add photo' placeholder where a product has no uploaded image. Existing product photos remain unchanged; no illustrative/fake package photos were inserted.
- Desktop grid remains responsive (3 columns tablet, 4 columns wide screens). Service-worker cache bumped to v10.
- JavaScript syntax parsed successfully. Actual iPhone Safari rendering and GitHub Pages deployment have not been verified.


## 2026-12-26 — Futuristic visual-first interface
- Updated the visual language to a modern dark-emerald / luminous-mint futuristic identity with layered gradients, soft glow, glass-like surfaces and high-contrast visual signals.
- Product cards now communicate category, expiry state, quantity and EXP date with color-coded visual hierarchy and compact pictograms; real package photos are shown large and kept contained so packaging is not cropped.
- Missing photos show a clear category-inspired visual placeholder and photo-add action; no fake medicine package photos are used.
- Summary chips now use large visual numbers and compact pictograms. Existing inventory data, search, filters, grouping, sorting, editing, photo storage and backups are retained.
- JavaScript syntax parsed successfully. Real iPhone Safari rendering and GitHub Pages deployment remain unverified.


## 2026-12-26 — Current version: v12 (redesign by Claude)
Earlier interface descriptions above are historical. Tested in Chromium at phone and desktop sizes, including upgrade from v11 without data loss. A real iPhone / Safari is still not tested. Full list of changes, checks and open points: last section of `HANDOFF.md`.

**v20 (2026-12-26)** is the current version: context menus, column filters, compact list, category strip, new icons, ready for 1000+ items. See the last section of `HANDOFF.md`.

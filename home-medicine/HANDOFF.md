# HANDOFF — HOME MEDICINE INVENTORY

**New chat: read only NEXT_CHAT.md.** Read this file and linked project documents before continuing.

## 1. What we are building
A family-wide home medicine and medical-supplies inventory. The owner wants to record what exists at home, including photos, package data, barcodes, manufacturers, quantities, production/expiry dates and instructions. This is not a self-prescribing or dosing app.

## 2. Working page
- Intended URL: https://tdbuser.github.io/door/home-medicine/
- Source: https://github.com/tdbuser/door/tree/main/home-medicine
- Portal: https://tdbuser.github.io/door/

## 3. Rules
- No new repository; work in tdbuser/door main.
- Preserve existing portal and other apps; change only the project link additions.
- User speaks in ordinary language and mainly checks on iPhone.
- Never infer missing package facts; mark unknown or estimated.
- No self-medication recommendations, no dosage calculator, no autonomous treatment suggestions.
- IndexedDB is local to the browser/device. Backup/restore is required; do not claim cloud sync.

## 4. Files
- index.html — complete UI and app logic.
- manifest.webmanifest — install metadata.
- sw.js — offline shell cache.
- README.md, MASTER_SPEC.md, CURRENT_STATE.md, DECISIONS.md, CHANGELOG.md, HANDOFF.md — project documentation.

## 5. Implemented
- Local IndexedDB product records and photo storage.
- Create, edit, delete.
- Search by name, manufacturer, barcode and descriptive fields.
- Filter by category and expiry state.
- Sort by name, manufacturer, barcode, expiry, production month, quantity and volume.
- JSON export/import.
- Initial syringe records: HL-005 (5 ml; unknown count/dates) and HL-002 (2 ml; 5 pcs; production 2025-09; expiry month estimated 2030-09 pending exact EXP confirmation).

## 6. Not yet verified
- GitHub Pages deployment propagation.
- Actual iPhone Safari and Android Chrome test.
- Photo upload and backup restore on device.
- Cloud sync / shared family accounts.

## 7. First next step
Open the published URL, test a new record, upload original product photos, reload the page and confirm the record remains. Then export a backup. If the URL is not live yet, check GitHub Pages deployment status before changing code.


## 8. Inventory entry added — 2026-12-26
- Record ID: `UKM-KIDDI-2ML-003`.
- Kiddi disposable syringe, 2 ml; quantity 3.
- Manufacturer UZ-KOREA MEDICAL CO., LTD.; Luer-A Slip; 25G × 1 inch (0.5 × 25 mm); sterile EO.
- Production month read as 2024-02; expiry month read as 2029-02. Exact EXP day is not confirmed; the app marks the date as estimated.
- Barcode intentionally blank pending a sharper close-up.
- Product photos still need to be attached to the web catalogue; current record contains package data only.


## 9. Inventory update — HEALTH LINE 5 ml — 2026-12-26
- Record `HL-005`: 8 disposable 5 ml syringes, expiry year 2030.
- Record `HL-5ML-2031-001`: 1 disposable 5 ml syringe, expiry year 2031.
- Barcode 4780016400020; needle 22G × 1¼″ (0.7 × 32 mm); sterile EO; shelf life 5 years; storage +5…+40 °C.
- Manufacture date and exact EXP month/day are unknown. The UI shows only the confirmed year; the stored 31 December is a technical placeholder and must not be treated as the printed expiry date.
- Existing local HL-005 record is only auto-migrated if its quantity and expiry are still blank; other user changes are preserved.
- Photos are not embedded in the catalogue yet.


## 10. HEALTH LINE / NAVBAHOR SANOAT 5 ml batch — 2026-12-26
- Record ID: `HL-NAV-5ML-2031-11-003`.
- Quantity 3 pcs; manufacture 2026-11; expiry 2031-11 (month/year user-confirmed; exact day unknown).
- Barcode 4780016404400; 22G × 1¼″ (0.7 × 32 mm); sterile EO; storage +5…+40 °C.
- Kept separate from earlier 8 pcs expiring in 2030 and 1 pc expiring in 2031 with unspecified month.
- UI displays month/year only; 30 November is an internal date placeholder, not a printed exact expiry day.
- Photos are not embedded in the catalogue yet.


## 11. Navigation and usability redesign — 2026-12-26
- Reorganized the UI into dashboard, catalogue and backup sections.
- Added compact mobile bottom navigation and desktop top navigation.
- Dashboard shows product count, total quantity, expiry warnings and quick actions.
- Search is visible in the catalogue; advanced filters and sorting are grouped in a collapsible section.
- Existing product data and IndexedDB logic are preserved. Service-worker cache bumped to v5.
- Still required: verify deployed page and test core flows in iPhone Safari (add/edit, photos, search/filter, export/import, reload persistence).

- Final polish: desktop has only the top navigation; mobile keeps the bottom navigation. Catalogue does not auto-focus search on entry, preventing an unwanted mobile keyboard pop-up. Cache v5.


## 12. Visual catalogue redesign — 2026-12-26
- Landing page changed to a compact image-led catalogue.
- Product image opens a dedicated photo viewer without opening details.
- Separate Details action opens a structured modal with all metadata grouped in expandable sections.
- Search stays visible; sorting is compact; category/expiry filters are behind a filter icon.
- Existing IndexedDB records, photos, CRUD, search/filter/sort and JSON backup/restore are preserved. Cache v6.
- Must test on iPhone Safari: image zoom, multiple photos, details/edit/delete, add, search, sort/filter, backup/restore and reload persistence.


## 13. Cycloferon record — 2026-12-26
- Seeded ID `CYCLOFERON-2ML-371123`, quantity 3 ampoules × 2 ml, 125 mg/ml.
- Batch 371123; barcode 4603191002202; EXP 10.2028 (month/year only); storage 0–25 °C protected from light; manufacturer ООО «НТФФ Полисан», Russia; prescription-only, IM/IV route printed on pack.
- Production date and storage duration are blank because not confirmed on the package. Internal expiry date 31 Oct 2028 is a technical month precision placeholder only.
- Photos are not embedded yet. User can attach from device through edit record.
- Cache v7. Startup inserts this record only when its ID is absent; it does not overwrite an existing user-edited record.
- Still verify the published page and new entry in iPhone Safari.


## 2026-12-26 — Product tile catalogue layout
- Reworked catalogue cards into square image-first tiles: two columns on phones, three on medium screens and four on wide screens.
- Removed the large Details text button from each tile. Product information is opened with a compact info icon; tapping an existing image opens the photo viewer.
- If a product has no photo yet, tapping its image placeholder opens that product editor to add one.
- Reduced visible metadata to product name, brand/category, size and quantity; expiry status is a small overlay. Sorting remains compact beside search and filters.
- Preserved IndexedDB data, seed entries, photo viewer, details, edit/delete, search, filters, sort and JSON backup/restore. Cache bumped to v8.
- JavaScript syntax parsed successfully in the source. Visual testing in iPhone Safari and live Pages deployment remain unverified.

## 14. Image-first tile catalogue — 2026-12-26
- Latest catalogue uses 2 square photo tiles per row on phones, 3 on medium screens, 4 on wide screens.
- Image tap opens viewer when photo exists. Empty image tile opens edit form to add a photo. Small info icon opens details.
- Visible card text limited to name, brand/category, volume, quantity and compact expiry status. Search, compact sort and filter remain available.
- Source JavaScript syntax parsed after edit. Need verify visual layout and interactions in iPhone Safari; live Pages deployment not checked.


## 2026-12-26 — Categories, subcategories, grouping and stock totals
- Added a subcategory field to product records; existing records are categorized at display time using safe inference (e.g. syringes -> Shpritslar, ampoules -> Ampulalar) without changing existing saved records.
- Added grouping modes: none, category, subcategory; category and subcategory filters; sorting by name, quantity, expiry, category, volume and date added.
- Added stock summary chips: product type count, quantity totals separated by unit label, and category counts. Quantities are never converted between units or treated as equivalent (e.g. packs are not converted into ampoules).
- Added subcategory suggestions per category in the product form. Saving a product stores its chosen/inferred subcategory.
- Existing IndexedDB records, photos, CRUD, search, expiry filters, sorting and JSON backup/import remain in place. No database version change required; cache bumped to v9.
- JavaScript syntax parsed successfully. Actual Safari behaviour and published deployment still require verification.

## 15. Category and stock organization — 2026-12-26
- Catalogue now has grouping modes (none/category/subcategory), category + subcategory filters, and sorting by name, quantity, expiry, category, volume, date added.
- Product form has a subcategory field with category-based suggestions. Existing records infer a display subcategory without destructive migration.
- Inventory summary displays product type count, quantities grouped by unit, and product counts by category; no unit conversions are performed.
- Syntax check passed; iPhone Safari and Pages deployment remain unverified.


## 2026-12-26 — Compact photo-first catalogue redesign
- Reworked mobile catalogue density toward a familiar OLX-style product grid: two cards per row, landscape 4:3 photo area, compact title, brand/volume, quantity and expiry status.
- Reduced header, search, sort, grouping, filter and summary control heights; arranged mobile controls into two compact rows to preserve screen space.
- Product details remain behind the info action; no long manufacturer/barcode/storage panels in the catalogue grid.
- Added a clear 'Add photo' placeholder where a product has no uploaded image. Existing product photos remain unchanged; no illustrative/fake package photos were inserted.
- Desktop grid remains responsive (3 columns tablet, 4 columns wide screens). Service-worker cache bumped to v10.
- JavaScript syntax parsed successfully. Actual iPhone Safari rendering and GitHub Pages deployment have not been verified.

## 16. Compact catalogue redesign — 2026-12-26
- Catalogue layout now targets OLX-like compact photo cards: 2 columns on mobile, 3 on tablet, 4 on wide desktop; 4:3 photo frame; concise title, brand/volume, quantity and expiry status.
- Details remain in the separate detail dialog. No fake product photography was added; empty photo slots prompt the owner to add the real package photo.
- Controls and stock summary are compacted; cache bumped to v10.
- JS syntax parsed; deployment and iPhone Safari visual test pending.


## 2026-12-26 — Futuristic visual-first interface
- Updated the visual language to a modern dark-emerald / luminous-mint futuristic identity with layered gradients, soft glow, glass-like surfaces and high-contrast visual signals.
- Product cards now communicate category, expiry state, quantity and EXP date with color-coded visual hierarchy and compact pictograms; real package photos are shown large and kept contained so packaging is not cropped.
- Missing photos show a clear category-inspired visual placeholder and photo-add action; no fake medicine package photos are used.
- Summary chips now use large visual numbers and compact pictograms. Existing inventory data, search, filters, grouping, sorting, editing, photo storage and backups are retained.
- JavaScript syntax parsed successfully. Real iPhone Safari rendering and GitHub Pages deployment remain unverified.

## 17. Futuristic visual-first pass — 2026-12-26
- Visual identity: deep emerald, luminous mint/lime accents, layered gradients and soft glass surfaces.
- Product tiles show large uncropped real package photos, category glyph, visual expiry state, prominent quantity and EXP date. Missing photo placeholder invites adding the actual photo; no generated/stock medicine imagery.
- Inventory summary is visual-first. Search, filters, grouping, sorting, IndexedDB and JSON backup flows preserved.
- Inline JavaScript syntax parsed; deployment and iPhone Safari visual test pending.


## 2026-12-26 — Full redesign assignment for Claude
- Mandatory standalone task brief: `CLAUDE_REDESIGN_BRIEF.md`.
- Claude must read it fully before implementation. It covers the visual-first futuristic redesign, compact OLX-style photo catalogue, separate photo viewer/details, categories/subcategories, grouping, filtering, sorting, stock accounting, data preservation, medical safety, seed records, technical constraints, test plan and acceptance checklist.
- This brief does not authorize deleting existing data or creating a new repository. Work remains in `tdbuser/door`, branch `main`.

## 2026-12-26 — Full redesign by Claude (v12)
**Files:** `index.html` (markup), `styles.css` (design), `i18n.js` (UZ/RU texts and Russian labels of stored values), `icons.js` (Lucide icons, ISC), `app.js` (logic), `sw.js`, `manifest.webmanifest`, `icon-*.png`. When any file changes, raise `?v=12` in `index.html` and `sw.js` and the cache name in `sw.js` together.

**What changed**
- Photo-first catalogue: 2 columns on phones, 3 on tablets, 4–5 on desktop. Photo tap = viewer only (pinch, double tap, swipe, wheel, keys); info icon = details (bottom sheet on phones, side panel on desktop); empty photo = add photo directly.
- Combined filters (category, subcategory, expiry, stock, brand), 8 sort modes with direction, 5 grouping modes, clickable expiry counters, totals separated by unit.
- Details with −/+ stock change that is written only after a separate Save tap; last 50 changes kept in `stockLog`.
- Expiry entry as year / month / day; unknown parts stay unknown.
- Custom categories and subcategories without case/spelling duplicates. UZ/RU switch translates labels only, never stored data.
- Import checks the file and offers: only new / merge / replace all (replace first downloads a copy of the current catalogue).

**Old bugs fixed**
- Editing any record cleared `expiryEstimated`, so a month-only date looked like an exact day.
- The "size / model" field in the form was not saved.
- Deleted starter records came back after reload (their IDs are now remembered in `localStorage` `hm-deleted-seeds`).
- The service worker deleted caches of other apps on the same `tdbuser.github.io` address and served the old page first. It is now network-first with offline fallback.

**Data:** `DB_NAME`, `DB_VERSION`, store, keys, `seed()` and backup `version: 1` are unchanged. New optional fields: `packs`, `minQty`, `stockLog`, `expiryAssumed`. New photos are saved as JPEG up to 2400 px; existing photos are untouched.

**Verified** (automated run in Chromium, phone 390×844 with touch and desktop 1440×900): upgrade from v11 with user records and a photo leaves every record identical; add/edit/delete/undo; several photos and cover; viewer; search; combined filters; sorting; grouping; export; import in merge and replace modes; damaged file refused; reload; offline start; widths 320–1440 without overflow or overlaps; no JavaScript errors.

**Not verified:** a real iPhone / Safari (including camera, HEIC photos, share sheet for backup), Android device, "only new" import mode.

**Next step:** open the site on the iPhone, attach the real package photos, save a backup file.

## 2026-12-26 — v13 (Claude): dense views, OLX-style categories, new icons, 1000+ items
- Three views, remembered on the device: large cards (2 columns), small cards (4 columns), compact list (30 px rows; 21 rows on a 430×740 screen and 24 on 390×844 once the header has scrolled away; 2–3 columns on desktop).
- Category strip with round colour icons and counters; tapping a category shows its subcategories. "All categories" opens a two-level sheet. New categories/subcategories: children, gauze, cotton wool, adhesive tape, elastic bandage, gloves, masks, catheters, suppositories, alcohol, peroxide, iodine, glucometers, etc. Stored values of existing records are not changed.
- Icons: `med.webp` = Fluent Emoji (Microsoft, MIT) + 19 medical icons drawn for this project in the same style; interface icons = Solar by 480 Design (CC BY 4.0, keep the credit in `icons.js`).
- Faster entry: category and subcategory are guessed from the product name; "Save and add another" keeps the category.
- Data for large catalogues: the main database is unchanged. Memory holds records without photos plus a small thumbnail, cached in a second database `home-medicine-cache` (safe to delete, rebuilt automatically). Full photos are read only when opened. Export reads records one by one. New photos: JPEG up to 2000 px.
- Rule for developers: `products` contains light records only. Before saving a record always take it with `getFull(id)`, otherwise its photos would be lost.
- Verified in Chromium: the full regression run (upgrade from v11 with user data) and a run with 1006 records, 400 of them with photos: normal start about 0.25 s, search about 25 ms, export 73 MB, import "only new", repair after an interrupted save. Not verified: real iPhone / Safari. Importing a very large backup (hundreds of MB) is read into memory at once and may fail on a phone.

## 2026-12-26 — v14 (Claude): context menus, spreadsheet-like filters, foldable groups
- Sorting, grouping, filters and "All categories" open as a small menu next to the pressed button instead of a bottom sheet. Tap outside or Escape closes it.
- Compact list has column headers (Type, Name, Quantity, Expiry). Each opens a menu with sort order and tick boxes, several values at once, as in Excel. Nothing ticked = everything is shown.
- Groups have coloured bars with totals and can be folded one by one or all at once; grouping by category also draws separators between subcategories. The group menu can show only the ticked types.
- Filter state: `types`, `exp`, `stock`, `brand` are arrays. No changes to stored records.
- Verified in Chromium (78 regression checks and the 1000-item run). The owner opened v13 in a browser on his iPhone; v14 itself is not yet checked there.

## 2026-12-26 — v15 (Claude): volume and manufacturer
- Compact list: new column menus "Volume" and "Manufacturer" (sorting + tick boxes); second small line in every row: volume on the left, manufacturer right-aligned. Rows are 34 px, about 18 on a 430×760 screen.
- Grouping and sorting by volume and by manufacturer; the group menu ticks the values of the chosen grouping.
- Volumes are compared by value ("5мл" = "5 ml" = "5,0 ml"); an empty field is read from the name. Stored text is never changed.
- Menus offer only values possible with the other filters, as in Excel, and have a search box when there are more than 10 values.
- Verified in Chromium: 78 regression checks + a short run for these functions. Not verified on the iPhone.

## 2026-12-26 — v16 (Claude)
- Compact list: the manufacturer stands under the product name, next to the volume, and never goes past the name column.
- Compact list: header, search, categories, sorting and column headers stay in place while the products scroll. In the card views only the search stays.

## 2026-12-26 — v17 (Claude): one-tap photo background
- Product photos prepared by Claude are cut-outs (transparent WebP). The page paints the background; 8 colours, one tap in the photo viewer or in the product details changes it everywhere (`localStorage hm-bg`). Photos themselves are not changed.
- Optional record fields `thumb` (small transparent WebP) and `thumbFor` (length + last 32 characters of the first photo) keep the catalogue light. Ordinary photos (JPEG) work as before.

## 2026-12-26 — v18 (Claude): automatic delivery of prepared products, leaflet window
- `feed/` holds products prepared by Claude (record + cut-out photos), encrypted with AES-256-GCM; names of files are not readable either. The page downloads new ones by itself when it has the owner's key. The repository is public, so records and photos must never be committed unencrypted.
- The key is only in the owner's personal link (`…/home-medicine/#k=…`), opened once per browser. It is NOT in the repository. Any AI that adds products needs that link from the owner.
- Adding: `HM_KEY=… python3 tools/feed.py record.json`, then commit `feed/`. Cut-outs: `tools/cutout.py`. Leave `quantity` as counted: for an existing product the owner's stock, history and own photos are never overwritten.
- Field `leaflet` (https link) shows the "Leaflet" button: the document is loaded from the maker's site in a window, nothing is stored.
- Delivery is one way (Claude -> owner). Two-way sync between devices still needs a cloud database.

## 2026-12-26 — v19 (Claude): views menu, plain-language help, drawings, list for the doctor
- Views are chosen in one small "View" menu: huge cards, large cards, small cards, list with manufacturer, smallest list.
- "In plain words" section in the product details: what it is, what it helps with, for whom and from what age, who must not use it, usual amount, course length, what it goes with, which doctor, what to watch, what to ask. Texts are in the record field `simple` ({ru,uz,routes,src}); for syringes and drips a general text is in `guide.js`.
- Owner's explicit request (2026-12-26): usual amount and course are shown for general understanding only. Rules: only from an official document with a link (`src`), always with the "a doctor decides" note, no numbers for children's doses, no advice for a particular person.
- Drawings of injection places (muscle, vein, under the skin, drip) are own SVG in `guide.js`.
- "List for the doctor" in the Backup section: names, amounts and expiry dates as text to show or copy.
- Search also finds products by illness from the "helps" text.

## 2026-12-26 — v20 (Claude): main facts on the cards, linked products
- Volume, strength and pack size ("2 мл · 125 мг/мл · №5") are shown under the name in every view, in details, in the doctor's list, and are searchable. New optional field `packSize` (pieces in one full pack).
- `simple.pairs`: examples of products used together. `m` = words to look for in the owner's stock (`@Shpritslar` = whole subcategory, `min` = smallest volume in ml). Found products become buttons that open their details; the link is shown on both sides and appears by itself when a product is added.

## 2026-12-26 — v21 (Claude): series of one product, together or apart
- Every series (LOT) of a product stays a separate record with its own quantity, dates and photos. Records with the same name, volume, manufacturer and unit are joined in the catalogue (`lotKey`, `joined`): total quantity, earliest expiry of the series still in stock, a small mark with the number of series. Switch: "View" menu or the "Series" block in details (`hm-view.lots` = `join`/`split`). Stored data is not changed.
- Filters by expiry look at each series; "low stock" looks at the whole product when joined.
- `simple.pairs[].no` = 1: products that do not go well together, shown under a warning, on both products.
- The owner now wants each product added right after its photos, without waiting for the whole batch.

## 2026-12-26 — v22 (Claude): logo and Catalog button
- Logo with the name = home: closes windows, clears search and filters, shows all products from the top. The chosen view and sorting stay.
- "Catalog" in the bottom bar (and in the top tabs on wide screens) opens a small list: all products, categories and subcategories with counts, empty categories at the end.

## 2026-12-26 — v23 (Claude): "What hurts"
- New section (category strip, Catalog list): 23 complaints. Each page shows which doctor to see, danger signs for calling 103, matching products at home with photo/quantity/date, supplies (syringes, alcohol, cotton appear when an injection product is found), what is not at home, and a short text to copy for the doctor.
- Data in `ills.js`: `GR` groups with search words, `ILLS` complaints. Products are matched by words in name/brand/purpose, or directly by the record field `simple.ills`. When adding a product, write its active substance into `purpose` in Russian. No doses and no advice what to take.

## 2026-12-27 — v24 (Claude)
- Record field `simple.ban` {ru,uz}: red "do not take" box at the top of details, for products with an official warning.

## 2026-12-27 — v25 (Claude)
- Every photo the owner sent is kept on the card (22 added). Rule: never drop an owner's photo; cut it out neatly.
- New record field `tr` = {photo signature: {ru,uz}}: translation of printed text that is not Russian or Uzbek. Signature = length + last 24 characters of the data URL. Shown under the photo in the viewer (`.v-cap`) and as «Перевод надписей» in details (`trList`).
- Future products: attach all photos and fill `tr` for foreign inscriptions.

## 2026-12-27 — v26 (Claude)
- Units `tabletka` and `kapsula`. Levomycetin tablets no longer match the eye-drops group in `ills.js`.

## 2026-12-27 — v27 (Claude)
- `leafPhotos` = {ru,uz} photo signatures: «Инструкция» opens the owner's photo of the leaflet from the box; a web link is used only without it.
- Rule: if no exact leaflet is found online, ask the owner for a photo of the one in the box.

## 2026-12-27 — v28 (Claude): treatment step by step
- `STEPS` and `STEP_OF` in `ills.js`: general order (8 steps, like notes), six examples, kinds of treatment. Opened from the top of «Что болит», from each complaint, and from a product («Шаг 4: Облегчить»). Expired or banned products get no step. No doses.

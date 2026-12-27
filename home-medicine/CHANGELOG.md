# CHANGELOG

## v39 — 2026-12-27 — Claude
- Feed record `adds:[{k,n}]`: another pack of the same series adds `n` to the stock once.

## v38 — 2026-12-27 — Claude
- Complaint sheet: one ordered plan on top (home, own kit, buy without prescription, doctor, prescription only).

## v37 — 2026-12-27 — Claude
- Family checklist `checks.html` + `checks.js` (blinking banner on main page, data in localStorage only). `risk.html`: consequences, kidney stone, eyes, memory.

## v36 — 2026-12-27 — Claude
- New page `risk.html` (ru only): dangerous diseases and screening by age. Partly sourced, rest general knowledge; not checked by a doctor.

## v35 — 2026-12-27 — Claude
- New page `health.html` (ru only): sport, splits, supplements, hair, skin, odour, nose spray, where to buy. Partly sourced, rest general knowledge; not checked by a doctor.

## v34 — 2026-12-27 — Claude
- New page `uzi.html` (ru/uz): ultrasound preparation, women/men, pregnancy, tests per disease and frequency, sources listed. Button on the complaints sheet. SW keeps it cached separately from index.html. Not checked by a doctor.

## v33 — 2026-12-27 — Claude
- `ANALOGS` rebuilt from the Uzbek market: liki.uz analog pages (rehydration, macrogol, Lamisil from other Uzbek pharmacy sites). Combined products, injections and eye forms left out; lists trimmed by hand, not checked box by box.

## v32 — 2026-12-27 — Claude
- Analogs (`ANALOGS`, same substance) on complaint pages (over-the-counter) and on single-substance medicine cards. Brand list from general knowledge; availability in Uzbekistan not checked.

## v31 — 2026-12-27 — Claude
- «Для ориентира» per complaint (`ILL_MORE`): home care, over-the-counter substances, prescription-only in red. No doses. Not checked item by item against a source or Uzbek prescription rules.

## v30 — 2026-12-27 — Claude
- Own steps for each of 23 complaints (`ILL_STEPS` in ills.js, ru/uz), products under their step (not expired). 21 checked against NHS pages; skin and eye not checked.

## v29 — 2026-12-27 — Claude
- «Съёмка» (shoot.js): photos by slot, auto corners, drag/rotate, warnings, draft saved at once, one zip for Claude. `tools/fromzip.py`. Tested in Chromium at phone width, not in Safari.

## 2026-12-26 — MVP v0.1
- Added dedicated HOME MEDICINE page inside tdbuser/door.
- Added IndexedDB local persistence, inventory cards, product form, photos, search, filters, sorting and JSON backup/restore.
- Added initial HEALTH LINE 5 ml and 2 ml syringe records.
- Added PWA manifest and service worker.
- Added project documentation.


## 2026-12-26 — Inventory update
- Added Kiddi 2 ml disposable syringe, quantity 3, with manufacturer, connection type, needle size and package date information.
- Barcode left blank pending clearer photo; expiry month is marked estimated.
- Updated seed migration so existing local catalogues receive missing starter records without overwriting user entries.

## 2026-12-26 — HEALTH LINE 5 ml quantity and expiry update
- Recorded 8 units expiring in 2030 and 1 unit expiring in 2031.
- Added barcode 4780016400020, needle dimensions, EO sterilization and package storage range.
- Added year-only expiry display and migration of the untouched starter record; service-worker cache version bumped to v2.

## 2026-12-26 — NAVBAHOR SANOAT 5 ml batch
- Added a separate 3-piece batch with manufacture 11.2026 and expiry 11.2031.
- Added package barcode 4780016404400 and confirmed needle/sterilization details.
- Added month/year-only expiry display and bumped service-worker cache to v3.


## 2026-12-26 — Navigation and usability redesign
- Reorganized the first screen into a clear dashboard with four summary counters, quick actions and an attention list.
- Added three destinations: overview, product catalogue, and backup.
- Catalogue search is immediately visible; category, expiry and sort controls are grouped in a collapsible Filters and sorting panel.
- Added compact persistent navigation on mobile and horizontal navigation on desktop.
- Preserved IndexedDB, product forms, photos, CRUD, search/filter/sort and JSON backup/restore. Service-worker cache bumped to v5.
- Deployment propagation and real-device testing are still pending.

- Final polish: removed duplicate desktop navigation and prevented automatic keyboard opening when entering the catalogue. Cache version v5.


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

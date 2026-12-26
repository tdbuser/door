# HOME MEDICINE INVENTORY

Oilaviy uy dorixonasi va tibbiy buyumlar inventari.

## Ochish
- Ishchi sahifa: https://tdbuser.github.io/door/home-medicine/
- Portal: https://tdbuser.github.io/door/

## Hozirgi imkoniyatlar
- Mahsulot qo‘shish, tahrirlash va o‘chirish.
- Fotosuratlarni qurilmadan biriktirish.
- Brend, ishlab chiqaruvchi, shtrix-kod, kategoriya, hajm, miqdor, ishlab chiqarilgan sana, EXP, saqlash sharoiti, steril holat, partiya va izohlarni saqlash.
- Qidiruv, filtr va saralash.
- 90 kunlik yaroqlilik ogohlantirishi.
- JSON zaxira nusxasi va tiklash.
- IndexedDB orqali shu brauzer/qurilmada saqlash.

## Muhim cheklov
Bu GitHub Pages statik PWA. Ma’lumotlar GitHub serveriga yuklanmaydi va boshqa qurilma bilan avtomatik sinxronlanmaydi. Zaxira nusxasini yuklab olish va boshqa qurilmada import qilish mumkin. Umumiy bulutli sinxronlash keyingi alohida backend/Firebase bosqichini talab qiladi.

## Tibbiy xavfsizlik
Dastur inventar hisobini yuritadi; dori tanlash, doza hisoblash yoki davolash tayinlamaydi. Qo‘llash bo‘yicha qaror shifokor bilan kelishiladi. Noma’lum ma’lumotlar taxmin sifatida belgilanadi.

## Boshlang‘ich yozuvlar
- HL-005: HEALTH LINE 5 ml, miqdor va sanalar aniqlashtirilmagan.
- HL-002: HEALTH LINE 2 ml, 5 dona; ishlab chiqarish 2025-09; 5 yillik saqlash muddati foydalanuvchi aytgan; 2030-09 — taxminiy, EXP kuni qadoqdan tasdiqlanishi kerak.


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


## Navigation
The first screen is a dashboard. Use the navigation to open **Umumiy** (overview), **Katalog** (search and manage items), or **Zaxira** (export/import a backup). The catalogue search is visible immediately; extra filters and sorting are grouped under “Filtrlar va saralash”.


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


## Полное задание на редизайн для Claude
Перед передачей проекта Claude обязательно передайте файл [`CLAUDE_REDESIGN_BRIEF.md`](./CLAUDE_REDESIGN_BRIEF.md). В нём собраны все требования владельца, текущие данные, ограничения, этапы реализации и критерии приёмки.


## 2026-12-26 — Current version: v12 (redesign by Claude)
Earlier interface descriptions above are historical. The app is now split into `index.html`, `styles.css`, `i18n.js`, `icons.js`, `app.js`. Full list of changes, checks and open points: last section of `HANDOFF.md`.

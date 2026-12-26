# MASTER SPEC — HOME MEDICINE INVENTORY

## 1. Maqsad
Butun oila uchun uyda mavjud dori vositalari, vitaminlar, BAQlar va tibbiy buyumlarni yagona katalogda hisobga olish. Asosiy maqsad — bor narsani unutmaslik, ortiqcha qayta xaridni kamaytirish, yaroqlilik va qoldiqni nazorat qilish hamda shifokorga aniq ro‘yxat ko‘rsatish.

## 2. Natija
tdbuser/door ichida alohida PWA sahifa: https://tdbuser.github.io/door/home-medicine/

## 3. Interfeys
- Mobil-first, Uzbek Latin asosiy til.
- Katalog, qidiruv, kategoriya va muddat filtrlari.
- Mahsulot kartalari, tahrirlash va qo‘shish oynasi.
- Foto biriktirish, mahsulot ma’lumotlari va yo‘riqnoma qaydlari.
- JSON eksport/import.

## 4. Ma’lumot maydonlari
Nomi, brend, kategoriya, ishlab chiqaruvchi, shtrix-kod, hajm/kuch, miqdor, hisob birligi, qoldiq, ishlab chiqarilgan sana, EXP, saqlash muddati, saqlash sharoiti, sterillik/qadoq holati, LOT/partiya, qo‘llanish bo‘yicha yo‘riqnoma ma’lumoti, izoh, rasmlar.

## 5. Saqlash va maxfiylik
- IndexedDB — asosiy saqlash joyi.
- Fotosuratlar ham IndexedDB ichida saqlanadi.
- JSON backup eksport/import.
- GitHub Pages serveriga shaxsiy ma’lumot jo‘natilmaydi.
- Hozirgi versiyada qurilmalararo avtomatik sinxronlash yo‘q.
- Private browsing rejimida saqlash cheklanishi mumkin.

## 6. Tibbiy xavfsizlik
- Dastur o‘zboshimchalik bilan dori, doza yoki davolash tavsiya qilmaydi.
- Faqat qadoq/yo‘riqnomada tasdiqlangan ma’lumotlar qayd qilinadi.
- Taxminiy hisoblar aniq EXP sanasi sifatida ko‘rsatilmaydi.
- Bir martalik shprits qayta ishlatilmaydi; steril qadoq buzilsa, steril deb hisoblanmaydi.
- Muddati o‘tgan vositalar bo‘yicha ogohlantirish beriladi.

## 7. Tekshiruv
- Yangi mahsulot kiritish va qayta ochganda saqlanishi.
- Rasm biriktirish va tahrirlash.
- Qidiruv, barcha saralashlar va filtrlar.
- JSON eksport/import.
- iPhone Safari va Android Chrome sinovi.

## 8. Hozirgi ma’lumotlar
HL-005 va HL-002 boshlang‘ich yozuvlari. HL-002 ning EXP sanasi faqat hisoblangan oy; qadoqdagi aniq EXP bilan tasdiqlanishi kerak.

## 9. Aniqlashtirilmagan
- Firebase yoki boshqa xizmat orqali xavfsiz qurilmalararo sinxronlash kerakmi.
- Mahsulotlarning original rasmlarini katalogga yuklash va keyingi partiyalarni kiritish.


## 10. Inventory update — HEALTH LINE 5 ml
- Quantity split: 8 pcs with EXP year 2030; 1 pc with EXP year 2031.
- Barcode: 4780016400020.
- Needle: 22G × 1¼″ (0.7 × 32 mm); sterile EO.
- Package states 5-year shelf life and storage +5…+40 °C.
- Exact manufacture date and EXP month/day remain unconfirmed. The interface must show only the confirmed year, not imply a confirmed month/day.


## 11. HEALTH LINE / NAVBAHOR SANOAT 5 ml batch
- Separate stock: 3 pcs.
- Manufacture month: 2026-11; expiry month: 2031-11 (user-confirmed). Exact day remains unspecified and is not displayed as confirmed.
- Barcode 4780016404400; needle 22G × 1¼″ (0.7 × 32 mm); sterile EO; storage +5…+40 °C.


## 12. Navigation and usability
- First screen is a dashboard with stock summary, expiry attention list and quick actions.
- Primary navigation: overview, catalogue, backup.
- Catalogue search is visible immediately; advanced filters and sorting are grouped and collapsible.
- Mobile navigation stays available at the bottom; desktop navigation sits above the content.
- Preserve existing CRUD, photos, IndexedDB, filters, sorting and JSON backup/restore.


## 13. Visual catalogue interaction
- Landing view is a compact image-led catalogue.
- Card hierarchy: large image, product name, concise quantity/expiry indicators, one Details action.
- Image tap opens a dedicated photo viewer; Details opens product information separately.
- Full product metadata remains available inside expandable groups; fields are not deleted.
- Search stays visible; sorting is compact; category and expiry filters sit behind a filter control.
- Preserve all existing data and inventory operations.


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
Earlier interface descriptions above are historical. The approved specification is `CLAUDE_REDESIGN_BRIEF.md`; it is implemented in v12. Full list of changes, checks and open points: last section of `HANDOFF.md`.

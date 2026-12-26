# HANDOFF — HOME MEDICINE INVENTORY

Read this file and linked project documents before continuing.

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

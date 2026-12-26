# NEXT_CHAT — start here (short). Written by Claude, 2026-12-27, site v28

The owner writes Russian, from an iPhone, often by voice. Answer in short, simple Russian. His limits are small: few steps, few screenshots, no re-reading of long files. Details only when needed: HANDOFF.md (history), CURRENT_STATE.md, AI-ROLES.md (roles). **This file is enough for daily work.**

## What it is
Home first-aid-kit catalogue, static PWA, live at https://tdbuser.github.io/door/home-medicine/ (repo `tdbuser/door`, branch `main`, folder `home-medicine/`; work directly there, no new repo). Data lives in the owner's browser (IndexedDB `home-medicine-inventory` v1). Products made by Claude arrive through `feed/`: encrypted, opened by the key in his personal link (`#k=...`).

## Never
- Commit the key, open records, photos or a list of his medicines: the repo is public. Before each commit: `! grep -rqF "$KEY" --exclude-dir=.git .`
- Lose his data or photos, change DB name/store, drop a photo he sent, guess medical facts.

## Start of a chat (2 minutes)
1. Clone with push access, `git pull --ff-only`. Key: from his personal link in the first message; if absent, look in past chats ("HOME MEDICINE"), else ask. Save to `/home/claude/priv/key` (outside the repo).
2. All records with photos: `HM_KEY=$(cat /home/claude/priv/key) python3 tools/unfeed.py /home/claude/priv`. This prints what is already added. Nothing else from the old chat is needed.

## Adding a product (right after his photos, he does nothing by hand)
1. Read everything from the photos. An unclear photo: tell him which one to retake.
2. Leaflet: the box one if he photographed it; else the exact one online (liki.uz, medi.ru, maker's site); if it is not exact, use the nearest, say so in `notes`, and **ask him for the leaflet from the box**.
3. Cut out ALL photos: `tools/shapes.py` (`cutm`, `quad`, `paper`, `sheet`), look at one sheet.
4. Record JSON in `/home/claude/priv` (copy the shape from a decrypted one). Fields: id, name, brand, category, subcategory, manufacturer, barcode, volume, quantity, unit (`tabletka`, `kapsula`, `ampula`, `flakon`, `шт.`), remaining, production, expiry, expiryPrecision (`day`/`month`), expiryEstimated, shelfLife, storage, batch, purpose (active substance in Russian), notes, photos[], thumb, thumbFor (`str(len(p0))+p0[-32:]`), packSize, leaflet (https), `leafPhotos` {ru,uz}, `tr`, `simple`. Signature of a photo = `str(len(x))+x[-24:]`.
   - `tr` {signature:{ru,uz}}: translation of everything printed that is not Russian or Uzbek.
   - `simple`: ru and uz {what,helps,who,no,dose,course,with,doctor,care,ask}, `ban` (red box: expired, dangerous), `pairs[]` {n,why,m,no}, `ills[]`, `routes[]`, `src`. Words for a third-grader, from the leaflet; the doctor decides; no doses for children; no personal advice.
   - Another series (LOT) = separate record; the site joins them by itself.
5. `python3 tools/feed.py rec.json`, one screenshot, key check, commit, push, `gh run list -L 1`. Records do not need a version change.
6. Reply: what was added, how many, date, warning if expired, what is missing.
App files changed: raise `?v=` in index.html, sw.js, styles.css and `CACHE` in sw.js; run `tools/tests/regress.py`; note in CHANGELOG.md.

## Decisions already made
Excel-like sort/filter, small menus, OLX-like categories, dense views; product data visible on the card; series together or apart; photo background by one tap; "What hurts" (`ills.js`); linked and bad combinations; «Инструкция» opens his photo of the leaflet first; expired = red box.

## NEXT TASK (agreed): «Съёмка» inside the site, to save limits
Button in «Добавить». Goal: Claude looks at 1-2 pictures instead of 7-10 and cuts nothing by hand.
1. Slots, each can be skipped or repeated: 6 box sides, blister front/back (or bottle/tube), leaflet sides, other. Camera (`<input capture>`) or several photos from the gallery.
2. For each photo: find the 4 corners automatically (plain JS on a small canvas, no heavy library), the owner can drag corners (big handles, magnifier), rotate by 90; straighten perspective, even out shadows, sharpen a little; never redraw letters. Rounded shapes: keep a crop.
3. Warn about a blurred or dark photo and offer to retake.
4. Result: sheet (collage) with a number, slots labelled, box sides, readable; the leaflet as separate pages, not squeezed into the collage.
5. Draft product is saved on the phone at once with all photos (id = the number), so nothing is lost if he closes the page.
6. «Отправить Claude» makes ONE `.zip` (stored, no library needed): `sheet.jpg`, `leaflet-1.jpg`…, `photos/*.webp` in full quality, `info.json` {id, slots, quantity, comment}. Share sheet (`navigator.share({files})`), fallback download. A zip costs almost no limits: Claude unpacks it, looks only at the sheet and leaflet, and takes the photos for the feed by script. Feed record uses the same id, so the draft is completed, not doubled (identical photos are not repeated by `mergeFeed`).
7. Write `tools/fromzip.py`: zip + text JSON -> record -> feed.
8. Translation and «Простыми словами» stay with Claude; the page cannot do them well offline.
Test on phone width with real-like photos; say honestly that Safari itself was not tested.

## THEN: steps for each complaint (owner asked 2026-12-27)
General «Лечение по шагам» is done (v28, `STEPS` in ills.js, `steps()` in app.js). He wants the same for each illness: what first, what next, when vitamins. Add to each of the 23 complaints in `ILLS` its own short steps (ru, uz), checked against NHS/WHO pages, no doses, the doctor decides; show on the complaint page with the products he has next to their step.

## Waiting for the owner (do not push)
- Leaflets for two expired products whose notes say the leaflet is missing or from another factory.
- «выбросил»: then set quantity 0 for the expired ones.
- «база»: shared cloud database (Firebase), only at his MacBook, he signs in himself.
- Photos of syringes.

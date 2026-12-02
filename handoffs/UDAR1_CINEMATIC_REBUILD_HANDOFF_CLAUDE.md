# UDAR1 — CINEMATIC REBUILD HANDOFF FOR CLAUDE

**Status:** READY FOR REBUILD — current preview rejected by owner  
**Date:** 2026-12-02  
**Project:** Short realistic film — workshop monitor kick  
**Owner's verdict:** Current `udar1_preview.mp4` is 1/10 and must be rebuilt, not cosmetically patched.

## 0. Mandatory team rules
1. Read `../AI-ROLES.md` completely before work. Follow its division of responsibility and additive/no-destruction rules.
2. Do not let ChatGPT and Claude operate the same editing system at the same time. Claude owns the Flow/video-editing session for this task. ChatGPT prepares visual references, shot design, and QC notes.
3. Do not invent or regenerate the approved character and workshop designs in Flow. Use the owner's approved reference images as the visual source. Flow is for animation/video assembly only, not for inventing replacement keyframes.
4. Do not claim a face is pixel-identical when it has been AI-generated. For identity-critical shots, use the approved portrait as a reference and keep face changes to an absolute minimum; if exact identity is required, composite/retain the original face pixels using an editing workflow rather than text-to-video regeneration.
5. Preserve approved assets and original files. Work on copies and keep versions.

## 1. Source material and approved visual canon
The owner supplied:
- `udar1_preview.mp4` — failed current video; inspect it before rebuilding.
- Original workshop photos 4–7.
- Approved clean workshop views: main wide view, angle A (brown door wall), angle B (windows).
- Approved destroyed workshop views: destroyed main wide view, destroyed angle A, destroyed angle B.
- Approved young-character portrait: latest portrait based on the owner's separately supplied no-cap photo `IMG_7765.jpeg`.
- Approved mentor portrait exists for a separate character; do not insert mentor into this monitor-kick scene unless owner asks.

**Continuity rule:** The clean and destroyed versions must be the same physical room, same layout, same lens position and same camera orientation for matching shots. Do not substitute a generic workshop. Do not move windows, door, radiator, desk, map, tool wall, green workbench, equipment cabinet, or blinds between states.

The approved generated room images are visual references, not proof of exact architectural reconstruction. Use the owner's original workshop photos as the ground-truth layout reference.

## 2. Frame-by-frame diagnosis of current preview
The uploaded preview is 5.58 seconds, 24 fps (134 frames). Review at least these moments:
- **0.00–2.46 s:** Character slowly raises and extends the leg. It reads like a slow demonstration/exercise, not a sudden committed kick. The anticipation is too long and the leg movement lacks acceleration.
- **2.46–3.07 s:** The edit jumps to a different, much wider composition. The actual boot-to-monitor contact is not clearly shown. Spatial continuity between the side view and wide view is weak.
- **3.07–4.30 s:** Monitor suddenly appears large in the foreground, already displaced. The transition/trajectory is unclear; sparks are oversized and look like a generic action effect.
- **4.30–5.58 s:** Monitor settles into a front-facing hero position on the floor. Its orientation/trajectory does not convincingly follow from the preceding shot. The room remains largely intact, contradicting the approved destroyed-room references.
- **Across the clip:** Monitor screen content and damage state change abruptly; the monitor seems to teleport/reorient. The room layout/background does not consistently match the owner's reference room.

**Core failure:** no convincing physical cause-and-effect chain, weak edit continuity, wrong room-state continuity, and slow/marionette-like action.

## 3. Required rebuild — do not reuse the current motion
Build a new edit from separate controlled shots. Target total length: approximately 5–7 seconds. Keep action at natural real-time speed; no slow-motion leg raise.

### Shot 1 — Establishing / intention (about 0.5–0.8 s)
- Medium-wide side view in the approved clean workshop.
- Character already positioned naturally beside the desk; no long theatrical pose.
- Camera locked or with only subtle motivated movement.
- Monitor clearly visible on the desk in a consistent position.
- Face, hair, workwear, body proportions and room geometry must match approved references.

### Shot 2 — Kick and contact (about 0.3–0.5 s)
- Separate tighter side angle or medium shot that clearly shows boot-to-monitor contact.
- One fast, decisive kick: brief natural weight shift, hip rotation, knee extension, foot contact, and follow-through.
- The foot must visibly meet the monitor casing; do not let the monitor move before contact.
- Avoid slow-motion, hovering foot, rubber-leg movement, foot sliding, or an exaggerated high kick.
- Keep the kick direction and monitor position physically consistent with Shot 1.

### Shot 3 — Monitor flight (about 0.4–0.7 s)
- Short insert showing the monitor leaving the desk along a single believable arc.
- Preserve monitor shape, stand, screen orientation, and direction of travel across frames.
- No teleportation, sudden scale changes, unexplained rotation, or instant foreground appearance.

### Shot 4 — Floor impact (about 0.4–0.7 s)
- Low-angle insert of the monitor striking the red wooden floor.
- Damage happens on impact, not before. Use believable glass/LCD cracking and a few small fragments.
- A brief tiny electrical flicker is acceptable; avoid explosive showers of sparks. A normal LCD monitor does not explode.
- Debris follows gravity and bounces/slides with diminishing energy.

### Shot 5 — Aftermath wide (about 1.5–2.5 s)
- Cut to the approved destroyed main wide workshop view.
- The destroyed room must visibly match the clean room's geometry and the approved destroyed reference: torn blue blinds, hanging AC, overturned desk, damaged monitor on floor, torn Uzbekistan map, empty pegboard/tools on floor, overturned green workbench, broken equipment-cabinet glass, intact radiator, dust and papers.
- Keep the monitor in a plausible location consistent with its flight direction.
- Character remains in a stable, believable position if visible; otherwise cut to the empty aftermath. Do not regenerate a different person.

## 4. Flow instructions — critical
**Do not use Flow to create replacement still frames or invent the room/person.**
- Import the approved still images as image references/keyframes or image-to-video inputs.
- Use Flow only to animate the supplied approved images/controlled shots, if its current mode supports that reliably.
- If Flow cannot preserve the exact room geometry, face, and object continuity, do not force a single generated continuous clip. Use short clips and conventional editing/compositing between them.
- Do not ask Flow to generate the entire sequence from a text prompt.
- Do not let Flow invent new camera angles that have no approved reference.
- Use the original workshop photos to anchor the room; use the approved clean/destroyed images to anchor the before/after states.
- Keep every shot's first and last frame checked against the approved reference before accepting the clip.

## 5. Cinematography and physical realism
- Style: restrained documentary feature-film realism, not glossy commercial CGI.
- Natural body mechanics and correct contact timing.
- Real-time shutter/motion blur; no artificial slow motion.
- Consistent 24 fps timeline, consistent screen direction and eyelines.
- Camera movement must be motivated and physically plausible.
- Sound design (if added): shoe impact on casing, monitor casing rattle, glass/LCD crack, plastic parts hitting wood, short electrical buzz. No oversized cinematic explosion sound.
- Dust should be subtle and motivated by impacts; do not fill the room with unexplained smoke.

## 6. Quality-control gates — owner approval required between stages
Do not render the final film until these checks pass:
1. **Identity gate:** approved character appearance, no face drift.
2. **Room gate:** same real workshop layout; clean and destroyed states match.
3. **Contact gate:** boot visibly contacts the monitor before it moves.
4. **Physics gate:** one consistent trajectory, believable gravity, rotation, impact and debris.
5. **Edit gate:** no unexplained angle/position jumps; monitor damage progresses logically.
6. **Visual gate:** no cartoon motion, rubber limbs, morphing, duplicated objects, random sparks, text/logo artifacts.
7. **Playback gate:** review full export at normal speed and frame-by-frame around contact and impact.

Deliver low-resolution previews for approval after Shot 2, then after Shot 5. Keep the rejected `udar1_preview.mp4` unchanged as a reference of what not to repeat.

## 7. Immediate next actions for Claude
1. Confirm you read `AI-ROLES.md` and this handoff.
2. Inspect the owner's original preview and approved references in the active project workspace.
3. Report which exact Flow mode/model and controls are available for image-to-video/keyframe reference. Do not assume unsupported controls.
4. Propose the shot-by-shot plan and asset mapping before generating.
5. Rebuild only after mapping each shot to the correct approved reference.
6. Return a preview and a factual QC report: what passed, what failed, and what still needs owner approval.

## 8. Current status
- Rejected preview inspected by ChatGPT: **not acceptable**.
- Approved character and workshop reference images: prepared in this conversation; must be supplied/imported into Claude's active workspace by the owner or through an agreed shared asset location.
- No Flow changes have been made by ChatGPT.
- Next owner action: tell Claude to open this handoff and take over the Flow/video rebuild.

## 9. OWNER CORRECTION — ACTUAL COMPUTER / MONITOR LOCATION (2026-12-02)
**This correction overrides any earlier generic desk placement in this handoff.**

The computer and monitor in the real workshop were NOT positioned on the larger desk/workbench shown in the inaccurate generated scene. The owner has clarified the exact real location:

- The monitor/computer stood on the **small, low cabinet / bedside-table-sized stand**.
- That small stand is **next to the glass-front cabinet** (the glass cabinet/display cabinet).
- The monitor must be placed on that small low stand in the reconstruction, matching the owner's original workshop photos.
- Do not relocate it to the central desk, green workbench, or another invented table.
- The small stand's height and footprint matter: it is low and compact, not a full-size computer desk.
- Before generating or animating any shot, inspect the original workshop photos and identify this exact glass cabinet + adjacent low stand. Use that pair as the spatial anchor.
- Keep the monitor's starting position, kick direction, flight path, and final floor position physically consistent with this actual location.
- If the supplied reference images show the monitor in the wrong place, mark those images as inaccurate for monitor placement; do not treat them as authoritative on this detail. Correct the still reference first using the original workshop photo as the ground truth.

### Required asset correction before animation
1. Re-open the owner's original workshop photos (especially photos 4–7) in the active workspace.
2. Locate the glass cabinet and the adjacent small low stand.
3. Prepare a corrected clean-room reference with the monitor on that small low stand, preserving the room's real geometry.
4. Prepare the matching destroyed-room reference only after the clean layout is correct.
5. Do not start Flow animation until the owner-visible still/reference passes the location check.

**Face lock remains mandatory:** the rejected AI-generated K2/K3 frames are not approved identity references. Use the original `IMG_7765.jpeg` as the face source. Do not regenerate or redraw the face; preserve original face pixels through a suitable compositing workflow. If exact pixel-preserving compositing cannot be done for a given angle, change the shot/camera to fit the original face source rather than inventing a replacement face.

**Current blocker:** ChatGPT's current file search did not retrieve the original UDAR1 workshop photos/video as inspectable attachments in this turn. Claude must reopen the exact original uploads in its active Flow/workspace before making the corrected still. Do not infer the cabinet/stand geometry from the failed preview or generated references.

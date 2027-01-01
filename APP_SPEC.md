# Pixel Animation Studio — APP_SPEC

## 1. Product identity

- **Name:** Pixel Animation Studio
- **Japanese description:** ドット絵アニメーション
- **Repository:** `ttomohisa/htmlapps-pixel-animation-studio`
- **Slug:** `pixel-animation-studio`
- **Application version (this branch):** v1.0.8 (from `app.config.json`; publication requires merging and successful release checks)
- **Release artifacts:** `dist/index.html` and `dist/index.self-extract.html`

## 2. One-sentence purpose

Create small pixel-art animations frame by frame in the browser, preview motion, and export PNG, animated GIF, sprite sheets and editable project files without uploading user data.

## 3. Product principles

- Keep the app intentionally smaller than a full pixel-art suite such as Piskel or Aseprite.
- Optimize for the flow: choose a small canvas → draw → duplicate frames → adjust motion → preview → export.
- Desktop and smartphone are both first-class.
- Runtime processing must remain local to the browser.
- Do not require accounts, installation, cloud storage, analytics, telemetry, or runtime CDN assets.
- Keep the normal readable standalone HTML directly usable from `file://`.

## 4. v1.0.0 scope

### Canvas

- Presets: 16×16, 32×32, 64×64, 128×128.
- Custom width and height from 1 through 128.
- Non-square canvases are valid.
- Transparent pixels are shown over a checkerboard.
- Internal canvas dimensions match sprite pixel dimensions; display enlargement uses nearest-neighbor rendering.

### Drawing

- Pencil.
- Eraser.
- Fill.
- Eyedropper.
- Rectangle Selection, with a native Select all / すべて選択 button for the full canvas.
- Pencil / eraser sizes: 1, 2, 4 px.
- Pointer stroke interpolation must prevent gaps during fast mouse, pen, or touch movement.

### Navigation / view

- Integer zoom plus fit-to-view by activating the live zoom value; no separate Fit button.
- Pan.
- Smartphone pinch zoom / two-finger pan.
- Grid on/off.

### History

- Undo / Redo for drawing and selection edits, with up to 100 Undo entries per frame.
- One pointer stroke counts as one history action.
- Reversible frame deletion may use the reusable `AppToast` Undo pattern.

### Frames / timing / preview

- 1–128 frames.
- Add, duplicate, delete, reorder, select.
- Each frame has a duration from 20–5000 ms in 10 ms steps. New and imported PNG frames start at 100 ms; duplicates retain their original delay.
- Apply one duration to all frames.
- Live preview with Play, Pause, Restart, Loop.
- Onion Skin shows the immediately previous frame only, around 30% opacity, on/off.

### Input

- Image input: PNG only. Open editable `.pixel-project.json` files separately from the start screen or Export (see portable projects below).
- Single PNG can start a project when no dimension exceeds 128.
- Matching PNGs are appended in browser file-list order, up to 128 frames total. The first accepted PNG sets the dimensions for a new project.
- Do not silently resize oversized or mismatched images.
- Report skipped PNGs by reason. A disclosure lets users inspect filenames and dimensions for size errors. Keep accepted frames when some files fail.

### Output

- Current frame PNG at 1× / 2× / 4× / 8×.
- Animated GIF uses a snapshot of the native pixels, frame order and delays and loops infinitely regardless of Preview Loop. Each frame has at most 256 palette entries, including transparency when needed. Alpha below 128 becomes transparent and other pixels become opaque. Use GIF LZW with variable-width codes up to 12 bits. Clear the dictionary at the start of each frame and when full.
- Sprite Sheet PNG arranges all frames at native resolution. Horizontal uses one row. Grid remembers a preferred column count (default 4) in autosaves and project files. Limit the displayed and rendered columns to the available frames without overwriting that preference. PNG scaling affects the current-frame export only.
- Every export shows its download name based on the same editable filename. Reusing a PNG, GIF or `.pixel-project.json` name removes its extension and any generated frame or sprite-sheet suffix on PNGs. Replace path separators, control characters and unsafe characters, trim trailing spaces, hyphens and dots, and fall back to `pixel-animation` when empty.

### Persistence

- IndexedDB autosave with schema versioning, including editing/export preferences (older saves without preferences remain readable).
- Reload recovery: **Continue** has initial focus and restores the last autosave. Pressing Enter initially, Escape, × or the backdrop also resumes it. Only an explicit **Start new** discards it in this dialog. New canvas and project replacement have their own confirmations where cancellation keeps the current project.
- At startup, wait for the initial IndexedDB check and any recovery decision before allowing presets, custom canvas creation, PNG import (including drops) or project opening. Show the checking heading only for reads taking over 200 ms. Restore the normal setup heading and remove `aria-busy` before prompting. If storage is unavailable or the check times out, warn that autosave is unavailable, enable editing and downloads, and ignore late recovery results. Keep the existing autosave schema.

## 5. v1.0.0 explicit non-goals

- Layers.
- Animated WebP export.
- GIF/WebP/JPEG import.
- Sprite sheet import.
- Aseprite import.
- Lasso / Magic Wand.
- Line / rectangle / circle drawing tools.
- Palette editor or palette files.
- Tilemap / tile preview.
- Animation tags / clips.
- Sprite metadata JSON.
- Cloud save, accounts, collaboration, or AI generation.

## 6. v1.0.0 stable requirements

v1.0.0 freezes the first stable feature set and carries forward the v0.9.1 interaction and smartphone refinements without adding new product scope.

### Required user flow

1. Open locally or through static hosting.
2. Start from a preset/custom canvas or one or more PNG files.
3. Draw, edit frames, adjust timing, and preview motion.
4. Use Selection when a pixel region needs to be moved or reused. Leaving Selection clears the visible selection state.
5. On smartphones, use the dedicated Edit / Frames / Preview / Export dock without covering the current workspace.
6. Export PNG, Animated GIF, or Sprite Sheet output.
7. When IndexedDB is available, reload and continue the locally autosaved project.

### Stable UX requirements

- Undo / Redo has one visible control location in the editor toolbar.
- Select all uses the exact `{x:0,y:0,w:width,h:height}` bounds, is idempotent, and does not modify pixels, clipboard, frame timing, persistence schema, or history. It is disabled during drawing, selection drags, pan, and touch gestures. No global Ctrl/Cmd+A handler is added.
- Cancelled deferred touch Fill / Eyedropper actions are discarded only for the matching pointer; ordinary release applies once. Two-finger view gestures release stale selection-drag ownership when the final touch ends without committing an edit. Other drawing and selection cancellation behavior stays unchanged.
- Switching from Selection to another drawing tool clears the selection overlay and selection action bar.
- Paste requires an active destination selection and must not silently paste at the canvas origin.
- Pencil and Eraser show the exact clipped 1 / 2 / 4 px affected footprint on the canvas before drawing.
- Smartphone active-project UI prioritizes the editor and uses a fixed SVG-icon dock for Edit / Frames / Preview / Export.
- The scrolling workspace reserves physical space above the fixed dock.
- Mobile tool buttons fit 320–390 px widths without horizontal page scrolling.
- Import result/error blocks retain bottom breathing room.
- Japanese labels use natural user-facing wording.

## 7. v1.0.0 responsive design

### Desktop

- Header remains aligned with the current `htmlapps-template`.
- The canvas is the largest editing area.
- Undo / Redo appears once in the canvas toolbar.
- Frames, timing, Preview, and Export remain directly reachable.
- Brush-size buttons remain numeric; the canvas itself previews the current brush footprint.
- Export separates Current Frame PNG, Animated GIF, and Sprite Sheet using spacing and restrained dividers, without nested cards.
- Both Sprite Sheet layout labels fit their buttons in either language, including at 641 px.

### Smartphone

- No horizontal page scrolling at 320 / 360 / 375 / 390 px reference widths.
- When a project is active, the landing intro is hidden and the workspace receives the vertical space.
- The main workspace scroll area ends above the fixed bottom dock.
- The fixed dock is Edit / Frames / Preview / Export with SVG icons and text labels.
- Edit uses a compact five-tool grid plus brush, color, and settings sections without nested outlined cards.
- Copy / Cut / Paste / Delete / Clear selection actions appear only while an active selection exists. Select all appears whenever the Selection tool and an active project are available, including before a rectangle is drawn.
- Current Frame PNG, Animated GIF, and Sprite Sheet sections stack vertically in Export.
- Frame reordering has visible directional controls with at least 44 px touch targets. The horizontal strip settles on whole cards so the number and delay remain readable.
- Long filenames remain contained within the viewport.
- One finger draws; two fingers pan / pinch zoom in Edit.

## 8. Data and privacy

- Pixel data, frame timing, editing preferences, and output filename base remain local.
- IndexedDB holds one local autosave. The language preference uses `localStorage` when available. Neither replaces a downloaded project backup.
- PNG, Animated GIF, Sprite Sheet and editable project files are generated entirely in the browser.
- Data leaves the page only through an explicit user-initiated file download.
- No runtime network request from the editor after the initial HTML load. The GitHub link is explicit navigation, never an automatic request or an artwork upload.
- No external API, analytics, telemetry, fonts, images, scripts, or styles.
- CSP keeps `connect-src 'none'`.

## 9. Accessibility

- The header language button shows the target language: `EN` in Japanese and `JA` in English. Preserve the saved language preference and set matching localized `aria-label` / `title` (`英語に切り替え` / `Switch to Japanese`).
- Help open and close controls retain localized accessible names and matching tooltips in both languages.
- Do not display a version in the header. Use the canonical three-part `app.config.json` version in the generated metadata and Help, with a leading `v` only in the desktop footer.
- All icon buttons have accessible text or `aria-label`.
- Localize preset, editor, canvas, mobile, selection and HEX controls on each language change. Both Onion Skin buttons have stable localized names and expose state through `aria-pressed`.
- Active tools, Grid, PNG scale, and Sprite Sheet layout use `aria-pressed`, not color alone.
- Native form labels are associated with filename and Grid column inputs.
- Keyboard focus is visible.
- Space and Enter retain native button activation, including Preview and smartphone navigation. Space does not enter canvas pan mode while a button, link, disclosure, editable field, or dialog owns keyboard input.
- With the canvas or a noninteractive editor surface focused, Space + Drag continues to pan; key release and window blur clear pan readiness.
- Starting a canvas pointer interaction returns keyboard focus to the canvas without scrolling the page, so prior toolbar focus does not capture the next Space-drag gesture.
- Existing Undo / Redo and Selection keyboard shortcuts remain intact.
- Help / confirmation dialogs support Escape and focus restoration.
- While Help or a confirmation is modal, both the document root and body stop background scrolling. Help retains its own scrollable body and reachable close control on short viewports.
- Export status changes are surfaced through the existing toast / `aria-live` system.
- Motion respects `prefers-reduced-motion`.
- Japanese and English both fit at approximately 320 px width without page-level horizontal overflow.

## 10. Browser target

Current stable desktop and mobile Chromium, Firefox, and Safari. Direct `file://` opening is required. PNG export must work without a server or runtime network connection.

## 11. v1.0.0 acceptance criteria

- All v0.1.0 through v0.9.1 drawing, frame, timing, Preview, Onion Skin, persistence, Selection, PNG import and PNG/GIF/Sprite Sheet export, bilingual, privacy, and template requirements continue to pass.
- 16 / 32 / 64 / 128 / Custom canvas creation works, including non-square custom sizes up to 128×128.
- Pencil / Eraser / Fill / Eyedropper / Selection work with Undo / Redo and do not corrupt another frame's history.
- Pencil and Eraser preview the exact clipped 1 / 2 / 4 px affected footprint before drawing.
- Select all covers 1×1, non-square 3×5, and 128×128 canvases including transparent pixels; repeated activation preserves both Undo/Redo stacks and other frames. Full-canvas Cut/Delete remains one undoable edit.
- Cancelled Fill / Eyedropper preserves pixels, active color, recent colors, history, and saved data; unrelated pointer IDs, duplicate release, mouse actions, and two-finger interruptions remain correct.
- Selection clears when leaving the tool; Paste requires an active destination selection.
- Add / Duplicate / Delete / Reorder works up to 128 frames, including delete Undo.
- Per-frame timing, Apply to all, Preview with one Play/Pause toggle, Loop, Restart, optional frame seeking for two or more frames, and Onion Skin work as specified.
- Keyboard Space activates focused toolbar, Preview, mobile-page, and export buttons in Japanese and English without starting pan mode. Canvas Space + Drag, key-repeat, key release after focus changes, dialog protection, and blur cleanup remain intact.
- PNG single/multi import, Drag & Drop, dimension validation, and partial-failure reporting work without silent resize.
- Current-frame PNG 1×/2×/4×/8×, Animated GIF, Horizontal Sprite Sheet, and Grid Sprite Sheet save valid files with sanitized filenames.
- Autosave/recovery works when IndexedDB is available; storage-unavailable mode keeps editing/export usable and explains the reload risk.
- At 320 / 360 / 375 / 390 px widths there is no page-level horizontal overflow and no workspace content is covered by the bottom dock.
- Japanese and English fit without clipped navigation labels or dialogs.
- Opening, closing, and reopening Help or the New canvas confirmation locks and releases background scrolling in Japanese and English, while existing dialog sizing, internal scrolling, Escape, and cancellation behavior remain intact.
- The supplied Pixel Animation Studio SVG remains the only artwork source for favicon and header icon.
- Runtime external network requests remain blocked and CSP includes `connect-src 'none'`.
- `dist/index.html` and `dist/index.self-extract.html` are generated and the self-extracting variant restores the readable HTML byte-for-byte.
- `scripts/check-repository.ps1` passes in a supported Windows PowerShell environment.

## 12. Development roadmap

### v0.1.0 — Canvas Foundation

Canvas creation, Pencil, Eraser, brush sizes, color picker / HEX, Pointer Events, stroke interpolation, responsive foundation, bilingual help.

### v0.2.0 — Editing Core

Fill, Eyedropper, Zoom/Fit/Pan, pinch zoom, Grid, Undo/Redo, recent colors, keyboard shortcuts.

### v0.3.0 — Frames

Frame model, thumbnails, add/duplicate/delete/reorder/select, max 128, dedicated smartphone Frames page.

### v0.4.0 — Timing & Preview

Frame duration, apply-to-all, Play/Pause/Restart/Loop, nearest-neighbor preview.

### v0.5.0 — Onion Skin & Persistence

Previous-frame onion skin, IndexedDB autosave, restore, schema version, storage-unavailable warning.

### v0.6.0 — Selection

Rectangle selection, move/copy/cut/paste/delete, internal clipboard, keyboard movement, Undo/Redo integration.

### v0.7.0 — PNG & Sprite Sheet Export

Current-frame scaled PNG, horizontal/grid sprite sheets, output preview, editable filename, success states.

### v0.8.0 — GIF & PNG Import

In-app GIF encoder, animated GIF output, PNG single/multi import, drag-and-drop, validation and partial-failure states.

### v0.9.0 — Release Candidate / UX

Desktop/mobile refinement, bottom-page navigation where needed, all states, accessibility, Japanese/English review, privacy/CSP/performance regression.

### v1.0.0 — First Stable Release

Full regression, README, screenshots, favicon, versioning, offline verification, both standalone variants, final release documentation.

## 13. In-app help

The upper-right help button opens bilingual guidance covering:

- choosing a canvas size, importing matching PNGs and checking skipped files,
- Pencil / Eraser / Fill / Eyedropper / Selection and brush size,
- Select all, Selection clearing, destination-required paste behavior, and cancelled-touch Fill / Eyedropper behavior,
- choosing a color,
- frame timing, live preview, and Onion Skin behavior,
- local-only processing and no runtime transmission,
- local autosave / recovery, the risk of losing recent edits, how to keep a project file and what happens when storage is unavailable,
- a final **アプリ情報 / About this app** section with version, MIT License and UTC build time on all screen sizes.

Help must be updated whenever user-facing behavior changes and remain fully scrollable on short smartphone viewports.

## v1.0.2 icon consistency

- The canonical icon background and matching green details use `#16624f`.
- Background corner radii are exactly 25% of their corresponding width and height; existing bounds, padding, and foreground artwork are preserved.
- Header, favicon, and self-extract loader inherit the canonical `assets/favicon.svg`.

## v1.0.4 — Portable projects and editing ergonomics

- Save/Open an editable `.pixel-project.json` from Export; Open is also available before creating a canvas. The existing editable filename base applies to project downloads.
- Format marker `pixel-animation-studio`, file version 1, independent from IndexedDB autosave. Maximum 12 MiB; dimensions 1–128, 1–128 frames, durations 20–5000 ms in 10 ms steps, canonical Base64 RGBA buffers of exactly width × height × 4 bytes.
- The project codec preserves RGBA bytes, including partial alpha. When external pixel data passes through the browser canvas, RGB values of transparent or partly transparent pixels may be rounded or cleared. Restore frame order, active frame, timing, active/recent colors (the current palette), Grid, Onion Skin, filename, drawing tool, brush size, preview loop and export settings. Undo history, transient selection/clipboard and viewport position are intentionally excluded; opening fits the canvas.
- Fully validate and prepare all frames before replacing live work. Confirm replacement of an active document. Failed/cancelled imports leave current pixels, frames, settings and histories unchanged. Reject unsupported versions, malformed dimensions/colors/settings/frame buffers, and oversized files before expensive decoding.
- Project loading temporarily prevents editing/source changes. Local autosave remains separate and saves the successfully loaded document; storage-unavailable mode still allows project downloads.
- Zoom changes pixel display size, never the canvas viewport height. Both axes remain scrollable; Space-drag and two-finger pan/pinch continue to work.
- Selection hover shows grab only inside the rectangle, dragging it shows grabbing; starting a two-finger view gesture restores an uncommitted move and releases selection-drag ownership.
- Smartphone selection controls appear only on Edit. Switching tabs preserves selection data.
- PNG scale 1×/2×/4×/8× remains one group. The export actions and optional sheet preview remain available. The later v1.0.6 layout uses quiet desktop columns and stacked mobile sections.
- Help and metadata follow the branch configuration; obsolete language-switch boilerplate is removed in both languages.

Selection moves show a reversible cut preview during dragging. Cancellation, gesture navigation and frame/tool changes discard the preview; committing creates one undo step. Autosave captures only committed pixels.


## Header, Help and mobile layout

- The header has the canonical icon, title, language switch and Help button. Keep the descriptive subtitle on desktop. The desktop footer has the version, MIT License and a link to the repository.
- Hide the informational footer and the start-screen local-processing badge at 820 CSS px and below. At 641–820 px the desktop editor remains active. At 640 px and below, use the fixed editing dock and reserve space for it. Offer PNG selection without mouse-specific drop instructions. **Add PNG** belongs to Frames and **New canvas** to the bottom of Export.
- At every width, the last section of Help shows the app version, MIT License and build time in UTC. The full license text must be reachable by keyboard or touch without external navigation. Keyboard activation of disclosures must not dismiss Help.
- Escape, the close button and genuine backdrop clicks close Help. Only the dialog body scrolls while Help is open.
- Changing the tool, brush size, Preview Loop, PNG scale, Sprite Sheet layout or column count must schedule autosave even without another drawing edit. Verify each in isolation after the previous save finishes.

## v1.0.8 — Current interaction and verification contract

- The `サイズを指定` / `Custom` canvas size controls start collapsed. The 128×128 preset is labeled `最大サイズ` / `Maximum size`.
- Disable all PNG import buttons during decoding and re-enable them when the batch finishes.
- On phones, show import errors for the active project in Frames. When a partial import opens Edit, offer **詳細 / Details** in the message to reach the report. Group skipped filenames by reason and show measured dimensions for size errors.
- On phones, switching tabs returns the workspace to the top without resetting a manually zoomed canvas. If the screen size changes while Edit is hidden, recompute automatic fit when Edit is visible again.
- Keep tool and phone tab selection visible without inset stripes or shadows. Preserve visible keyboard focus and `aria-pressed` state independently.
- Use a brief description for each export choice. Show the resulting filename for each of the four choices, including `.pixel-project.json`. Keep scale, timing, loop, layout and size information visible where relevant.
- The live zoom value (for example, 27×) is the fit-to-view button; there is no separate Fit button.
- Desktop Preview has a centered, 704px-maximum vertical player with header/status above a neutral viewing area, and Play/Pause, Restart, Loop, and an optional frame slider below. Checkerboard appears under the artwork, not across the viewer.
- The Play/Pause button changes icon and label in place. The slider appears for at least two frames; manually selecting a frame pauses playback.
- Phone Preview retains its image-first layout. On phone Edit, the canvas dimensions and autosave status sit below the drawing area; the top project status row is hidden. Cross-breakpoint resizing preserves the same status node.
- The header icon and favicon use the unchanged bytes of `assets/favicon.svg` without an extra icon frame or shadow.
- Editing and exports remain local. The readable and self-extracting standalone variants, source version metadata, Japanese/English strings, and required test suites must agree before release.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.0.8 — Interaction requirements

Drawing tools and colors now have distinct names for assistive technology. Heading levels now follow the structure of the workspace for easier navigation.

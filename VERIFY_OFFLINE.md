# Offline Verification — Pixel Animation Studio

## v1.0.8 readable build and release-candidate checks

1. Run `build-standalone.bat` on Windows. It checks PowerShell syntax and encoding before building. If testing a download instead, use the root `pixel-animation-studio.html` or the regular HTML from the release.
2. Open `dist/index.html` (or the downloaded standalone file) directly with `file://`. Use a fresh browser profile and synthetic artwork for these checks.
3. Open browser developer tools, clear Network and Console, enable offline mode, and reload.
4. Confirm both the browser favicon and upper-left icon use the exact `assets/favicon.svg` artwork, with no extra rounded box, white frame, clipping, or shadow added to the header icon.
5. Verify that the header has **no version badge**. Check 640/641px and 820/821px on the start screen and in the editor. At 820 px and below, the footer and start-screen local-processing badge must be hidden. At 821 px both return on the start screen and the editor has a footer with the version, MIT License and GitHub link. The editing dock appears only in an active project at 640 px and below, where drop instructions are hidden.
6. Recheck Pencil / Eraser / Fill / Eyedropper / Selection, Undo / Redo, Zoom / Pan / Pinch Zoom, Grid, Recent Colors, frames, timing, Preview, Onion Skin, autosave/recovery, and Japanese / English switching. Click the live zoom value (for example, 27×) to fit the canvas; there must be no separate Fit button. Confirm Undo / Redo appears only once in the editor toolbar.
7. Confirm `サイズを指定` / `Custom` is collapsed by default and expands with click, Enter, or Space. Then, from the setup screen, import one 32×32 PNG and confirm it starts a 32×32 project. Import several matching 32×32 PNG files and confirm they are appended in browser file-list order.
8. Mix valid 32×32 PNGs with two 64×64 PNGs, a 129×32 PNG, a damaged PNG and a non-PNG file. Check the counts and one expandable row per reason. Use Enter or Space to inspect filenames and dimensions. Only matching files should become frames.
9. On desktop, drop PNG files onto the start screen import area and onto the editor. On phones use **Choose PNG**, then **Frames → Add PNG**. Run the additional import checks below with synthetic files.
10. Create or keep at least 3 frames and open **Preview**. Confirm Play and Pause share one button, Restart returns to frame 1, Loop changes its selected state, and the slider selects a frame while pausing playback. With only 1 frame, the slider should be absent. On PC, check the large neutral preview area, centered artwork, and playback controls below it; on phone, check the image-first layout. Then open **Export**.
11. In both languages, read the short descriptions for the project, PNG, GIF and Sprite Sheet. Then save the current frame at 1× / 2× / 4× / 8× and confirm 32×32 / 64×64 / 128×128 / 256×256 PNG output, transparent background, and nearest-neighbor pixels.
12. Compare all four displayed names with the downloads. Try `cat`, `cat.png`, `cat.gif`, `cat.pixel-project.json`, `cat-frame-01.png` and `cat-spritesheet.png`. Each should use `cat` as its base. Check that `my cool/anim:v2?` becomes `my cool-anim-v2` on blur and that an empty name becomes `pixel-animation`.
13. Turn off Preview Loop, leave PNG scale at 8×, then export an Animated GIF. Verify the original 32×32 dimensions, frame count, delays, binary transparency and infinite loop. Preview Loop and PNG scale must not change the GIF. For mixed opaque and transparent frames, compare browser playback with the intended viewer: decoders can handle the background differently.
14. Export a Horizontal Sprite Sheet and confirm its dimensions are `frameWidth × frameCount` by `frameHeight`.
15. With a fresh 32×32 project, save and reopen one frame through autosave and through a project file. Duplicate it to four frames and choose Grid. Expect 4 columns and a 128×32 preview and PNG. Set 2 columns and expect 64×64. Delete one frame, reload and check that 2 columns remain selected. With four identical solid frames, the GIF should be below 512 bytes and play with the original timing.
16. Reorder frames and confirm Sprite Sheet order follows the frame strip. Move the Preview slider to a different frame; a current-frame PNG must still match the selected editor thumbnail, including its filename suffix.
17. Run the recovery and portable project checks below.
18. Check 320, 360, 375, 390, 640, 641, 768, 820, 821 and 1280 CSS px for horizontal overflow with expanded results and a long filename. In both languages, switch between **Horizontal** and **Grid** and check both labels fit and the pressed state follows the choice. The dock must leave the workspace unobstructed through 640 px. From 641 px all work areas must be accessible on one page.
19. Switch tools and phone tabs. Confirm the selected control has no inset shadow or stripe. Tab through the controls and check that keyboard focus is still visible. Repeat the phone checks below.
20. Create a Selection, then switch to another tool and confirm the selection overlay/actions disappear. Copy pixels, clear the selection, and confirm Paste is disabled until a new destination selection exists. Move the pointer over the canvas with Pencil and Eraser at 1/2/4 px and confirm the exact affected footprint is previewed and clipped correctly at canvas edges.
21. Test a context where IndexedDB is blocked or unavailable. Confirm editing and export still work while the visible storage warning explains the reload risk.
22. Confirm no external runtime request is made and the Console has no application error.
23. Confirm CSP still contains `connect-src 'none'`.

### Additional import checks

- Before creating a canvas, choose only invalid files. Retry with valid PNGs and confirm the old errors disappear.
- During a slow batch, check that PNG selection is disabled and becomes available after decoding.
- At 127 frames, add two matching files: one should fit and one should be skipped.
- On a phone, start a project with one valid and one oversized PNG. Tap **詳細 / Details** in the message and confirm **Frames** shows the report. Return to Edit and check that the report does not push the canvas down.

### Phone workspace

- At 390 px, show four frames and check that all numbers and delays fit. Add more, scroll and try 5000 ms. Use **Move earlier** and **Move later** and confirm the selected frame stays visible and the arrows have at least 44 px touch targets.
- Confirm the dock has SVG icons, all five tools fit without horizontal scrolling, and a long filename does not widen the page or hide save controls. Check that the canvas size and autosave status appear under the drawing area and remain visible when resizing Edit across 640/641px.
- Pan a zoomed canvas, scroll to the bottom of Export and return to Edit. The toolbar should be in view and the pan position unchanged.
- Resize while on Frames. On return to Edit, manual zoom should persist. Repeat with automatic fit and check that the artwork fits the new viewport.

### Help and language

Switch languages while checking the accessibility tree. Verify the preset, editor, view, mobile drawing, selection and navigation groups and both HEX inputs. Both Onion Skin buttons should have a localized name independent of their pressed state.

1. In both languages, check that the language button shows the destination: `EN` in Japanese or `JA` in English. Check localized names and tooltips for language, Help and Close, including after a reload.
2. Open **使い方と注意事項 / How to use & notes** from the upper right. At 320 px, 640/641px and desktop widths, scroll to **アプリ情報 / About this app** at the end and expand it. Confirm `Version` shows `1.0.8` (no prefix), the license is MIT License and the build time matches the manifest in UTC to the minute. Check that the desktop footer shows `v1.0.8`.
3. Expand the full license text with Enter and Space. Compare it with `LICENSE`. On a short phone viewport, check the final line is reachable, Close stays in view and the background does not scroll. Close with ×, Escape and a genuine backdrop click in separate trials. Check focus returns to Help each time.

### Recovery and project files

In a test profile with an autosaved project, try both a fast IndexedDB read and one delayed by 400 ms. Only the slow read should show the checking message. While the prompt is open, expect **新しいキャンバス / New canvas** and no `aria-busy` on the setup screen. Try a preset, a custom canvas, PNG selection, a PNG drop and **Open project** during the read and before deciding. None should replace the draft. Also delay the read past the five-second timeout. Expect a storage warning, then create new artwork, download it and let the late read finish. It must not open a recovery prompt, replace the artwork or overwrite the old autosave.

1. Draw a recognizable mark, edit the filename, wait for **Autosaved**, and reload. Check that **Continue** has initial focus. Repeat with Enter, Escape, × and a backdrop click. Each must restore the artwork and filename. Reload again after each case to check the saved copy still exists.
2. Change only one setting after the previous autosave finishes: tool, brush size, Preview Loop, PNG scale, Sprite Sheet layout or column count. Wait for **Autosaved**, then reload and continue without drawing or exporting. Repeat separately for all six settings. Use Grid with at least three frames for the columns test. Switch languages while the status reads `保存中…` / `Saving…`; it must not show `自動保存済み` / `Autosaved` early.
3. Choose **Export → Save project**. Keep the downloaded `.pixel-project.json` (12 MiB maximum). Use **Open project** in Export. Cancel first, then confirm; check artwork, timing, active frame, colors, filename and settings. Reject malformed and oversized files without replacing current work. Undo history, selection, clipboard and zoom do not transfer.
4. With the test file backed up, cancel **New canvas** and confirm the current work remains. Reload and explicitly choose **Start new** at the recovery prompt. Reload again and verify the old prompt is gone. Check **Open project** from the start screen and restore the backup.

### Build parity and hosted copy

When preparing a release, copy the generated readable HTML to the tracked download with `Copy-Item .\dist\index.html .\pixel-animation-studio.html -Force` before running `scripts/check-repository.ps1`. The check rebuilds `dist`; after it passes, repeat the copy so the published root download and final readable output are byte-identical. Do not edit either HTML artifact by hand. The repository check exercises the source, readable, root, and decompressed self-extracting header behavior.

For GitHub Pages, one initial request downloads the HTML. Clear Network after load, enable offline mode, then repeat the same checks. This browser/network inspection is a manual check and is not replaced by the automated repository or Chromium tests.

## Self-extracting variant

1. Open `dist/index.self-extract.html` or the release file `pixel-animation-studio.self-extract.html` directly in a browser with `DecompressionStream`.
2. Confirm the loader uses the same embedded favicon as `dist/index.html`.
3. Confirm the loader disappears and Pixel Animation Studio starts normally.
4. Repeat the core drawing, Selection, Preview, Export, language, and smartphone checks above.
5. Confirm PNG import plus PNG, GIF, and Sprite Sheet downloads work after self-extraction without a network request.
6. Confirm the Console contains no decompression or CSP errors.
7. Run `./scripts/verify-self-extract.ps1 -Path ./dist/index.self-extract.html -ExpectedSourcePath ./dist/index.html` to verify the ASCII-only loader and byte-for-byte restoration of the readable HTML.

## Release documentation and assets

1. Run `./scripts/check-repository.ps1` on Windows. The success message must appear only after all source, standalone, project, export, release, and documentation tests finish.
2. Compare `README.md`, `README.ja.md`, `APP_SPEC.md`, `THIRD_PARTY_NOTICES.md`, and `CHANGELOG.md` with `app.config.json`, the current UI, and the release workflow. The version in this branch is 1.0.8; this does **not** prove the GitHub Release has been published.
3. Compare `assets/screenshot.png`, `assets/screenshot-en.png` and `assets/screenshot-mobile.png` with the editor. Use the editor with a sample project to check the selected tool and mobile tab. The older demonstration videos do not show the current UI. Recapture them before using them for a release.
4. The GitHub Actions Chromium tests cover selected desktop/phone viewports, language, preview controls, and runtime HTTP requests. Manually confirm the exact final standalone builds in Firefox and Safari/iOS as well; these environments are not automatically covered by the Chromium run.
5. The repository owner merges the PR. Pages deployment and release publication are separate. A release requires an actual `app.config.json` version change, a matching changelog entry and successful checks of the exact merged commit. Verify the tag points to that commit and both HTML attachments are present. No version change means no new release.

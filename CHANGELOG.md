# Changelog

## [Unreleased]

### Fixed
- Keep the preferred Sprite Sheet Grid column count (initially 4) across frame changes, autosaves and project files. Fit both layout labels at narrow desktop widths.
- Reuse downloaded filenames without duplicating the extension, frame number or sprite-sheet suffix. Remove trailing hyphens, dots and spaces.
- Clear the startup progress heading and busy state before asking whether to resume a draft. Keep creation and imports locked until the decision finishes.
- Give the editor groups, HEX inputs and Onion Skin buttons accessible names in both languages.
- Show labeled reorder arrows and complete frame cards in the phone frame strip.

### Changed
- Compress GIF image data with a variable-width LZW dictionary while preserving palettes, transparency, timing and looping.
- Align the development version in both READMEs and document the 640 px editing dock and 820 px footer and badge breakpoints.

## [1.0.8] - 2026-12-27

- Drawing tools and colors now have distinct names for assistive technology. Heading levels now follow the structure of the workspace for easier navigation.
- Hide the informational footer and start-screen local-processing badge at 820 px and below. The phone editing dock still appears only at 640 px and below.

## [1.0.7]

### Changed
- Group PNG import errors by cause. Expand a group to see the affected filenames and image dimensions when available. On phones, open the full report in Frames from the notification after a partial import.
- Simplify the selected drawing tool and phone tab styles. Keep all five tool labels visible at 320 px.
- Shorten the new-canvas and export instructions in Japanese and English. Show drag-and-drop instructions only on desktop.
- Move the version from the header to the end of Help, alongside the full MIT License and UTC build time. Add a GitHub link to the desktop footer.
- Refresh the Japanese and English guides and the desktop and phone screenshots.

### Fixed
- Check for an existing autosave before allowing a new canvas or file import, so a slow startup cannot overwrite a draft. If storage is unavailable or the check times out, editing and export still work without autosave.
- Restore the previous project when the recovery prompt closes with Escape, × or a backdrop click. Continue has initial focus, so pressing Enter no longer discards the autosave. Only Start new discards it from this prompt.
- Autosave changes to the tool, brush size, Preview Loop, PNG scale, Sprite Sheet layout and columns even if no drawing edit follows.
- Return to the top of the editor when switching back from a scrolled phone tab, so the toolbar is visible.
- When the phone viewport changes on another tab, refit the canvas on return to Edit without resetting a manually chosen zoom.
- Disable Add PNG on phones while an import is in progress, just as on desktop.

## [1.0.6]

### Changed
- Rebuild desktop Preview as a focused player: header and frame timing above a larger, neutral viewing stage; playback and optional frame scrubber below. Keep the canvas transparency checkerboard only under the artwork, without nesting additional cards.
- Keep mobile Preview's image-first reading order and tap layout, and preserve keyboard playback, Loop, per-frame timing and slider behaviour.
- Render the raw canonical `assets/favicon.svg` as the header `<img>` without an outer rounded/shadowed box. The favicon and header still embed identical, unchanged SVG bytes in standalone HTML.
- Rework Preview as a compact player: one Play/Pause button with a changing icon, secondary Restart and clearly selected Loop controls, and a frame scrubber that appears only for multi-frame animations; simplify the bilingual status layout and remove the redundant explanatory line.
- Remove the divider above the collapsed Custom canvas-size control.
- On phones, move canvas dimensions and autosave status from the top of the editor to its compact footer in place of duplicated zoom/tool text, and give the drawing stage the recovered vertical space. Keep desktop placement and live status intact at breakpoint changes.
- Shorten the 128×128 preset note to “Maximum size”, keep custom dimensions collapsed until requested, and make the live zoom value a clickable Fit control (keyboard-accessible) without the separate Fit button.
- Replace stacked bordered cards on the canvas setup, export and phone editing views with quiet sections and dividers; retain useful input, canvas and selected-frame boundaries.
- Redesign button hierarchy: softer presets, clean tool selection, underlined segmented choices, lighter secondary actions, and neutral export buttons alongside primary create/save actions.
- Remove the redundant hero heading, shorten Japanese and English introductions, and hide the introduction after a project opens.
- Soften cards, reduce emphasis on desktop project actions, and align major layout spacing to an 8 px rhythm.
- Hide the local-processing badge on phones, move PNG import to Frames and New canvas to the bottom of Export, and remove the extra phone file-picker fallback while preserving regular PNG import.

### Fixed
- Reconcile the updated favicon crop from PR #14 into the v1.0.6 standalone asset without replacing its foreground artwork, and verify the canonical icon in the release test suite.
- Preserve the in-progress autosave indicator when switching Japanese/English; a language change must not falsely show that a pending write has completed.
- Complete the full repository test suite before printing its success banner, and add version, help, offline-checklist, and bilingual-documentation consistency tests.
- Update the offline release checklist, specification, and third-party notices to match the v1.0.6 branch rather than obsolete Fit-button and v1.0.1 steps.
- Avoid full sprite-sheet rasterization on routine edits, frame-list updates, and filename changes; render the expanded preview on demand with debounced updates.
- Reject oversized and invalid PNG dimensions from the IHDR before allocating a decoded image.
- Preserve drawing and export preferences in IndexedDB autosave while accepting older saved projects without them.
- Explain Canvas size-related sprite-sheet export errors and how to adjust Grid columns.
- Correct the direct-open standalone instructions and update the documented stable version.
- Keep the editing dock available when hiding the informational footer on phones. Move build information to the end of Help and preserve keyboard access.

## [1.0.5] - 2026-11-11

### Fixed
- Cancel PNG imports started in an earlier project so late decoding cannot add wrong-size frames to a replacement canvas.
- Snapshot pixels, timing, and frame order before asynchronous GIF encoding; keep PNG, GIF, and sprite-sheet filenames stable during export.
- Preserve all 256 opaque colors when GIF transparency is not required; reserve a transparent index only for frames that need one. Use weighted median-cut reduction when more colors are present, avoiding severe gradient banding from coarse RGB buckets.
- Flush pending autosave on page hide where the browser permits, and advise manual project files for important work.
- Prevent deleted-frame Undo from restoring into a different project or exceeding the 128-frame limit.
- Prevent delayed IndexedDB recovery prompts from replacing a newly created canvas, and reject corrupted saved frame data before changing the active project.
- Recalculate remaining frame capacity when PNG decoding ends so edits during import cannot exceed 128 frames.

### Changed
- Replace version-specific Help section headings with stable Japanese and English wording.
- Add a post-merge GitHub Actions workflow that creates a version tag and GitHub Release only after the merged source passes the standalone build and regression checks.

## [1.0.4] - 2026-10-16

### Added
- Portable versioned project files with bounded validation, exact frame/color/timing round trips and confirmed replacement, independent of autosave.
- Project-file regression tests for maximum dimensions/frame count, malformed input, size limits, cancellation, and unchanged work on failed imports.

### Fixed
- Preview selection moves as a cut from the original position while dragging; cancel safely and commit one undo step.
- Hide build information on smartphone layouts; clarify practical whole-image uses for Select all.
- Keep zoom inside a fixed-height scrollable viewport on desktop and mobile.
- Show grab/grabbing cursors for selection moves; release uncommitted moves when touch navigation takes over.
- Restrict mobile selection controls to Edit without clearing selections on tab switches.
- Keep all four PNG scales together, repair the PNG card markup, and align compact desktop export actions.
- Synchronize help/release version, remove obsolete language-switch instructions, and simplify the Japanese heading.

## Earlier help clarification

- Clarify Japanese and English help by removing internal layout, implementation, and audit commentary while preserving usage guidance and cautions.

All notable changes to Pixel Animation Studio will be documented in this file.

## [1.0.3] - 2026-10-11

### Fixed
- Stop document and body scrolling while Help or a confirmation is modal, preserving the existing dialog layouts and internal scroll areas.
- Document modal scrolling in Japanese and English and add source/release regression checks to the canonical repository check.

## [1.0.2] - 2026-10-09

### Fixed
- Normalize the canonical app icon to `#16624f` with exact 25% background corner radii, preserving existing artwork and padding.
- Keep the app header, favicon, and generated standalone variants synchronized.

## [Unreleased]

- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

### Added

- Add a native, bilingual Select all action to select the entire canvas without changing pixels, clipboard contents, frame data, or editing history. Keep it unavailable during canvas gestures and retain native keyboard activation.
- Cover selection, interrupted touch actions, and export invariants with executable synthetic Canvas regressions across source, readable, root standalone, and self-extracting releases.

### Fixed

- Discard cancelled deferred touch Fill and Eyedropper actions instead of applying them on pointer cancellation. Ordinary releases still apply exactly once.
- Release stale selection-drag ownership when a two-finger view gesture ends, so Select all becomes available again without committing an edit.

- Preserve native Space behavior on focused buttons, links, and disclosure controls instead of intercepting it for canvas panning. Preview controls, mobile workspace tabs, and export actions can again be operated with Space.
- Return keyboard focus to the canvas when drawing starts, so Space-drag panning continues to work after using a toolbar control.
- Keep canvas Space-drag panning, editable-field/dialog protection, editing shortcuts, and keyup/blur cleanup unchanged; document the keyboard focus behavior in both languages.
- Add executable keyboard regression checks against source, readable, root standalone, and decompressed self-extracting releases, including root-artifact parity.

## [1.0.1] - 2026-10-07

### Fixed

- Standardize the header language target as EN / JA with matching localized accessible names and tooltips.
- Keep Help open/close labels and tooltips localized and synchronize the header version with canonical release metadata.
- Add executable bilingual header regressions across source, readable, self-extracting, and root releases.

## [1.0.0] - 2026-09-22

### Changed

- Promoted Pixel Animation Studio to the first stable release without expanding the frozen v1.0 feature scope.
- Reworked `README.md` and `README.ja.md` to match the established Browser Kitty repository format used by PDF Organizer, including demo, usage, build, privacy, limitations, and dependency sections.
- Updated in-app version/help labels, APP_SPEC, offline verification, third-party notices, screenshots, and generated standalone artifacts for v1.0.0.

### Verified

- Drawing, brush-footprint preview, Selection, frame management, timing, Preview, Onion Skin, autosave/recovery, PNG import, PNG/GIF/Sprite Sheet export, Japanese/English, and smartphone layout.
- Runtime network blocking, favicon/header icon consistency, standalone placeholder replacement, and self-extracting byte-for-byte restoration.

## [0.9.1] - 2026-09-22

### Changed

- Replaced the brush-size button hover color swatch with an on-canvas brush footprint preview.
- Pencil preview uses the current drawing color and matches the actual 1 / 2 / 4 px affected area.
- Eraser preview shows the exact area that will be cleared.
- Brush footprint preview is clipped at canvas edges and hidden while panning or using non-brush tools.

## [0.9.0] - 2026-09-22

### Changed

- Removed the duplicate History Undo / Redo controls and kept the canvas-toolbar controls as the single visible history location.
- Switching away from Selection now clears the visible selection overlay and action bar.
- Paste now requires an active destination selection instead of silently pasting at the canvas origin.
- Brush-size controls show the current drawing color on hover/focus.
- Reworked the smartphone active-project layout into an app-like scroll area with a fixed SVG-icon workspace dock that does not cover content.
- Compacted the smartphone drawing tools into a five-tool row and improved card spacing, project status, and import-result breathing room.
- Japanese drawing-tool labels now use natural user-facing wording.

### Verified

- Selection clear-on-tool-switch, Paste gating, brush-color hover, single Undo / Redo control location, and mobile layout behavior.
- 320–390 px smartphone widths without page-level horizontal overflow or workspace-dock overlap.
- Existing PNG import, GIF export, Sprite Sheet, autosave, CSP, favicon, and standalone build constraints remain unchanged.

## [0.8.0] - 2026-09-22

### Added

- PNG import from a single file or multiple matching-size files.
- File picker and Drag & Drop import with dimension, format, decode, and frame-limit validation.
- Partial import results that separate successfully added frames from rejected files.
- Animated GIF export using all frame delays, transparent pixels, and infinite looping.
- GIF encoding progress and palette reduction for frames that exceed GIF color limits.

### Changed

- Export now covers PNG, Animated GIF, and Sprite Sheet output under one editable filename base.
- Header metadata, help, APP_SPEC, README files, and offline verification now describe PNG import and GIF export.
- v0.8.0 keeps zero third-party runtime dependencies; GIF encoding is implemented in the standalone app.

## [0.7.0] - 2026-09-22

### Added

- Current-frame PNG export at 1× / 2× / 4× / 8× with transparency and nearest-neighbor scaling.
- Horizontal and Grid sprite-sheet PNG export for all frames.
- Configurable Grid column count with output-size, frame-size, row, and column preview.
- Editable and sanitized output filename shared by PNG and sprite-sheet exports.
- Dedicated Export workspace on smartphones.

### Changed

- Header metadata now highlights pixel animation, frame editing, and PNG export.
- Autosave also remembers the output filename base.
- Help, APP_SPEC, README files, and offline verification now cover the export workflow.

## [0.6.0] - 2026-09-22

### Added

- Rectangle selection with move, copy, cut, paste, delete, keyboard nudging, and mobile actions.
- Internal pixel clipboard for selection operations.

### Changed

- Selection edits integrate with per-frame Undo / Redo and autosave.
- Frame switching and new-project actions clear the active selection safely.

## [0.5.0] - 2026-09-22

### Added

- Previous-frame Onion Skin rendered at approximately 30% opacity with desktop and smartphone on/off controls.
- IndexedDB project autosave with `schemaVersion: 1` and a 700 ms debounce.
- Reload recovery with Continue / Start new choice showing saved canvas size and frame count.
- Autosave status for saving, saved, and unavailable storage states.
- Visible storage warning that keeps the editor usable when IndexedDB cannot be used.

### Changed

- New Canvas now confirms replacement of the current autosaved project rather than describing all work as unrecoverable.
- Header metadata now highlights pixel animation, Onion Skin, and autosave.
- Help, APP_SPEC, README files, and offline verification now describe the persistence behavior.

## [0.4.0] - 2026-09-22

### Added

- Per-frame display time from 20 to 5000 ms in 10 ms steps, with a 100 ms default.
- Apply-to-all timing control for quickly setting the same delay across every frame.
- Live animation preview with Play, Pause, Restart, and Loop.
- Dedicated Preview workspace on smartphones alongside Edit and Frames.

### Changed

- Replaced the app icon and embedded favicon with the supplied Pixel Animation Studio SVG.
- Realigned the header markup, spacing, controls, responsive behavior, and help button with the current `htmlapps-template` header.
- Replaced the developer-oriented header metadata with app-specific copy: pixel animation, frame editing, and live preview.
- Frame cards now show each frame's display time, and Duplicate carries the source frame's timing forward.

## [0.3.0] - 2026-09-22

### Added

- Multi-frame data model with a maximum of 128 frames.
- Frame thumbnails and current-frame selection.
- Add and Duplicate Frame actions.
- Delete Frame with toast-based Undo while keeping at least one frame.
- Reorder current frame earlier or later.
- Independent Undo / Redo history for each frame.
- Responsive frame strip and smartphone frame controls.

### Changed

- The editor now preserves the current frame before switching, reordering, or creating frames.
- Bilingual help, README files, APP_SPEC, and release metadata now describe the v0.3.0 Frames milestone.

## [0.2.0] - 2026-09-22

### Added

- Fill and Eyedropper tools.
- Undo / Redo history with a 100-action cap.
- Integer zoom, Fit, wheel zoom, Space + Drag pan, and two-finger pan / pinch zoom.
- Optional pixel Grid and Recent Colors.

## [0.1.0] - 2026-09-22

### Added

- Canvas presets and Custom sizes from 1 to 128 pixels per side.
- Pencil / Eraser, 1 / 2 / 4 px brushes, color picker / HEX, and Pointer Events drawing.
- Japanese / English responsive UI and Browser Kitty local-only baseline.

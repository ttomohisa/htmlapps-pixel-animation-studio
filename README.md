# Pixel Animation Studio

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-pixel-animation-studio/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-pixel-animation-studio/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-pixel-animation-studio/)

[日本語版 README](README.ja.md)

Draw pixel art one frame at a time, preview the motion, and save an animated GIF or PNG in your browser.

[Open Pixel Animation Studio](https://ttomohisa.github.io/htmlapps-pixel-animation-studio/) · [Phone screenshot](assets/screenshot-mobile.png) · [Releases](https://github.com/ttomohisa/htmlapps-pixel-animation-studio/releases)

[![Editing a pixel cat with its animation frames below the canvas](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-pixel-animation-studio/)

## Make a short animation

1. Pick **16×16**, **32×32**, **64×64** or **128×128**. For a rectangle, expand **Custom** and enter a width and height of 1–128 px each. You can also start with **Choose PNG**.
2. Draw the first frame with **Pencil**. Use **Eraser** to clear pixels, **Fill** for a connected area and **Eyedropper** to pick a color. Pencil and Eraser have 1, 2 and 4 px brushes. Hover over the canvas to see which pixels the brush will touch.
3. In **Frames**, choose **Duplicate** and change one detail, such as the tip of a tail. **Onion Skin** shows the previous frame faintly. **Add** inserts a blank frame. Use the arrows to reorder frames.
4. Set the **Frame delay** in 10 ms steps from 20 to 5000 ms. A blank frame starts at 100 ms. Duplicate copies both pixels and timing. **Apply to all** sets every frame to the current delay.
5. In **Preview**, press **Play**, then press the same button to Pause. **Restart** returns to frame 1. With two or more frames, moving the slider pauses the preview without changing the frame you are editing.
6. In **Export**, enter a filename without the extension. Choose **Save GIF** for playback, or **Save project** to keep editing later.

Desktop Preview places playback controls below the artwork. On a phone, switch between **Edit**, **Frames**, **Preview** and **Export** at the bottom. Canvas size and autosave status appear below the drawing area. **Add PNG** is in **Frames** and **New canvas** is at the bottom of **Export**.

## Drawing and selection

- Use the mouse wheel to zoom. With the canvas focused, hold `Space` and drag to pan. Select the zoom value to fit the canvas.
- On touchscreens, draw with one finger and use two to pan or pinch to zoom. Fill and Eyedropper apply on release, not on a cancelled touch.
- With **Selection**, drag a rectangle or choose **Select all**. Drag inside it to move the pixels. To paste, copy or cut first, then select a destination. The copy starts at the top left of that selection; anything beyond the canvas is clipped.
- Switching tools clears the selection. Changing phone tabs keeps it, but the selection controls appear only in **Edit**.
- Each frame keeps up to 100 drawing edits for Undo. To restore a **deleted frame**, use **Undo** in the message that appears immediately after deletion.

Use `Tab` to move between controls and `Space` or `Enter` to activate buttons.

| Shortcut | Action |
| --- | --- |
| `Ctrl` / `⌘` + `Z` | Undo |
| `Ctrl` / `⌘` + `Shift` + `Z` or `Ctrl` / `⌘` + `Y` | Redo |
| `Ctrl` / `⌘` + `C`, `X` or `V` | Copy, cut or paste within the editor |
| `Delete` or `Backspace` | Delete selected pixels |
| `Esc` | Clear the selection |
| Arrow keys | Move selected pixels by 1 px, or 5 px with `Shift` |

## Import and export

**PNG is the only image input.** Choose one or more files, or drop them onto the import area or editor on desktop. The first valid PNG sets the canvas size, up to 128×128 px. Each additional PNG must match the canvas. The app adds matching images to the end in the order the browser provides, up to 128 frames total.

If a file is skipped, expand the reason to see the filename and, for size errors, the image dimensions. The app never resizes or crops images on import. On a phone, check the results in **Frames**. If the editor opens after a partial import, tap **Details** in the message to go there.

In **Export**, enter a name to see the filename for each format. You can also paste a previous download name. For example, `cat.png`, `cat-frame-01.png`, `cat-spritesheet.png`, `cat.gif` and `cat.pixel-project.json` all give the base name `cat`. The app replaces unsafe characters, removes trailing spaces, hyphens and dots, and uses `pixel-animation` if the name is empty.

| Output | What you get |
| --- | --- |
| Current frame PNG | `cat-frame-01.png` for frame 1. Select the frame in **Frames**, then choose 1×, 2×, 4× or 8×. Scaling keeps hard pixel edges and transparency. |
| Animated GIF | `cat.gif` uses LZW compression and plays all frames at their original size and delays. It loops forever, even with **Loop** off in Preview. Each frame supports up to 256 palette entries, including transparency. Alpha below 128 becomes transparent. Other pixels become opaque. |
| Sprite Sheet | `cat-spritesheet.png` contains every frame at its original size. Choose **Horizontal** for one row or **Grid** to set the column count. Expand **Sprite Sheet preview** to check the layout before saving. |
| Editable project | `cat.pixel-project.json` stores all frames, timing, current and recent colors, the active frame, filename base and editing/export settings. It excludes Undo/Redo history, selections, clipboard contents and zoom. |

**Grid** starts at 4 columns. With fewer frames, it uses only the columns needed. Autosave and project files remember your preferred count so it applies again as you add frames. If a long sprite sheet exceeds your browser’s canvas limit, try fewer columns. Grid lines and Onion Skin never appear in exported images.

Large projects can require more memory during GIF export. If some frames have transparent areas and others are fully opaque, some viewers may show a background color or traces of the previous frame. Check playback in the viewer you plan to use.

There are no layers, palette files, animation tags or animated WebP exports. The editor does not import GIF, JPEG, WebP or Aseprite projects or split a sprite sheet into frames.

## Resume a project

- **File backup:** In **Export**, choose **Save project**. Use **Open project** on the start screen or in **Export** to load a `.pixel-project.json` file (12 MiB maximum), including on another device. The app validates the file before asking to replace an open project. Cancel to keep your current work.
- **Autosave:** When available, IndexedDB keeps one project in this browser. Wait for **Autosaved** before closing the tab. On reopening, **Continue** restores it. Pressing `Enter` with the initial focus, pressing `Esc`, closing the recovery dialog or clicking outside it also resumes the project. **Start new** discards that autosave.
- **Keep a backup before starting over.** Closing the tab during a save can lose recent edits. Clearing site data, changing browsers or switching between the web and local HTML may leave you without the autosave. You can still draw and download files without browser storage.

## Privacy, browsers and offline use

No installation or sign-in is required. The app processes PNGs, project files and exports locally. It uses `localStorage` for the language preference when available. The hosted page downloads the initial HTML. The editor makes no runtime network requests, uses no analytics, CDN or remote fonts, and sets `connect-src 'none'`. Following a GitHub link opens an external page.

Use a current version of Chromium, Firefox or Safari. To work offline, open [pixel-animation-studio.html](pixel-animation-studio.html) from a downloaded copy of this repository, or download `pixel-animation-studio.html` from a [release](https://github.com/ttomohisa/htmlapps-pixel-animation-studio/releases). It opens directly via `file://` without a local server. The smaller self-extracting single-HTML variant, `pixel-animation-studio.self-extract.html`, requires `DecompressionStream`. If it will not open, use the regular file.

Use **EN** or **JA** to switch languages. Open **? → How to use & notes → About this app** to check the version, MIT License and build time in UTC at any width. At 820 px and below, the footer and local-processing badge are hidden. At 640 px and below, use the bottom tabs to navigate the editor.

## Development

The branch version is **v1.0.8**. Edit `src/index.template.html` and rebuild the HTML. On Windows, run these commands with PowerShell and Node.js 18 or later.

```powershell
./scripts/check-powershell-syntax.ps1
./build-standalone.ps1
Copy-Item ./dist/index.html ./pixel-animation-studio.html -Force
./scripts/check-repository.ps1
Copy-Item ./dist/index.html ./pixel-animation-studio.html -Force
```

For a build only, run `build-standalone.bat`. The build creates `dist/index.html` and `dist/index.self-extract.html`. The repository check rebuilds them, checks the root copy apart from its timestamp and verifies byte-for-byte self-extraction. See [offline checks](VERIFY_OFFLINE.md) and [contribution guidelines](CONTRIBUTING.md).

With Pages configured for GitHub Actions, pushes to `main` trigger [Pages deployment](.github/workflows/deploy-pages.yml). The separate [release workflow](.github/workflows/release-on-merge.yml) checks the exact merged commit. It creates a version tag and a GitHub Release with both HTML files only for a verified version change in `app.config.json` with a matching changelog entry. It skips existing releases.

## License

Copyright © 2026 ttomohisa. [MIT License](LICENSE). The GIF encoder is built in. There are no third-party runtime dependencies. See [third-party notices](THIRD_PARTY_NOTICES.md).

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard.

## v1.0.8

Drawing tools and colors now have distinct names for assistive technology. Heading levels now follow the structure of the workspace for easier navigation.

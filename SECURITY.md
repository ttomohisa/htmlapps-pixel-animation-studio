# Security Policy

## Supported version

Security fixes target the latest version on the default branch.

## Reporting a vulnerability

Do not publish sensitive vulnerability details in a public issue. Use the repository owner's private security reporting channel when available.

Include:

- Affected commit or version.
- Reproduction steps.
- Expected and actual behavior.
- Security impact.
- A minimal test file when file parsing is involved.

## Trust model

Pixel Animation Studio is a static browser application with no backend. Its primary protections are:

- After the initial HTML load, the editor makes no network requests. Its Content Security Policy includes `connect-src 'none'`. The GitHub link is an explicit navigation.
- There are no third-party runtime dependencies, WebRTC connections, analytics, telemetry, remote fonts or silent update checks.
- Files are processed in the browser. The editor uses IndexedDB for one local autosave and `localStorage` for the language preference when available.
- Downloads are user-initiated. A project file contains all frames, timing, colors, the filename base and editing/export settings. It is not encrypted.

A generated HTML file is executable code. Distribute it through a trusted channel and verify hashes for high-trust workflows.

## Input files

### PNG images

Check the PNG signature and IHDR dimensions before decoding. Each side must be 1–128 pixels. Check the decoded dimensions again and reject frames that do not match the canvas. Limit the project to 128 frames, including frames added while a batch is loading. Treat filenames in import reports as text, not HTML.

### Pixel project files

Project JSON is untrusted data, never executable content. Enforce the 12 MiB limit before reading the full file. Validate the format, version, dimensions, frame count, timing, colors, settings and exact canonical Base64 RGBA sizes. Prepare every frame before asking to replace an open project. Project files do not include Undo history, selections or clipboard contents.

## Dependency review

Before adding or upgrading a package:

- Confirm the package identity and exact version.
- Review the scheduled dependency Issue; never treat an available update as an automatic approval to upgrade.
- Review its license and required notices.
- Inspect the browser bundle and package scripts.
- Confirm every runtime support asset is embedded.
- Refresh the selected lock entry with the dependency scripts; never hand-edit a lock hash to bypass a mismatch.
- Rebuild with a clean cache.
- Test with the network disabled.

# Tabi

## TL;DR
Tabi is a 100% client-side browser command bar, providing a quick, simple for fast tab switching, bookmark search, quick utilities, and local browser actions. Press `Cmd+K` (macOS) or `Ctrl+Shift+K` (Windows/Linux) to open the popup.

Demo: [YouTube walkthrough](https://www.youtube.com/watch?v=gLh0bX87wIg)

## Features
- **Universal Search:** Search open tabs across windows, bookmarks, and built-in browser pages (Settings, History, Downloads, Extensions, Passwords, Flags, etc.), or fall back to Google search / direct URL navigation.
- **Filter Menu & Help:** Opens directly to the category filter menu (`All`, `Tabs`, `Bookmarks`, `Tools`, `Web`, `Actions`, and `Help`) so you can narrow results or view a quick guide immediately.
- **Actions:**
  - **Find / Switch Tab:** Jump straight to the best matching open tab using local keyword and topic matching.
  - **Close Tabs:** Close open tabs matching a query or topic.
  - **Organize Tabs:** Organize ungrouped tabs across a selected set of tab groups you set without disturbing existing groups.
  - **Tab Group Settings:** Customize the target tab groups Tabi distributes ungrouped tabs into.
- **Persistent Tab Renaming:** Right-click any webpage and choose **Rename tab…** to set a custom tab title that persists across reloads.
- **Quick Tools:**
  - **Color Picker:** Native eyedropper with HEX, RGB, HSL, and CSS copy buttons.
  - **QR Code Generator:** Generate and download PNG QR codes for any text or URL.
  - **Word Counter:** Live word, character, and sentence counts.
  - **Full Page Screenshot:** Capture and download a full-page stitched PNG.
- **Inline Evaluators:** Instant math (`2 * (3 + 4)`), unit conversions (`10 km to mi`), color conversions (`#00ff99 to rgb`), and live currency conversions (`100 usd to eur`).

## Architecture
1. **Browser Extension (`extension/`)**
   - `manifest.json` / `popup.html` — Native Manifest V3 popup UI (works on `chrome://` and restricted pages).
   - `popup.js` — Search ranking, filter menu, Browser Actions, Organize Tabs & Tab Group Settings, Help panel, quick tools, and inline evaluators.
   - `background.js` — Keyboard shortcut (`open-command-bar`), cross-window tab switching, recent-tab tracking, visible tab capture, and the `"Rename tab…"` context menu.
   - `tab-renamer.js` — Content script that prompts for and reapplies custom tab titles across page reloads.
   - `content.js` — On-demand script injected for full-page screenshot scrolling

## Automated Extension Releases

### How to Release with a Git Tag

  1. Commit and push your changes first (tags point to a specific commit):
   `` git add .``
    ``git commit -m "Prepare v0.3.0 release"``
    ``git push origin main``

  2. Create and push a v* tag:
    ``git tag v0.3.0``
    ``git push origin v0.3.0``
  (The workflow strips the v, sets "version": "0.3.0" in manifest.json, builds tabi-chrome.zip, creates a GitHub Release, and—if ENABLE_CHROME_PUBLISH is true—uploads & publishes
  it to the Chrome Web Store.)
  3. If you need to re-run or fix a tag before publishing:
    ``# Delete local + remote tag, then re-tag on the new commit``
   `` git tag -d v0.3.0``
    ``git push origin :refs/tags/v0.3.0``
    ``git tag v0.3.0``
    ``git push origin v0.3.0``
  (Or bump to v0.3.1—note that Chrome Web Store rejects uploading a zip with the same version number twice once it has been uploaded.)

  • Triggers: Pushing a tag matching v* (e.g., git tag v0.3.0 && git push origin v0.3.0) or running manually via workflow_dispatch.
  • build job: Syncs "version" in extension/manifest.json and extension/manifest.firefox.json from the tag, packages tabi-chrome.zip and tabi-firefox.xpi, uploads workflow
  artifacts, and creates a GitHub Release with both files attached.
  • publish-chrome job: Uploads and auto-publishes tabi-chrome.zip via chrome-webstore-upload-cli when enabled.
  • publish-firefox job: Submits extension/dist/firefox to Firefox Add-ons (AMO) via web-ext sign --channel listed when enabled.

  ### Required GitHub Repo Settings

  Add these under Settings → Secrets and variables → Actions:

  • Chrome Web Store:
      • Variable: ENABLE_CHROME_PUBLISH = true
      • Secrets: CHROME_EXTENSION_ID, CHROME_CLIENT_ID, CHROME_CLIENT_SECRET, CHROME_REFRESH_TOKEN
  • Firefox Add-ons (AMO):
      • Variable: ENABLE_FIREFOX_PUBLISH = true
      • Secrets: AMO_JWT_ISSUER, AMO_JWT_SECRET

## Installation (Chrome)
1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `extension/` folder.

## Firefox
- Build the Firefox package with `sh extension/build-firefox.sh`.
- In Firefox, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `extension/dist/tabi-firefox.xpi` (or `extension/dist/firefox/manifest.json`).
- Requires Firefox 140 or newer (`Cmd+Shift+K` on macOS).

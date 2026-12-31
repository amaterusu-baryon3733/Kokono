# Dark OS v16.5 — Flat & Zero-Error (GitHub Pages Ready)

All 150 files are completely **flat in a single root directory** with **zero subfolders**. Extract and upload all files directly to your GitHub repository root.

## Main Apps & Icons
- **Dark OS** (`index.html`, `dark_os.html`, `manifest.json`) → Icons: `darkos-icon-192.png`, `darkos-icon-512.png` (from `abyss-blackhole.png`)
- **ABYSS VOID (Messaging)** (`abyss_void.html`, `firebase-messaging-sw.js`) → Icon: `abyss-void-main.png` (`icon-192.png` / `icon-512.png`)
- **Dark AI v58** (`dark_ai.html`, `dark_ai_manifest.json`) → Icons: `darkai-icon-192.png`, `darkai-icon-512.png` (from `gojo-chatgpt.png`)
- **Emulator Hub & Launcher** (`emulator_hub.html`, `android_launcher.html`, `lite.html`, `browser_pro.js`)

## Key Fixes Applied
1. **Fixed Dark OS Hang / Blank Screen**: Removed an erroneously injected `<script>` tag inside the virtual filesystem `'hello.html'` JS string literal in `dark_os.html` / `index.html`, and placed the service worker registration cleanly before the closing `</body>`.
2. **Flattened All Paths (0 Subfolders)**: Rewrote all `./avatars/`, `./backgrounds/`, `./dark_icons/`, `./icons/`, `./media/`, and `./video/` references to flat `./filename` paths. Resolved the `sharingan-all-eyes.png` collision by preserving the background version as `bg-sharingan-all-eyes.png`.
3. **Connected Dark AI to All Files**: Updated `books_manifest.json` (fixed Arabic typo and added all 8 merged text/JSON/JSONL/CSV files + 2 `.gz` datasets catalog) and registered all datasets inside `dark_ai.html`.
4. **Fixed Missing Icon / Background References**: Mapped missing `ms-badge-*.png` badges to existing `sharingan-*.png` files and missing `dark_os_bg.webp` to `abyss-blackhole.png`.
5. **Fixed Service Workers & Manifests**: Updated `sw.js`, `dark_ai_sw.js`, `firebase-messaging-sw.js`, `manifest.json`, and `dark_ai_manifest.json` (`start_url` fixed to `./dark_ai.html`).

## Notes on Optional External Files
- 6 optional intro/effect video files (`dm_madara_landscape.mp4`, `dm_madara_portrait.mp4`, `intro.mp4`, `intro_landscape.mp4`, `intro_portrait.mp4`, `minato_rocket.mp4`) were not included in the uploaded archives. If you have them, drop them directly in the same root directory alongside these files.

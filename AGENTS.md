# AGENTS.md — AI Handoff & Architecture Guide

Welcome! This repository is intentionally designed to be **zero-dependency, single-file, and effortless for both humans and AI coding agents to fork, customize, and remix** (MIT Licensed).

---

## 1. Product Goal & Design Philosophy

**Big Text Board (大字對話板)** is a full-screen, giant-text communication board built for face-to-face conversations with seniors, people who are hard of hearing, or anyone in a noisy environment.

Core principles:
1. **Maximize text size above all else.** Every pixel of the viewport should serve readable typography.
2. **Minimal, state-driven UI.** Never add permanent buttons unless strictly necessary.
3. **Zero build step, zero runtime dependencies.** The entire web app lives in a single `index.html` and runs directly on GitHub Pages or from local disk.
4. **Local-only user data.** Typed text, recent messages, and custom frequent phrases stay strictly in `localStorage`.

---

## 2. Repository Structure

| Path | Purpose |
| :--- | :--- |
| `index.html` | **Single source of truth for the entire app** (HTML + CSS + JS, 17-language i18n, auto-fit typography, swipe-down phrases sheet). |
| `manifest.json` & `icon.svg` | Minimal PWA manifest (`display: "standalone"`) and SVG icon for full-screen Home Screen launch on Android & iOS. |
| `<lang>/index.html` (17 dirs) | Lightweight static SEO landing pages (`zh-tw`, `zh-cn`, `en`, `ja`, `ko`, `es`, `pt`, `id`, `vi`, `de`, `fr`, `it`, `tr`, `ru`, `ar`, `hi`, `th`) linking into `../?lang=<locale>`. |
| `sitemap.xml` & `robots.txt` | Search engine sitemap with bidirectional `xhtml:link` `hreflang` annotations. |
| `README.md` | Multilingual overview and mobile setup instructions. |
| `LICENSE` | MIT License. |

---

## 3. App State Machine (`index.html`)

```mermaid
stateDiagram-v2
    [*] --> Empty: Blank screen (0 buttons)
    Empty --> Editing: Tap screen (keyboard opens)
    Editing --> Display: Tap "Done" (keyboard closes, giant full-screen text)
    Display --> Editing: Tap text area to edit
    Display --> Cleared: Tap "Clear" (archives to Recent, opens keyboard)
    Editing --> Cleared: Tap "Clear" (clears immediately, keeps keyboard open)
    Cleared --> Editing: Start typing or native keyboard dictation
    Cleared --> Display: Tap "Undo" (restores last cleared text)
```

- **Mid-screen swipe-down gesture** (10%–88% of viewport height when `board.scrollTop <= 0`) opens the **Frequent / Recent** phrases sheet without adding any toolbar buttons.
- **Toolbar visibility rules (`syncToolbar`)**:
  - `btnDone` (`完成`): visible only on touch devices while `isEditing === true`.
  - `btnClear` (`清除`): visible only when `board.value.trim().length > 0` (auto-dims after 2.4s in Display mode).
  - `btnUndo` (`復原`): visible only when board is empty and `lastClearedText` is non-empty; disappears on first character typed.

---

## 4. Hard-Won Mobile Pitfalls (Do Not Regress!)

These behaviors were battle-tested on real iPhone Safari & Android Chrome devices:

1. **Do NOT use `webkitSpeechRecognition` on iOS Safari.**
   - iOS Safari suffers from WebKit Bug #317741 where the 2nd recognition session silently loses hardware microphone access (URL bar shows mic icon, iOS status bar has no orange dot, `onresult` never fires).
   - Instead, rely on the OS-native keyboard dictation microphone (iOS bottom-right 🎙️ / Android Gboard 🎙️), which is 100% reliable in both Safari and Home Screen standalone mode.
2. **Keep `dismissKeyboard()` for the `Done` button on iOS.**
   - On iOS Safari, calling only `board.blur()` often fails to dismiss the keyboard during active IME/dictation, and hiding `btnDone` on `pointerdown` causes a ghost `click` to fall through to `#board` underneath and immediately re-open the keyboard.
   - `dismissKeyboard()` temporarily sets `board.readOnly = true`, blurs `board`, and enforces an `ignoreFocusUntil` (450ms) guard before restoring `readOnly = false` (320ms).
3. **Keep `pointerdown` + `e.preventDefault()` on `btnUndo` and `btnClear` (while editing).**
   - Waiting for `click` while the iOS keyboard is open triggers `blur` first, shifting the toolbar down before `click` completes and forcing the user to tap twice.
4. **Keep `overscroll-behavior-y: none` + `{ passive: false }` `touchmove` interception.**
   - Prevents Safari/Chrome pull-to-refresh from colliding with the mid-screen swipe-down phrases gesture.
5. **Keep `.toolbar-dock` as `position: absolute` inside `.app` (whose height tracks `window.visualViewport.height`).**
   - Ensures the floating toolbar sits cleanly right above the virtual keyboard on mobile without wasting vertical space.

---

## 5. Quick Customization & Remix Guide (歡迎魔改)

- **Change theme / colors**: Edit CSS variables under `:root` in `index.html` (`--bg`, `--fg`, `--danger`, etc.).
- **Add or edit languages / default phrases**: Update the `I18N` dictionary and `SUPPORTED_BASES` array in `index.html`.
  - Locale priority: `?lang=xx` URL query parameter → `navigator.languages` → `'en'` fallback.
  - Arabic (`ar`) sets `document.documentElement.dir = 'rtl'`.
- **Analytics**: Replace or delete the `<script data-goatcounter="...">` tag near the bottom of `index.html` (and in `<lang>/index.html`) when forking.
- **Version label**: `APP_VERSION` in `index.html` is shown in the placeholder during active testing; remove `(${APP_VERSION})` whenever you want a completely clean placeholder.
- **Quick syntax check before committing**:
  ```bash
  node -e "const fs=require('fs'); const html=fs.readFileSync('index.html','utf8'); const m=html.match(/<script>([\s\S]*?)<\/script>/); new Function(m[1]); console.log('JS syntax OK');"
  ```

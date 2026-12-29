# Big Text Board

[Open Big Text Board](https://peterkuo.github.io/big-text-board/) · [Browse all apps](https://peterkuo.github.io/webApps/)

Type a message and show it across a table or a noisy room. The board enlarges your message to fit the visible screen and recalculates when the keyboard opens or closes. Long messages scroll to keep the text readable. It works on iPhone, iPad, Android phones and tablets, and desktop browsers.

## Write and show a message

- Tap the board to type or use the microphone on your keyboard. Dictation depends on your keyboard, operating system and their privacy settings.
- Tap **Done** above the mobile keyboard to make room for the message. Tap the text again to edit. Very long messages can scroll.
- **Clear** starts a new message. **Undo** restores the last message for six seconds, until you start another one. Press Escape while typing to clear. Escape closes an open panel first.
- Swipe down from the middle of the board, press **F2**, or open **? → Frequent / Recent**. Tap a phrase to display it. Star a recent message to keep it, or add your own phrase. Clearing all recent messages asks for confirmation.
- The version appears in the empty board’s prompt and inside **?**. Open Help at the bottom right while the board is empty or being edited. Help disappears in display mode.
- On supported devices, the board asks the screen to stay awake while you show a message. Editing or leaving the app releases the request.
- After deleting a frequent phrase or clearing Recent, tap **Undo** within five seconds while the panel is open. Open tabs coordinate list changes so adding a phrase in one tab preserves additions from another.

## Privacy

Share from **?** to send the app name and public link. The link excludes the current conversation and URL parameters. If the system share sheet is unavailable, the board offers a copy of that link. The recovery dialog can reload the app or reset its language and storage version without clearing saved phrases, messages or the privacy preference.

By default the browser stores the current draft, up to 20 recent messages and up to 30 frequent phrases locally. Clearing a message moves it to Recent. A shared device can show this information to the next person.

**? → Don’t save conversations** removes the saved draft, hides earlier history and stops recording new messages. The current text stays visible. Clearing it still allows a brief in-memory undo. Turning saving back on reveals earlier history. Clear the private draft before starting a new saved message. Frequent phrases are always saved separately. Delete existing history with **Recent → Clear all** while saving is enabled. Browser storage may be unavailable or cleared.

Only the online, visible main page on the official site requests a [GoatCounter page view](https://www.goatcounter.com/help/privacy). It uses a fixed path and title, a random cache buster and an origin-only referrer. It excludes messages, actions, URL parameters and fragments. Language information pages, local previews, archived copies and offline HTML skip counting.

## Languages

Choose **? → Language** or return to **Automatic**. The board uses the browser’s first language, falling back to English when unsupported. A link such as [繁體中文](https://peterkuo.github.io/big-text-board/?lang=zh-TW) overrides your preference for that visit. Switching languages keeps your draft and customized phrases.

English · 繁體中文 · 简体中文 · 日本語 · 한국어 · Español · Português · Français · Deutsch · Italiano · Русский · Türkçe · العربية · हिन्दी · বাংলা · Bahasa Indonesia · Tiếng Việt · ไทย

## Install, update or keep a copy

- **iPhone and iPad** — In Safari choose Share → Add to Home Screen → Add. Choose Open as Web App if offered.
- **Android phones and tablets** — In Chrome open ⋮, choose Install app or Add to Home screen and follow the prompts.

Launch the installed app online once to cache its files. Browser tabs check for updates when opened or reloaded. Installed windows keep a separate copy. Choose **? → Check for updates and install** and reopen to use the new version. Interrupted updates keep the previous complete cache. Browsers may remove stored files.

Press **Ctrl+S** on Windows or Linux, **⌘S** on Mac, or use **? → Download offline HTML**. Open the saved HTML by itself in a browser that runs JavaScript. It needs no network or cache. The file contains no personal messages or settings and never updates itself. Some mobile file viewers disable JavaScript.

Expand **? → Version history** while online to open or download older releases. The three most recent appear first. Each archive stores its data separately and stays on its original version.

## Development

Use Node.js 22+ and Git. No package installation is required. Edit the board in `index.html`. After editing the install names or icons, regenerate the manifests. Rebuild the standalone copy after changes to the app, license or version.

```sh
node tools/home.mjs
node tools/prepare-preview.mjs
node --test
```

Check that origin/main matches the last push. If an explicitly requested follow-up builds on a committed preview awaiting publication, set BOARD_PREVIEW_BASE to that preview’s full commit ID for both preview and publication. It must directly follow origin/main and contain the next numbered build. Leave it unset for ordinary releases. The preview command sets the next version in `index.html` and rebuilds `version.js` and `bigTextBoard.html`. Run it again after edits to update the files without increasing the preview number. Use `node tools/offline.mjs` to rebuild just the current number.

Open `bigTextBoard.html` directly for the standalone version. To preview the website from a checkout with the sibling webapp-kit, run `node ../webapp-kit/tools/catalog.mjs` and visit [the board](http://127.0.0.1:4417/bigTextBoard/). If the dashboard is running, use `node ../webapp-kit/tools/catalog.mjs --refresh`.

## Publishing

GitHub Pages serves the root of `main`. After explicit release approval, use `node tools/publish.mjs` from a clean, committed main with the GitHub CLI signed in, the sibling webapp-kit and webApps checkouts available and the dashboard running. It checks the previous deployment, checks the reviewed version against remote main, archives the previous release, runs tests and pushes the preview without increasing its number. It then invokes the shared public directory publisher and refreshes the local dashboard. A retry on an unchanged remote head does not increment the version. See [project guidance](AGENTS.md) and [handoff notes](docs/HANDOFF.md).

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

Distributed under the [MIT License](LICENSE). Keep the copyright and permission notices with copies. See [source and service notes](docs/RIGHTS.md).

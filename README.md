# Chess.com+

Customize the look of Chess.com and control what appears on stream. This unofficial Manifest V3 extension is independent of Chess.com.

[Download the latest release](https://github.com/voidGrey/chesscomplus/releases/latest) · [Installation](#installation) · [Privacy](#privacy)

## New in 1.2.0

Open **Settings+ → Board style** to change highlights and add a wallpaper. **Extra Settings → Masking** now groups opponent aliases and your stream identity into two cards. Live counters show how many names and avatar links you entered. Expand **How it works** for defaults and formatting tips.

| Board style | Colors | Themes |
| --- | --- | --- |
| ![Highlight colors and wallpaper controls](images/screen_shot_1.png) | ![Square, page and button colors with live preview](images/screen_shot_2.png) | ![Board preset menu including Wood and Sky](images/screen_shot_3.png) |

- **Move highlights** recolors the site's standard highlighted squares, including the last move and selected square where supported. **Legal moves** recolors existing dots and capture rings. The extension does not calculate or suggest moves. Use ↺ beside a color to restore the site's styling.
- **Wallpaper** accepts a PNG, JPEG or WebP up to 10 MB. The browser converts it to WebP and scales the longest side to at most 1920 pixels. Adjust **Dim** for readability. **Remove** reveals the page background again.
- **Colors** previews board squares, the page background and primary buttons. **Save Theme** saves those four colors together. Move colors and wallpaper stay independent when you switch themes.

## Focus and streaming

| Extra Settings → Hiding | Extra Settings → Masking |
| --- | --- |
| ![Streamer Mode, two-player masking and Focus Mode](images/screen_shot_4.png) | ![Custom names and avatars for both sides](images/screen_shot_5.png) |

- **Focus Mode** hides recognized chat, move history and navigation panels on board pages.
- **Streamer Mode** masks your name, flag and avatar. Enable **Mask both players while streaming** to cover both players' identities and ratings and hide supported game chat. This option takes effect only while Streamer Mode is on.
- **Masking** lets you add an alias or image URL with Enter. Click an alias to delete it or use × on a thumbnail. Your stream name and avatar stay separate. Empty avatar lists use the bundled image.

Check your preview before going live. Masking changes what is displayed on supported pages. Profiles, notifications, browser UI and unfamiliar Chess.com layouts can still show identifying information.

## Installation

1. Download **chesscomplus.zip** from [Releases](https://github.com/voidGrey/chesscomplus/releases) and extract it into a permanent folder.
2. Open `chrome://extensions`, enable **Developer mode** and click **Load unpacked**.
3. Select the folder containing `manifest.json`. Pin Chess.com+ and refresh existing Chess.com tabs.
4. To update an unpacked installation, replace the files in the same folder and click **Reload** on the extension card. Avoid running multiple copies.

The signed CRX is for browsers that permit off-store packages. Standard Chrome on Windows and macOS generally blocks them. The 1.2.0 CRX uses the same signing key as 1.1.0. Switching installation methods can change the extension ID and settings.

## Privacy

The extension requests **storage** and runs on `https://chess.com/*` and `https://www.chess.com/*`. Preferences, themes, aliases and avatar URLs use Chrome sync storage. The wallpaper is saved in local extension storage only. It is applied to the page as an image, so use a picture you are comfortable displaying and exposing to page scripts.

Language flags load from flagcdn.com. Avatar thumbnails and custom avatars request images from the hosts you choose. The extension has no analytics service.

## Development

Load the repository root as an unpacked extension. There is no build step. Popup pages share `popup.css`, `tabs.js` and six dictionaries in `locales/` (English, Turkish, German, Russian, Japanese and Chinese). The popup and content scripts share `board.js` and `board.css` for move indicators and wallpaper settings.

Screenshots show the 1.2.0 popup with example settings. Features depend on Chess.com markup and may differ between board layouts.

Built with AI pair programming. [MIT license](LICENSE).

# Chess.com+

> **Disclaimer:** Chess.com+ is an unofficial, community-made browser extension. It is not affiliated with, endorsed by, or sponsored by Chess.com.
>
> Chess.com and its logos belong to their respective owners. The name identifies the website this extension works with.

Customize board colors, move highlights and wallpapers. Hide distractions while playing or mask player details in your stream preview.

[Download the latest release](https://github.com/voidGrey/chesscomplus/releases/latest) · [Installation](#installation) · [Privacy](#privacy) · [Responsible use](#responsible-use) · [License](#license)

## New in 1.2.0

Open **Settings+ → Board style** to change highlights and add a wallpaper. **Extra Settings → Masking** now groups opponent aliases and your stream identity into two cards. Counters show how many aliases and avatar links you have saved. Expand **How it works** for defaults and formatting tips.

| Board style | Colors | Themes |
| --- | --- | --- |
| ![Highlight colors and wallpaper controls](images/screen_shot_1.png) | ![Square, page and button colors with live preview](images/screen_shot_2.png) | ![Board preset menu including Wood and Sky](images/screen_shot_3.png) |

- **Move highlights** recolors the site's standard highlighted squares, including the last move and selected square where supported. **Legal moves** recolors existing dots and capture rings. The extension does not calculate or suggest moves. Use ↺ beside a color to restore the site's styling.
- **Wallpaper** accepts a PNG, JPEG or WebP up to 10 MB. The browser converts it to WebP and scales the longest side to at most 1920 pixels. Adjust **Dim** for readability. **Remove** reveals the page background again.
- **Colors** previews board squares, the page background and primary buttons. **Save Theme** saves those four colors together. Move colors and wallpaper stay independent when you switch themes.

Screenshots show the 1.2.0 popup with example settings.

## Focus and streaming

| Extra Settings → Hiding | Extra Settings → Masking |
| --- | --- |
| ![Streamer Mode, two-player masking and Focus Mode](images/screen_shot_4.png) | ![Custom names and avatars for both sides](images/screen_shot_5.png) |

- **Hiding** lets you mask an opponent’s name or avatar and hide their rating or flag. You can also hide your own rating independently.
- **Focus Mode** hides recognized chat, move history and navigation panels on board pages.
- **Streamer Mode** masks your name, flag and avatar. Enable **Mask both players while streaming** to cover both players' identities and ratings and hide supported game chat. This option takes effect only while Streamer Mode is on.
- **Masking** lets you add an alias or image URL with Enter. Click an alias to delete it or use × on a thumbnail. Your stream name and avatar stay separate. Empty avatar lists use the bundled image.

> **Before going live**, check your stream preview on the board and the game results screen. Masking only changes what appears in your browser. Other players can still see your account details. Profiles, notifications, browser controls and changes to the site layout may expose information on stream.

## Installation

1. Open [Releases](https://github.com/voidGrey/chesscomplus/releases), expand **Assets** and download **chesscomplus.zip**. Extract it into a permanent folder.
2. Open `chrome://extensions`, enable **Developer mode** and click **Load unpacked**.
3. Select the folder containing `manifest.json`. Pin Chess.com+ and refresh existing Chess.com tabs.

**Updating an unpacked installation** — Replace the files in the same folder, click **Reload** on the extension card and refresh your Chess.com tabs. Avoid running multiple copies.

The signed CRX is for browsers that permit off-store packages. Standard Chrome on Windows and macOS generally blocks them. The 1.2.0 CRX uses the same signing key as 1.1.0. Switching installation methods can change the extension ID and settings.

## Privacy

Chess.com+ uses Manifest V3. Its only requested API permission is `storage`. The content scripts run on `https://chess.com/*` and `https://www.chess.com/*` to change page styling and mask supported elements.

| Data | Where it goes |
| --- | --- |
| Preferences, themes, aliases and avatar URLs | Chrome sync storage. These values may sync across devices when browser sync is enabled. |
| Wallpaper | Local extension storage. The image is applied to the page, where page scripts may be able to read it. |
| Language flags | The popup requests flag images from [FlagCDN](https://flagcdn.com/). |
| Avatar images | The masking popup and board can request images from the URLs you provide. Those hosts can receive your IP address. Leave the fields empty to use the bundled avatar. |

Chess.com+ does not include analytics. Avoid using private image links or URLs containing access tokens.

## Responsible use

Chess.com+ changes the appearance of the site. It does not analyze positions, recommend moves or play on your behalf. The legal-move colors apply only to indicators already displayed by Chess.com.

You are responsible for following the [Chess.com User Agreement](https://www.chess.com/legal/user-agreement) and [Fair Play Policy](https://www.chess.com/legal/fair-play). Use images you have permission to display. For extension issues, contact the project through [GitHub Issues](https://github.com/voidGrey/chesscomplus/issues).

## Development

Load the repository root as an unpacked extension. There is no build step. Popup pages share `popup.css`, `tabs.js` and six dictionaries in `locales/` (English, Turkish, German, Russian, Japanese and Chinese). The popup and content scripts share `board.js` and `board.css` for move indicators and wallpaper settings.

Built with AI pair programming.

## License

The extension code is available under the [MIT License](LICENSE). The software is provided **as is**, without warranty. See the license for the full warranty disclaimer and limitation of liability. The license grants no rights to Chess.com trademarks or third-party images.

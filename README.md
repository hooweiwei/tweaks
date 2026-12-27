<div align="center">
  <img src="assets/tweaks.png" width="92" alt="Tweaks">
  <h1>Tweaks</h1>
  <p>Terminal and composer customization for Paseo desktop and web</p>
  <p>by <a href="https://github.com/hooweiwei">hooweiwei</a> · MIT · <a href="README.zh-CN.md">简体中文</a></p>
</div>

![Tweaks](assets/preview.png)

Settings preview rendered from the English controls with sample data. Layout varies by device.

## Install

Use Paseo 0.22.4 or newer. Review the code before installing. Paseo runs trusted plugins without a sandbox.

```sh
paseo plugin add git:hooweiwei/tweaks
```

In **Settings → Plugins → Tweaks**, choose your preferences. The internal plugin ID remains `paseo-plus` for compatibility. If a local copy already uses this ID, do not install a duplicate.

## What changes

- Give the terminal 14 px of padding and 1.25× line height by default. Select a text weight or use a locally installed JetBrains Maple Mono. Colors follow Paseo.
- Hide borders, soften corners and adjust the message box fill separately for light and dark themes. Restore Auto to follow the theme.
- Paste an image to attach it as usual and insert its clipboard name at the cursor, for example `[diagram.png]`. The name is plain text and remains editable.

## Compatibility and privacy

This client-only plugin uses desktop/web styles and the last xterm instance exposed by Paseo. Existing or simultaneously mounted terminals may need a new tab. Future Paseo releases may change these integration points. Other styling plugins can override the same controls. Mobile styling is unsupported.

Preferences are stored in local storage. The paste listener checks filenames and MIME types in the composer. It does not upload images, read terminal output or send messages. If you send a prompt, Paseo handles the text, filenames and attachments according to your provider settings.

## Development

Use Node.js 22 or newer and npm. No runtime dependency installation or build step is required.

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
```

See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md) for credits to Chat Polish and Tree Sidebar.

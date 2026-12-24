# Obsidian Quick Note

A Chrome extension to quickly capture Markdown notes from any web page and save them to your Obsidian vault.

[中文 README](./README.md) | [Chrome Web Store](https://chromewebstore.google.com/detail/obsidian-quick-note/bccahfklfpcbicdgbcakjmjpbeomlhef)

> The legacy version (based on Local REST API) is backed up at: `obsidian-quick-note (old)/`

## Review notes with Obsidian AI plugins (optional, desktop only)

1. Enter your vault folder name in extension settings, choose the configured AI plugin and action, then save settings.
2. In desktop Chrome or Edge, click **Select vault and install or update**, select the vault root and allow writes. The extension writes only `main.js` and `manifest.json` in `.obsidian/plugins/quick-note-bridge/` and does not store the directory handle. This requires the default `.obsidian` configuration directory. Update previous preview installations here too.
3. Reload Obsidian and enable Quick Note Bridge and your AI plugin in Community plugins. The extension never enables plugins automatically. If Claudian offers a plugin API toggle, review all enabled plugins before granting access.
4. Opt in for each clipping. Check the path, prompt and destination in Obsidian. Your model provider may receive the note. Preview requests read-only behavior through the prompt. Use a read-only session to enforce it.

| Plugin | Handoff |
| --- | --- |
| [Claudian](https://github.com/YishenTu/claudian/blob/main/docs/plugin-api.md) | Choose an idle session or open a new draft if `openDraft` is available. |
| [Copilot](https://github.com/logancyang/obsidian-copilot) | Prefill a new draft in configured Agent mode. |
| [Agent Client](https://github.com/rait-09/obsidian-agent-client) | Prefill a new tab with the default agent. |
| [Gemini Scribe](https://github.com/allenhutchison/obsidian-gemini) | Send to the current session after confirmation. Finish existing drafts and attachments first. |
| [Codex Panel](https://github.com/murashit/codex-panel) | Copy the prompt and open the panel. Paste to send. |

Ordinary saves are unchanged. Opting in adds a temporary HTML comment with the target plugin, action, timestamp and checksum. The bridge checks the path and contents on `x-success` or when a new note opens. It removes matching markers before prompting. If the bridge is missing, the file changes, or two minutes pass, the marker may remain. Check the note, remove the trailing `quick-note-bridge:v2` comment if needed and run the corresponding Quick Note Bridge command without saving another copy. The extension backup excludes the marker. Third-party interfaces may change across versions. Copy the prompt manually from the review if an interface is unavailable.

## Organize clippings with your own AI (optional)

In extension settings, go to **Organize notes with your AI** and select **Copy install request**. Paste it into an agent that can run commands. It uses `npx` to install the skill from the default GitHub branch for the current agent at user scope. If the skill is not published yet or Node.js is unavailable, select **Download SKILL.md** and ask your agent to install it as [quick-note-organizer](skills/quick-note-organizer/SKILL.md). For Claude Code, the file should be at `~/.claude/skills/quick-note-organizer/SKILL.md`. Start a new session in the intended vault, grant the necessary access, and try either request.

- `Preview how you would organize Inbox/Caching.md. Leave the file unchanged.`
- `Organize old clippings in Inbox/This Week. List the files for confirmation first.`

The skill follows vault conventions and appends a summary, suggested tags and verified links while preserving the original. Read-only access gives you a preview. Check your client's privacy settings as it may send notes to its model provider. Existing notes work by path.

## Features

- One-click save of Markdown notes to Obsidian
- Auto-switch between Chinese and English UI
- Configurable Obsidian vault name, default folder, and date-based subfolder template
- Real-time save path preview
- Frontmatter support: `title`, `date`, `url`, `author`, `description`, `site`, `tags`
- Temporarily override Frontmatter settings and preview actual values in popup
- Use page title / URL to generate filename
- Selected text can be automatically inserted into the note body
- Capture text and inline `<img>` links across Shadow DOM components in selection order. Precise cross-component selections require `getComposedRanges()` support. Use a screenshot for Canvas drawings.
- Popup tag bar: quickly toggle global tags and add temporary tags
- Website auto-tags: automatically check tags based on domain rules
- Theme switcher: light / dark / auto
- Download the current note or latest handoff backup as Markdown, with automatic download on browser-reported errors
- Draft auto-save and restore
- Temporary override of target folder and filename
- Warn before leaving the options page with unsaved changes

## Prerequisites

- Obsidian desktop app installed.
- Know your **Obsidian vault name** (the name shown in the bottom-left corner of Obsidian).

## Install the Extension

### Install from Web Store (Recommended)

- [Chrome Web Store](https://chromewebstore.google.com/detail/obsidian-quick-note/bccahfklfpcbicdgbcakjmjpbeomlhef)
- Edge Add-ons (coming soon)

### Manual Install

For developers or anyone who wants the latest unreleased version:

```bash
npm install
npm run build
```

Open Chrome → `chrome://extensions` → enable **Developer mode** → click **Load unpacked** → select the `dist/` folder.

## Configure the Extension

1. Right-click the extension icon → **Options** (or click "Settings" in the popup).
2. Enter your **Obsidian vault name** (must match exactly, case-sensitive).
3. Set the default save folder (e.g., `Notes`). Leave empty to save to vault root.
4. Set the date subfolder template (e.g., `{{YYYY}}/{{MM}}`). Leave empty to skip date subfolders.
5. Choose Frontmatter fields and default tags as needed.
6. Save settings.

> **Vault names are case-sensitive.** Check the name in the bottom-left corner of Obsidian. A wrong name may produce a `repository not found` error.

## Usage

1. Click the extension icon to open the popup.
2. Enter Markdown content; if you selected text on the page, it can be auto-inserted.
3. Optionally enable the URL / Title toggle to influence the generated filename.
4. Expand the Frontmatter section to view/adjust fields for this save.
5. Click **Save to Obsidian**.
6. The first time you save on a website, Chrome will ask "Allow this site to open Obsidian?" — check **Always allow**.
7. Confirm the note appears in Obsidian.

Choose **Download Markdown** to export the current note. Before each handoff attempt, the extension keeps a local copy in the browser and replaces the previous copy. If you dismiss the browser prompt or cannot find the note in Obsidian, reopen the popup and choose **Download latest handoff backup**.

## How It Works

Same approach as the official Obsidian Web Clipper:

1. The extension copies the Markdown content to the system clipboard.
2. The current tab navigates to `obsidian://new?file=...&vault=...&clipboard`.
3. Obsidian captures the URI, reads the content from the clipboard, and writes it to the vault.

If clipboard writing fails, it automatically falls back to passing content via the URI parameter.

## Language

The extension automatically switches between Chinese and English based on Chrome's UI language:

- Displays Simplified Chinese when Chrome is set to Chinese (`zh-CN`, `zh-TW`, `zh-HK`, etc.).
- Defaults to English for all other languages.

Manual language switching is not supported yet.

## Development

```bash
npm run dev      # development mode
npm test         # run tests
npm run build    # production build
npm run coverage # coverage report
```

## Manual Testing Checklist

1. Build and load the extension in Chrome.
2. Open Options, fill in the vault name, save, and refresh to verify persistence.
3. Open popup on a normal web page; verify URL/Title toggles affect the filename.
4. Expand the Frontmatter section; verify field previews and temporary overrides work.
5. Click save; verify Chrome asks whether to open Obsidian.
6. Check "Always allow" and save again; verify the prompt no longer appears.
7. Verify the note appears at the expected path in your Obsidian vault.
8. Switch Chrome's UI language to English; verify popup and options display in English.
9. With a temporary vault, dismiss the external protocol prompt or enter a wrong vault name. Reopen the popup and check that you can download the latest `.md` backup.

## Known Limitations

- First-time save on a new domain requires allowing that domain to open Obsidian.
- The extension can detect browser-reported handoff errors and try an automatic download. Check Obsidian to confirm the note was written.
- Target folders must already exist in the Obsidian vault (`obsidian://new` does not auto-create intermediate folders).
- Filename conflicts are not auto-renamed.
- Language switching is based on Chrome UI language; manual switching is not supported yet.

## Support the Developer

If this tool helps you, consider buying the author a coffee ☕

| WeChat | Alipay |
| :---: | :---: |
| ![WeChat Pay](./public/assets/wechat-qr.jpg) | ![Alipay](./public/assets/alipay-qr.jpg) |

## Acknowledgments

- The metadata extraction strategy (author, description, site, etc.) is inspired by [Defuddle](https://github.com/kepano/defuddle), the open-source library behind [Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper). The extraction logic in this extension is implemented independently and does not copy its source code.

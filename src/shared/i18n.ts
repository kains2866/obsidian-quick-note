import { EXTENSION_NAME } from './constants.js';

export type Language = 'zh-CN' | 'en';

export function getLanguage(): Language {
  const raw =
    typeof chrome !== 'undefined' && chrome.i18n?.getUILanguage
      ? chrome.i18n.getUILanguage()
      : navigator.language;
  return raw.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
}

export const messages: Record<Language, Record<string, string>> = {
  'zh-CN': {
    // popup
    saveToObsidian: '保存到 Obsidian',
    saving: '正在发送…',
    sentToObsidian: '已请求打开 Obsidian，请在 Obsidian 中确认笔记已保存。',
    downloadMarkdown: '下载 Markdown',
    downloadLastHandoff: '下载最近一次发送的备份',
    downloadStarted: '已开始下载 Markdown',
    downloadFailed: '下载 Markdown 失败：{error}',
    draftWriteFailed: '无法保存草稿，请下载 Markdown 保留当前内容。',
    saveCancelled: '已取消保存',
    pleaseSetVaultName: '请先填写 Obsidian 仓库名（打开设置）',
    confirmSaveEmptyNote: '编辑器为空，确定要保存空笔记吗？',
    cannotGetCurrentTab: '无法获取当前标签页',
    unknownError: '未知错误',
    saveToPrefix: '保存到：',
    charCount: '字符',
    none: '无',
    folderLabel: '文件夹',
    folderPlaceholder: '覆盖文件夹',
    filenameLabel: '文件名',
    filenamePlaceholder: '覆盖文件名',
    save: '保存',
    cancel: '取消',
    urlToggle: 'URL',
    titleToggle: '标题',
    enterMarkdown: '输入 Markdown…',
    settings: '设置',
    saveFailedDownloading: '发送出错：{error}。正在下载 Markdown…',
    saveFailedDownloaded: '发送出错：{error}。已开始下载 Markdown。',
    saveFailedDownloadFailed: '发送出错：{error}。下载 Markdown 也失败了：{downloadError}',

    // options
    optionsTitle: '{name} 设置',
    vaultNameLabel: 'Obsidian 仓库名',
    vaultNamePlaceholder: '例如：MyVault',
    vaultNameHint: '在 Obsidian 左下角看到的仓库名称，必须完全一致。',
    baseFolderLabel: '默认保存文件夹',
    dateTemplateLabel: '日期子目录模板',
    savePathPreview: '保存位置预览',
    savePathPreviewPlaceholder: '请先填写 Obsidian 仓库名',
    includeSelectedText: '选中文字自动带入正文',
    preserveImagesInSelection: '保留框选内容中的图片链接',
    captureVideoProgress: '呼出时捕获视频播放进度',
    frontmatterLegend: 'Frontmatter',
    dateFormatLabel: 'date 格式',
    dateFormatDate: 'YYYY-MM-DD（日期选择器）',
    dateFormatDatetime: 'YYYY-MM-DD HH:mm:ss',
    dateFormatIso: 'ISO 8601 带时区',
    defaultTagsLabel: 'tags（逗号分隔）',
    defaultTagsPlaceholder: 'quick-note',
    tagBarLabel: 'tags',
    tagAddButton: '+ 添加',
    tagInputPlaceholder: '输入 tags',
    autoSelectFirstTagLabel: '默认选中第一个 tags',
    autoSelectFirstTagHint: '打开 popup 时自动勾选 tags 池的第一个 tag',
    globalTagPoolLabel: 'tags（逗号分隔）',
    globalTagPoolHint: '作为 popup 标签栏的可选来源',
    domainTagRulesTitle: '网站自动 tags',
    domainTagRulesHint: '当访问的网页域名匹配下方规则时，对应的 tags 会自动在 popup 中勾选。',
    domainTagRulesDomainLabel: '域名',
    domainTagRulesTagsLabel: '自动添加 tags',
    addDomainRule: '添加规则',
    editDomainRule: '编辑',
    saveDomainRule: '保存',
    removeDomainRule: '删除',
    invalidDomain: '域名格式不正确',
    emptyDomainOrTags: '域名和 tags 不能为空',
    domainRuleDomainPlaceholder: '例如 bilibili.com',
    domainRuleTagsPlaceholder: '例如 bilibili, 视频笔记',
    saveSettings: '保存设置',
    currentShortcut: '当前快捷键：{shortcut}',
    shortcutNotSet: '当前快捷键：未设置',
    shortcutReadFailed: '当前快捷键：无法读取',
    editShortcuts: '编辑快捷键',
    settingsSaved: '设置已保存',
    unsavedChangesWarning: '当前设置未保存，确定要离开吗？',
    shortcutLoading: '当前快捷键：读取中…',
    themeLabel: '主题',
    themeAuto: '自动',
    themeLight: '浅色模式',
    themeDark: '深色模式',
    dateTemplateError: '（日期模板格式错误）',
    exampleNote: '示例笔记.md',
    exampleVaultName: 'MyVault',
    baseFolderEmptyHint: '默认保存文件夹为空，将保存到仓库根目录',
    dateTemplateEmptyHint: '日期子目录模板为空，不创建日期子目录',

    // footer
    footerMadeBy: 'Made with ❤️ by',
    footerEmail: '邮件反馈',
    supportDeveloper: '☕ 请我喝杯咖啡',
    supportTitle: '感谢你的支持',
    supportClose: '关闭',
    supportQrHint: '如果这个插件帮到了你，欢迎请我喝杯咖啡。',
    wechatPayment: '微信支付',
    alipay: '支付宝',
    supportStar: '在 GitHub 上给项目点个 ⭐ Star',

    // guide
    organizerTitle: '用自己的 AI 整理速记',
    aiPlugin: 'Obsidian 插件', aiOff: '关闭', aiAction: '处理方式',
    aiPreview: '仅预览摘要', aiOrganize: '整理并追加到原文',
    aiSave: '保存后交给 Claudian',
    bridgeHelp: '在目标仓库启用 Claudian。下载桥接包，将解压得到的 quick-note-bridge 文件夹放入仓库的 .obsidian/plugins/，重载 Obsidian 并在社区插件中启用 Quick Note Bridge。',
    bridgeDownload: '下载 Quick Note Bridge (.zip)',
    bridgeUsage: '保存设置后，在速记窗口勾选「保存后交给 Claudian」。在 Obsidian 核对笔记和会话后发送。所选模型可能收到笔记内容。若未弹出确认框，在笔记中运行 Quick Note Bridge 命令。',
    skillTitle: '安装整理 Skill（可选）',
    organizerHelp: '把指令发给能运行命令的 Agent，或下载文件交给它安装。整理时保留原文，补充摘要、标签建议和双链。',
    organizerRequest: '请为当前 Agent 安装 Quick Note Organizer。先检查已有版本，保留本地修改。运行前追加 --agent 参数指定当前客户端，完成后核实安装路径。',
    organizerCopy: '复制安装指令',
    organizerDownload: '下载 SKILL.md',
    organizerCopied: '已复制，请粘贴到 Agent 对话框。',
    organizerManual: '已选中指令，请按 ⌘C 或 Ctrl+C 复制。',
    organizerExample: '安装后，在目标仓库试试「预览整理速记/示例.md，暂不修改文件」。请换成实际笔记路径。',
    guideTitle: '使用指引与常见问题',
    guideVaultNameSummary: 'Obsidian 仓库名',
    guideVaultNameDetail: '填写你要把 Markdown 文件保存到的仓库名字。仓库名可以在 Obsidian 页面左下角看到；如果你有多个仓库，请填写你希望保存到的那个仓库名。',
    guideVaultNameWarning: '务必填写正确：',
    guideVaultNameWarningDetail: '仓库名区分大小写。请与 Obsidian 左下角显示的名称核对。发送后请在 Obsidian 中确认笔记已保存。如果找不到笔记，可以重新打开扩展下载最近一次发送的备份。',
    guideBaseFolderSummary: '默认保存文件夹',
    guideBaseFolderDetail: 'Markdown 文件默认保存到仓库根目录的指定文件夹里。不填写则直接保存到根目录中。',
    guideDateTemplateSummary: '日期子目录模板',
    guideDateTemplateDetail1: '支持 {{YYYY}}/{{MM}}、{{YYYY}}/doc、{{MM}}/{{DD}}/inbox 这类带日期、时间以及固定文件夹的命名模式，填写后会保存到对应的日期子目录中。不填写则保存到「默认保存文件夹」中。',
    guideDateTemplateDetail2: '可用变量：{{YYYY}} 年、{{MM}} 月、{{DD}} 日、{{HH}} 时、{{mm}} 分、{{ss}} 秒。',
    guideSelectedTextSummary: '选中文字自动带入正文',
    guideSelectedTextDetail: '如果在页面上用鼠标框选了文字，打开本插件时会将选中的文字自动粘贴到文本框中。关闭此选项则不带入正文。',
    guidePreserveImagesSummary: '保留框选内容中的图片链接',
    guidePreserveImagesDetail: '开启后，如果框选的内容中包含图片，图片链接会以 Markdown 图片语法一并带入正文。关闭则只保留纯文本。',
    guideCaptureVideoProgressSummary: '呼出时捕获视频播放进度',
    guideCaptureVideoProgressDetail: '开启后，如果页面正在播放视频，打开插件时会自动把当前播放进度以可点击链接的形式插入草稿。支持 YouTube、Bilibili、Vimeo、Dailymotion、Twitch 等平台；其他平台会回退到当前页面链接。',
    guideImageLimitationSummary: '为什么有些图片框选了但没有被保留？',
    guideImageLimitationDetail: '支持框选普通网页和 Shadow DOM 组件中的图片链接。Canvas 绘制的内容请手动截图。',
    guideFrontmatterSummary: 'Frontmatter',
    guideFrontmatterDetail: '勾选对应的选项后，保存的 Markdown 文件会在开头生成 YAML frontmatter，包含对应的内容。例如勾选 title 会写入页面标题，勾选 url 会写入来源链接。',
    guideDefaultTagsSummary: 'tags',
    guideDefaultTagsDetail: '对应 frontmatter 里的 tags，使用逗号分隔多个标签。请注意标签本身不支持空格。',
    guideTagBarSummary: '为什么 popup 里有时看不到 tags 栏？',
    guideTagBarDetail: 'tags 栏是否显示由 Frontmatter 里的 tags 开关控制。只有在 popup 中勾选 tags，或者在设置页默认开启 tags 时，标签栏才会出现。',
    guideTempTagSummary: '临时 tag 和全局 tag 有什么区别？',
    guideTempTagDetail: '在 popup 里点击「+ 添加」新增加的 tag 会显示为浅绿底、虚线边框，表示它只在当前这条笔记生效，不会同步到设置页的常用标签池。来自设置页常用标签池的 tag 显示为白底实线，是全局 tag。',
    guidePermissionSummary: '保存时浏览器询问是否打开 Obsidian？',
    guidePermissionDetail: '这是 Chrome 的安全机制。首次在某个网站保存时，浏览器会询问「是否允许此网站打开 Obsidian」，请勾选始终允许，以后在该网站保存就不会再弹窗。',
    guideLanguageSummary: '界面语言',
    guideLanguageDetail: '扩展根据 Chrome 的界面语言自动切换中文或英文。如需更换语言，请调整 Chrome 设置中的显示语言。',
    guideTroubleshootSummary: '为什么 Obsidian 没有打开或笔记没保存？',
    guideTroubleshootItem1: '确认「Obsidian 仓库名」与 Obsidian 左下角显示的名称完全一致（区分大小写）。',
    guideTroubleshootItem2: '确认「默认保存文件夹」和「日期子目录模板」拼写正确，且该文件夹在仓库中真实存在。',
    guideTroubleshootItem3: '确认 Obsidian 已安装且能处理 obsidian:// 链接。',
  },
  'en': {
    // popup
    saveToObsidian: 'Save to Obsidian',
    saving: 'Sending…',
    sentToObsidian: 'Requested to open Obsidian. Confirm the note was saved there.',
    downloadMarkdown: 'Download Markdown',
    downloadLastHandoff: 'Download latest handoff backup',
    downloadStarted: 'Markdown download started',
    downloadFailed: 'Could not download Markdown: {error}',
    draftWriteFailed: 'Could not save the draft. Download Markdown to keep your changes.',
    saveCancelled: 'Save cancelled',
    pleaseSetVaultName: 'Please set your Obsidian vault name (open settings)',
    confirmSaveEmptyNote: 'The editor is empty. Save an empty note?',
    cannotGetCurrentTab: 'Cannot get current tab',
    unknownError: 'Unknown error',
    saveToPrefix: 'Save to: ',
    charCount: 'characters',
    none: 'None',
    folderLabel: 'Folder',
    folderPlaceholder: 'Override folder',
    filenameLabel: 'Filename',
    filenamePlaceholder: 'Override filename',
    save: 'Save',
    cancel: 'Cancel',
    urlToggle: 'URL',
    titleToggle: 'Title',
    enterMarkdown: 'Enter Markdown…',
    settings: 'Settings',
    saveFailedDownloading: 'Handoff error: {error}. Downloading Markdown…',
    saveFailedDownloaded: 'Handoff error: {error}. Markdown download started.',
    saveFailedDownloadFailed: 'Handoff error: {error}. Markdown download also failed: {downloadError}',

    // options
    optionsTitle: '{name} Settings',
    vaultNameLabel: 'Obsidian vault name',
    vaultNamePlaceholder: 'e.g. MyVault',
    vaultNameHint: 'The vault name shown in the bottom-left corner of Obsidian. Must match exactly.',
    baseFolderLabel: 'Default save folder',
    dateTemplateLabel: 'Date subfolder template',
    savePathPreview: 'Save path preview',
    savePathPreviewPlaceholder: 'Please enter your Obsidian vault name',
    includeSelectedText: 'Auto-insert selected text into note',
    preserveImagesInSelection: 'Preserve image links in selected content',
    captureVideoProgress: 'Capture video playback progress on open',
    frontmatterLegend: 'Frontmatter',
    dateFormatLabel: 'date format',
    dateFormatDate: 'YYYY-MM-DD (date picker)',
    dateFormatDatetime: 'YYYY-MM-DD HH:mm:ss',
    dateFormatIso: 'ISO 8601 with timezone',
    defaultTagsLabel: 'Default tags (comma separated)',
    defaultTagsPlaceholder: 'quick-note',
    tagBarLabel: 'Tags',
    tagAddButton: '+ Add',
    tagInputPlaceholder: 'Enter tag',
    autoSelectFirstTagLabel: 'Auto-select first tag',
    autoSelectFirstTagHint: 'Automatically check the first tag in the global tag pool when opening the popup',
    globalTagPoolLabel: 'Global tag pool (comma separated)',
    globalTagPoolHint: 'Used as the source for the popup tag bar',
    domainTagRulesTitle: 'Website auto-tags',
    domainTagRulesHint: 'When the visited website domain matches a rule below, the corresponding tags will be auto-selected in the popup.',
    domainTagRulesDomainLabel: 'Domain',
    domainTagRulesTagsLabel: 'Auto-add tags',
    addDomainRule: 'Add rule',
    editDomainRule: 'Edit',
    saveDomainRule: 'Save',
    removeDomainRule: 'Remove',
    invalidDomain: 'Invalid domain format',
    emptyDomainOrTags: 'Domain and tags cannot be empty',
    domainRuleDomainPlaceholder: 'e.g. bilibili.com',
    domainRuleTagsPlaceholder: 'e.g. bilibili, video-notes',
    saveSettings: 'Save settings',
    currentShortcut: 'Current shortcut: {shortcut}',
    shortcutNotSet: 'Current shortcut: not set',
    shortcutReadFailed: 'Current shortcut: unable to read',
    editShortcuts: 'Edit shortcuts',
    settingsSaved: 'Settings saved',
    unsavedChangesWarning: 'You have unsaved changes. Are you sure you want to leave?',
    shortcutLoading: 'Current shortcut: loading…',
    themeLabel: 'Theme',
    themeAuto: 'Auto',
    themeLight: 'Light mode',
    themeDark: 'Dark mode',
    dateTemplateError: '(date template format error)',
    exampleNote: 'example-note.md',
    exampleVaultName: 'MyVault',
    baseFolderEmptyHint: 'Default save folder is empty; file will be saved to vault root',
    dateTemplateEmptyHint: 'Date subfolder template is empty; no date subfolder will be created',

    // footer
    footerMadeBy: 'Made with ❤️ by',
    footerEmail: 'Email',
    supportDeveloper: '☕ Buy me a coffee',
    supportTitle: 'Thanks for your support',
    supportClose: 'Close',
    supportQrHint: 'If Quick Note helps you, you can buy me a coffee.',
    wechatPayment: 'WeChat Pay',
    alipay: 'Alipay',
    supportStar: '⭐ Star the project on GitHub',

    // guide
    organizerTitle: 'Organize notes with your AI',
    aiPlugin: 'Obsidian plugin', aiOff: 'Off', aiAction: 'Action',
    aiPreview: 'Preview summary only', aiOrganize: 'Organize and append to note',
    aiSave: 'Send to Claudian after saving',
    bridgeHelp: 'Enable Claudian in the target vault. Download and unzip the bridge into .obsidian/plugins/ so it contains the quick-note-bridge folder. Reload Obsidian and enable Quick Note Bridge in Community plugins.',
    bridgeDownload: 'Download Quick Note Bridge (.zip)',
    bridgeUsage: 'Save settings, then check “Send to Claudian after saving” in the popup. Review the note and session in Obsidian before sending. Your model provider may receive the note. If no dialog opens, run the Quick Note Bridge command from the note.',
    skillTitle: 'Install the organizer skill (optional)',
    organizerHelp: 'Paste this request into an agent that can run commands, or give it the downloaded file. The skill preserves the original and adds a summary, suggested tags and links.',
    organizerRequest: 'Install Quick Note Organizer for this agent. Preserve existing local edits. Append --agent with this client’s ID before running the command, then verify the install path.',
    organizerCopy: 'Copy install request',
    organizerDownload: 'Download SKILL.md',
    organizerCopied: 'Copied. Paste the request into your agent’s chat.',
    organizerManual: 'Request selected. Press ⌘C or Ctrl+C to copy.',
    organizerExample: 'In your vault, try “Preview how you would organize Inbox/Example.md without editing it.” Replace the path with your own.',
    guideTitle: 'Guide & FAQ',
    guideVaultNameSummary: 'Obsidian vault name',
    guideVaultNameDetail: 'Enter the name of the Obsidian vault where you want to save Markdown files. You can see the vault name in the bottom-left corner of Obsidian. If you have multiple vaults, enter the one you want to use.',
    guideVaultNameWarning: 'Make sure it is correct:',
    guideVaultNameWarningDetail: 'The vault name is case-sensitive. Check it against the name in the bottom-left corner of Obsidian. Then verify that the note appears in Obsidian after sending. If it is missing, reopen the extension and download the latest handoff backup.',
    guideBaseFolderSummary: 'Default save folder',
    guideBaseFolderDetail: 'Markdown files are saved to a folder under the vault root by default. Leave empty to save directly to the vault root.',
    guideDateTemplateSummary: 'Date subfolder template',
    guideDateTemplateDetail1: 'Supports patterns like {{YYYY}}/{{MM}}, {{YYYY}}/doc, {{MM}}/{{DD}}/inbox that include dates, times, and fixed folder names. After filling in, files are saved to the corresponding date subfolder. Leave empty to save to the "Default save folder".',
    guideDateTemplateDetail2: 'Available variables: {{YYYY}} year, {{MM}} month, {{DD}} day, {{HH}} hour, {{mm}} minute, {{ss}} second.',
    guideSelectedTextSummary: 'Auto-insert selected text',
    guideSelectedTextDetail: 'If text is selected on the page, it will be automatically pasted into the editor when the extension opens. Turn off this option to not bring selected text.',
    guidePreserveImagesSummary: 'Preserve image links in selected content',
    guidePreserveImagesDetail: 'When enabled, if the selected content contains images, their URLs will be included in the note using Markdown image syntax. When disabled, only plain text is kept.',
    guideCaptureVideoProgressSummary: 'Capture video playback progress on open',
    guideCaptureVideoProgressDetail: 'When enabled, if a video is playing on the page, the current playback position will be inserted into the draft as a clickable link when the popup opens. Supports YouTube, Bilibili, Vimeo, Dailymotion, Twitch and others; unsupported platforms fall back to the current page link.',
    guideImageLimitationSummary: 'Why are some selected images not preserved?',
    guideImageLimitationDetail: 'Select image links on regular pages and inside Shadow DOM components. Use a screenshot for Canvas drawings.',
    guideFrontmatterSummary: 'Frontmatter',
    guideFrontmatterDetail: 'After checking the corresponding options, saved Markdown files will have YAML frontmatter at the beginning containing the corresponding content. For example, checking title will write the page title, and checking url will write the source link.',
    guideDefaultTagsSummary: 'Default tags',
    guideDefaultTagsDetail: 'Corresponds to tags in frontmatter. Use commas to separate multiple tags. Note that tags themselves cannot contain spaces.',
    guideTagBarSummary: 'Why does the tag bar sometimes not appear in the popup?',
    guideTagBarDetail: 'The tag bar is controlled by the tags switch in Frontmatter. It only appears when tags is checked in the popup, or when tags is enabled by default in the settings page.',
    guideTempTagSummary: 'What is the difference between a temporary tag and a global tag?',
    guideTempTagDetail: 'Tags added via the "+ Add" button in the popup have a light green background and dashed border. They only apply to the current note and are not synced to the global tag pool in settings. Tags from the global tag pool have a white background and solid border.',
    guidePermissionSummary: 'Why does the browser ask to open Obsidian when saving?',
    guidePermissionDetail: 'This is Chrome\'s security mechanism. The first time you save on a website, the browser will ask "Allow this site to open Obsidian?" Check Always allow, and future saves on that site will not show the dialog.',
    guideLanguageSummary: 'Language',
    guideLanguageDetail: 'The extension automatically switches between Chinese and English based on Chrome\'s UI language. To change the language, adjust the display language in Chrome settings.',
    guideTroubleshootSummary: 'Why didn\'t Obsidian open or the note save?',
    guideTroubleshootItem1: 'Confirm the Obsidian vault name matches exactly (case-sensitive) the name shown in the bottom-left corner of Obsidian.',
    guideTroubleshootItem2: 'Confirm the default save folder and date subfolder template are spelled correctly and the folder exists in the vault.',
    guideTroubleshootItem3: 'Confirm Obsidian is installed and can handle obsidian:// links.',
  },
};

export function t(key: string, replacements?: Record<string, string>): string {
  const lang = getLanguage();
  let text = messages[lang][key] ?? messages['en'][key] ?? key;
  // Replace the extension name placeholder first so callers can still override
  // it via replacements if they ever need to.
  text = text.replace(/\{name\}/g, EXTENSION_NAME);
  if (replacements) {
    Object.entries(replacements).forEach(([name, value]) => {
      text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), () => value);
    });
  }
  return text;
}

export function localizePage(): void {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) {
      const translated = t(key);
      // Translations with inline HTML (e.g. <code>, <b>) are rendered as HTML.
      // This is safe because all translations are internal/static, not user-generated.
      if (translated.includes('<') && translated.includes('>')) {
        el.innerHTML = translated;
      } else {
        el.textContent = translated;
      }
    }
  });
}

export function localizePlaceholders(): void {
  document
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input[data-i18n-placeholder], textarea[data-i18n-placeholder]',
    )
    .forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.placeholder = t(key);
      }
    });
}

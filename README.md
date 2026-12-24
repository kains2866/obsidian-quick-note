# Obsidian Quick Note

Chrome 浏览器扩展：点击工具栏图标，快速记录 Markdown 笔记并保存到 Obsidian。

[English README](./README.en.md) | [Chrome Web Store](https://chromewebstore.google.com/detail/obsidian-quick-note/bccahfklfpcbicdgbcakjmjpbeomlhef)

> 旧版（基于 Local REST API）已备份在：`obsidian-quick-note (old)/`

---

## 功能特性

- 一键保存 Markdown 笔记到 Obsidian
- 支持中英文界面自动切换
- 可配置 Obsidian 仓库名、默认保存文件夹、日期子目录模板
- 实时预览保存路径
- 支持 Frontmatter 字段：title、date、url、author、description、site、tags
- Popup 中可临时覆盖 Frontmatter 设置并预览实际值
- 页面标题 / URL 可用于生成文件名
- 选中文字可自动带入正文
- 支持跨 Shadow DOM 组件框选文字和标准 `<img>` 图片，图片链接按原位置带入正文。跨组件精确截取需要浏览器支持 `getComposedRanges()`，Canvas 绘制的内容仍需截图。
- Popup 标签栏：快速勾选/取消全局标签，支持临时新增标签
- 网站自动 tags：按域名规则自动为匹配站点勾选对应 tags
- 主题切换：浅色 / 深色 / 跟随系统
- 可手动下载当前 Markdown 和最近一次发送的备份，浏览器明确报错时自动下载兜底文件
- 草稿自动保存与恢复
- 可临时覆盖目标文件夹和文件名
- 离开设置页时若未保存会弹出确认提示

## 使用 Obsidian 的 AI 插件（桌面版，可选）

1. 在扩展设置中填写仓库文件夹名称，选择已配置的 AI 插件及处理方式，保存设置。
2. 在桌面版 Chrome 或 Edge 中点击「选择仓库并安装或更新」，选中仓库根目录并允许写入。扩展仅写入 `.obsidian/plugins/quick-note-bridge/` 中的 `manifest.json` 和 `main.js`，不保留目录句柄。使用默认 `.obsidian` 配置目录。旧预览版用户也请更新。
3. 重载 Obsidian，在社区插件中启用 Quick Note Bridge 和目标 AI 插件。扩展不会自动启用插件。若 Claudian 提供插件 API 开关，开启前请检查全部已启用插件是否可信。
4. 在速记窗口勾选保存后交给 AI，在 Obsidian 中核对笔记、指令及目标。模型可能读取笔记并将其发送至服务商。预览通过提示词要求只读，需要严格限制时请选择只读会话。

| 插件 | 交接方式 |
| --- | --- |
| [Claudian](https://github.com/YishenTu/claudian/blob/main/docs/plugin-api.md) | 选择空闲会话发送，支持 `openDraft` 的版本也可新建草稿 |
| [Copilot](https://github.com/logancyang/obsidian-copilot) | 在已配置的 Agent 模式下新建草稿 |
| [Agent Client](https://github.com/rait-09/obsidian-agent-client) | 默认 Agent 在新标签页预填指令 |
| [Gemini Scribe](https://github.com/allenhutchison/obsidian-gemini) | 确认后向当前会话发送，需先处理已有草稿或附件 |
| [Codex Panel](https://github.com/murashit/codex-panel) | 复制指令并调用打开面板命令，需自行粘贴发送 |

普通保存保持原样。勾选时扩展附加临时 HTML 注释，包含目标插件、动作、时间和校验值。组件在 `x-success` 回调或新笔记打开时核对路径和正文，匹配后移除注释并弹出确认框。组件缺失、文件改名、内容变化或超过两分钟时注释可能保留。请核对笔记，可手动移除末尾的 `quick-note-bridge:v2` 注释并在命令面板运行对应的 Quick Note Bridge 命令，无需重复保存。最近一次发送的备份不含临时注释。第三方插件接口可能随版本变化，缺少接口时可以从确认框手动复制指令。

## 使用自己的 AI 整理速记（可选）

在扩展设置的「用自己的 AI 整理速记」中点击「复制安装指令」，粘贴到能运行命令的 Agent。指令使用 `npx` 从项目的 GitHub 默认分支安装到当前客户端的用户级技能目录。若远程版本尚未发布或本机没有 Node.js，点击「下载 SKILL.md」，将文件交给 Agent 安装为 [quick-note-organizer](skills/quick-note-organizer/SKILL.md)。例如，Claude Code 的个人技能路径为 `~/.claude/skills/quick-note-organizer/SKILL.md`。在目标仓库打开新会话，授予所需的笔记访问权限，试试以下请求。

- `预览整理「速记/缓存策略.md」，保留原文，先别写入。`
- `整理「速记/本周」里的旧摘录，先列出候选文件让我确认。`

Skill 按仓库规范追加摘要、标签建议和已核实的双链。仅能读取笔记时会返回预览。笔记可能由客户端发送给其模型服务商，请先检查隐私设置。已有笔记可直接按路径指定。

## 前置条件

- 安装 Obsidian 桌面版。
- 记住你的 **Obsidian 仓库名**（Obsidian 左下角显示的名称）。

## 安装扩展

### 商店安装（推荐）

- [Chrome Web Store](https://chromewebstore.google.com/detail/obsidian-quick-note/bccahfklfpcbicdgbcakjmjpbeomlhef)
- Edge Add-ons（待补充）

### 手动安装

适用于开发者或想体验最新未发布版本：

```bash
npm install
npm run build
```

打开 Chrome → `chrome://extensions` → 开启 **Developer mode** → **Load unpacked** → 选择 `dist/` 文件夹。

## 配置扩展

1. 右键扩展图标 → **Options**（或点击 popup 中的「设置」）。
2. 填入 **Obsidian 仓库名**（必须与 Obsidian 中显示的名称完全一致，区分大小写）。
3. 设置默认保存文件夹（例如 `速记`），留空则保存到仓库根目录。
4. 设置日期子目录模板（例如 `{{YYYY}}/{{MM}}`），留空则不创建日期子目录。
5. 按需勾选 Frontmatter 字段和默认标签。
6. 保存设置。

> **仓库名区分大小写。** 请与 Obsidian 左下角显示的仓库名核对。如果填错，Obsidian 可能会报 `repository not found`。

## 使用

1. 点击扩展图标打开弹窗。
2. 输入 Markdown 内容；如果在页面上选中了文字，可自动带入正文。
3. 可选开启 URL / 标题开关，用于生成文件名。
4. 展开 Frontmatter 区域，查看/调整本次保存要包含的字段。
5. 点击 **保存到 Obsidian**。
6. 第一次在某个网站保存时，浏览器会询问「是否允许此网站打开 Obsidian」，请勾选 **始终允许**。
7. 在 Obsidian 中确认目标笔记已创建。

弹窗里的 **下载 Markdown** 会导出当前笔记。每次尝试发送前，扩展会在浏览器本地保留一份副本，并替换上一次的副本。如果取消了浏览器提示，或 Obsidian 里找不到笔记，可以重新打开弹窗，选择 **下载最近一次发送的备份**。

## 保存原理

与官方 Obsidian Web Clipper 一致：

1. 扩展把 Markdown 内容复制到系统剪贴板。
2. 当前标签页跳转到 `obsidian://new?file=...&vault=...&clipboard`。
3. Obsidian 捕获该 URI，从剪贴板读取内容，写入仓库。

如果剪贴板写入失败，自动回退到通过 URI 参数传递内容。

## 语言

扩展根据 Chrome 的界面语言自动切换中文或英文：

- Chrome 界面为中文（`zh-CN`、`zh-TW`、`zh-HK` 等）时显示简体中文。
- 其他语言默认显示英文。

暂不提供手动切换。

## 开发

```bash
npm run dev      # 开发模式
npm test         # 运行测试
npm run build    # 生产构建
npm run coverage # 覆盖率
```

## 手动测试清单

1. Build 并加载扩展到 Chrome。
2. 打开设置页，填写仓库名，保存后刷新确认持久化。
3. 在普通网页打开 popup，验证标题/URL 开关影响文件名。
4. 展开 Frontmatter 区域，验证字段预览和临时覆盖生效。
5. 点击保存，验证浏览器询问是否打开 Obsidian。
6. 勾选「始终允许」后再次保存，验证是否不再弹窗。
7. 验证笔记按预期路径出现在 Obsidian 仓库中。
8. 将 Chrome 界面语言切换为英文，验证 popup 和 options 显示英文。
9. 使用临时仓库测试取消协议提示或填错仓库名。重新打开弹窗，确认可以下载最近一次发送的 `.md` 备份。

## 已知限制

- 首次在某个网站保存时需要授权该域名打开 Obsidian。
- 扩展可以检测浏览器报告的发送错误，并在这时尝试自动下载。Obsidian 内部的写入结果需要在 Obsidian 中确认。
- 目标文件夹必须已在 Obsidian 仓库中存在（`obsidian://new` 不会自动创建中间文件夹）。
- 文件名冲突时不会自动重命名。
- 语言切换基于 Chrome 界面语言，暂不支持手动切换。

## 支持开发者

如果这款工具帮到了你，可以扫码请作者喝杯咖啡 ☕

| 微信 | 支付宝 |
| :---: | :---: |
| ![微信支付](./public/assets/wechat-qr.jpg) | ![支付宝](./public/assets/alipay-qr.jpg) |

## 致谢

- 页面元数据（author、description、site 等）的提取思路参考了 [Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper) 所基于的开源库 [Defuddle](https://github.com/kepano/defuddle) 的启发式策略。本扩展独立实现了相关逻辑，未直接复制其源代码。

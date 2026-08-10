# AI 素材采集 Agent 公开展示

这是一个可公开分享的静态脱敏演示，用三个固定预设任务回放 Agent 的素材采集流程、规范和能力边界。页面不连接真实 Agent、API、Hermes、飞书、小红书、社媒助手、Obsidian 或任何私有服务。

## 安全边界

- 仅展示仓库内的脱敏演示数据；不上传岗位卡、Profile、素材库、日志、截图、Cookie、Token 或真实平台 ID。
- 交互仅在浏览器本地切换三个预设任务；没有自由输入、登录、授权、上传或表单提交。
- `dist/` 是唯一允许部署的目录。构建采用白名单复制，并在部署前扫描绝对路径、凭据、平台 ID、真实小红书链接、`.env` 和日志内容。

## 本地使用

```powershell
npm.cmd run verify
python -m http.server 4173 --directory dist
```

在浏览器打开 `http://127.0.0.1:4173/`。`npm run verify` 会运行 Node 功能测试、Python 安全扫描器回归测试、白名单构建和 `dist` 隐私扫描。

## GitHub Pages

GitHub Actions 会在推送到 `main` 后先执行 `npm run verify`，只有功能测试、白名单构建和隐私扫描都通过时，才上传 `dist/` 并发布到 GitHub Pages。

公开站点：https://sravanthin20-blip.github.io/xiaohongshu-ai-material-agent/

```powershell
git push -u origin main
```

工作流只以上述 `dist/` 目录为 Pages artifact。部署完成后，应从 `https://<owner>.github.io/<repository>/` 重新检查页面、三个预设任务、安全说明和无外部数据请求。

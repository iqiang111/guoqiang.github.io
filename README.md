# Guoqiang Jia — Academic Homepage

学术个人主页源码。线上地址：<https://iqiang111.github.io/>

纯静态站点，**不使用 Jekyll**（根目录 `.nojekyll` 已关闭 GitHub Pages 的 Jekyll 构建）。
周记用 Markdown 撰写，由 Node 脚本 `build.mjs` 编译成静态 HTML。

## 目录

- `index.html`：主页（直接编辑 HTML）
- `assets/style.css`：全站样式
- `assets/img/me.webp`：头像；`favicon.ico`、`assets/img/favicon*.png`、`apple-touch-icon.png`：站点图标
- `_weekly/YYYY-MM-DD.md`：周记源文件（Markdown）
- `weekly/*.html`：由 `_weekly/` 生成的周记页面（构建产物，需一并提交）
- `_templates/weekly.md`：周记模板
- `build.mjs` / `package.json`：Markdown → HTML 构建脚本与依赖

## 本地预览

```bash
python -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/
```

## 更新主页

直接编辑 `index.html`，保存后刷新即可预览。

## 发表一篇 Weekly

1. 复制 `_templates/weekly.md` 到 `_weekly/YYYY-MM-DD.md`（文件名与 front matter 里的 `date` 一致）。
2. 按「本周进展 / 复盘与调整 / 下周计划」写正文。
3. 首次构建先装依赖，然后生成 HTML：

   ```bash
   npm install     # 仅首次
   npm run build   # 读取 _weekly/*.md，生成 weekly/*.html 与 weekly/index.html
   ```

4. 提交并推送（**包含生成的 HTML**）：

   ```bash
   git add .
   git commit -m "weekly: add YYYY-MM-DD"
   git push origin main
   ```

推送到 `main` 后，GitHub Pages 直接托管这些静态文件即可生效，没有额外的服务端构建。

## 说明

- 字体（`assets/fonts/`）仅本地自托管，已在 `.gitignore` 中，不会上传。
- `.nojekyll` 关闭 Jekyll，因此不要添加 `_config.yml`、`_layouts/`、`_sass/` 等 Jekyll 相关文件。

## License

[CC0 1.0 Universal](LICENSE)

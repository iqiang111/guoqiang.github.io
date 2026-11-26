# Guoqiang Jia — Academic Homepage

学术个人主页源码，线上地址：<https://iqiang111.github.io/>

基于 Jekyll 和 [Minimal Light](https://github.com/yaoyao-liu/minimal-light)，由 GitHub Pages 自动构建发布。

## 目录

- `index.md`：主页内容（简介、研究方向、教育、联系方式）
- `_weekly/`：周记，每个 Markdown 文件一篇
- `weekly/index.html`：周记归档页
- `_layouts/`、`_sass/`、`assets/`：布局、样式与资源
- `_config.yml`：站点配置

## 更新主页

编辑 `index.md` 后提交推送即可。

## 发表一篇 Weekly

1. 复制 `_templates/weekly.md` 到 `_weekly/YYYY-MM-DD.md`，文件名与 `date` 一致。
2. 按「本周进展 / 复盘与调整 / 下周计划」三部分写正文。
3. 提交推送：

   ```bash
   git add .
   git commit -m "weekly: add YYYY-MM-DD"
   git push origin main
   ```

GitHub Pages 会自动更新归档页和详情页，无需提交生成的 HTML。

## License

[CC0 1.0 Universal](LICENSE)

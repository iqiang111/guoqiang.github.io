// 从 _weekly/*.md 生成 weekly/*.html 和 weekly/index.html
// 用法：npm run build（或在装有依赖后：node build.mjs）
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "_weekly");
const OUT_DIR = path.join(ROOT, "weekly");

function escapeHtml(s = "") {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// 极简 front matter 解析（不依赖 YAML 库）
function parseFrontMatter(raw) {
  const text = raw.replace(/^﻿/, "");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };

  const data = { tags: [] };
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && key === "tags") {
      data.tags.push(item[1].trim().replace(/^["']|["']$/g, ""));
      continue;
    }
    const kv = line.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
    if (!kv) continue;
    key = kv[1];
    const value = kv[2].trim().replace(/^["']|["']$/g, "");
    if (key === "tags") {
      data.tags = value
        ? value.replace(/^\[|\]$/g, "").split(",").map((t) => t.trim().replace(/^["']|["']$/g, "")).filter(Boolean)
        : [];
    } else {
      data[key] = value;
    }
  }
  return { data, body: m[2] };
}

function zhDate(iso) {
  const [y, m, d] = String(iso).split("-");
  if (!y || !m || !d) return iso;
  return `${y}年${m}月${d}日`;
}

const head = (title, desc) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(desc)}">
  <link rel="icon" href="../favicon.ico" sizes="any">
  <link rel="icon" media="(prefers-color-scheme: dark)" href="../assets/img/favicon-dark.png" type="image/png">
  <link rel="icon" media="(prefers-color-scheme: light)" href="../assets/img/favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="../apple-touch-icon.png">
  <link rel="stylesheet" href="../assets/style.css">
</head>
<body>
  <div class="container">`;

const foot = `
    <footer><p>&copy; 2026 Guoqiang Jia</p></footer>
  </div>
</body>
</html>
`;

function navHtml(prev, next) {
  if (!prev && !next) return "";
  const left = prev
    ? `        <a class="prev" href="${prev.slug}.html">
          <span class="dir">&larr; 较早一篇</span>
          <strong>${escapeHtml(prev.data.title)}</strong>
        </a>`
    : "";
  const right = next
    ? `        <a class="next" href="${next.slug}.html">
          <span class="dir">较新一篇 &rarr;</span>
          <strong>${escapeHtml(next.data.title)}</strong>
        </a>`
    : "";
  return `      <nav class="post-nav">
${left}
${right}
      </nav>`;
}

function detailPage(post, prev, next) {
  const { data } = post;
  const meta = [`<span>${zhDate(data.date)}</span>`];
  if (data.period) meta.push(`<span>${escapeHtml(data.period)}</span>`);
  const tags = (data.tags || []).filter(Boolean);
  const tagsHtml = tags.length ? `\n        <p class="post-tags">${tags.map(escapeHtml).join(" · ")}</p>` : "";
  return `${head(`${data.title} | Weekly`, data.summary || data.title)}
    <a class="back" href="index.html">&larr; 返回 Weekly</a>

    <article>
      <header class="post-header">
        <h1>${escapeHtml(data.title)}</h1>
        <div class="post-meta">
          ${meta.join("\n          ")}
        </div>${
          data.summary ? `\n        <p class="post-summary">${escapeHtml(data.summary)}</p>` : ""
        }${tagsHtml}
      </header>

      <div class="post-content">
${marked.parse(post.body)}
      </div>

${navHtml(prev, next)}
    </article>
${foot}`;
}

function archivePage(posts) {
  const items = posts
    .map(
      (p) => `        <li class="weekly-item">
          <div class="date">${escapeHtml(p.data.date)}</div>
          <h2><a href="${p.slug}.html">${escapeHtml(p.data.title)}</a></h2>${
            p.data.summary ? `\n          <p class="summary">${escapeHtml(p.data.summary)}</p>` : ""
          }
        </li>`
    )
    .join("\n\n");

  return `${head("Weekly | Guoqiang Jia", "每周记录研究进展、完成事项、思考与下一步安排。")}
    <a class="back" href="../index.html">&larr; 返回主页</a>

    <div class="page-head">
      <h1>Weekly</h1>
      <p>每周记录研究进展、完成事项、思考与下一步安排。</p>
    </div>

    <main>
      <ol class="weekly-list">
${items}
      </ol>
    </main>
${foot}`;
}

function main() {
  const files = fs
    .readdirSync(SRC_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();

  const posts = files.map((file) => {
    const raw = fs.readFileSync(path.join(SRC_DIR, file), "utf8");
    const { data, body } = parseFrontMatter(raw);
    const slug = file.replace(/\.md$/, "");
    if (!data.date) data.date = slug; // 兜底：用文件名当日期
    return { slug, fileName: file, data, body };
  });

  // 按日期升序，便于计算前后篇
  posts.sort((a, b) => String(a.data.date).localeCompare(String(b.data.date)));

  fs.mkdirSync(OUT_DIR, { recursive: true });

  posts.forEach((post, i) => {
    const prev = posts[i - 1] || null; // 较早
    const next = posts[i + 1] || null; // 较新
    fs.writeFileSync(path.join(OUT_DIR, `${post.slug}.html`), detailPage(post, prev, next));
  });

  // 归档页：新在前
  const newestFirst = [...posts].reverse();
  fs.writeFileSync(path.join(OUT_DIR, "index.html"), archivePage(newestFirst));

  console.log(`Built ${posts.length} weekly notes -> weekly/`);
}

main();

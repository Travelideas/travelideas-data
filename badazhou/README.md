# 八大洲酒店優惠（Blogger 文章用）

- `embed.js`：文章內「本次更新」與「全部活動＋篩選」的顯示程式。
- 資料不放這裡：由內部查價工具（hotel-explorer）發布到
  `https://hub.travelideas.workers.dev/data/badazhou-{jp|tw|gcg|sea}.json`。
- 原始碼在 `Travelideas/hotel-explorer` 的 `public/embed/badazhou.js`，改動請先改那邊再同步過來。

Blogger 文章貼法（每篇一次）：

```html
<div id="bdz-update" data-article="jp"></div>
<div id="bdz-list" data-article="jp"></div>
<script src="https://travelideas.github.io/travelideas-data/badazhou/embed.js" defer></script>
```

/*!
 * 八大洲優惠文章：讀者端顯示程式（Blogger 等頁面嵌入用）
 * 用法（文章裡放）：
 *   <div id="bdz-update" data-article="jp"></div>
 *   <div id="bdz-list" data-article="jp"></div>
 *   <script src="…/badazhou/embed.js"></script>
 * 資料：https://hub.travelideas.workers.dev/data/badazhou-{jp|tw|gcg|sea}.json（可用 data-src 改）
 */
(function () {
  'use strict';
  var DATA_BASE = 'https://hub.travelideas.workers.dev/data/badazhou-';

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(Date.parse(iso) + 8 * 3600e3);
    return (d.getUTCMonth() + 1) + '/' + d.getUTCDate();
  }

  var CSS = [
    '.bdz{font-size:16px;line-height:1.75;color:#1c1917}',
    '.bdz *{box-sizing:border-box}',
    '.bdz-update{background:#FFF8E7;border:1px solid #F0D9A8;border-radius:12px;padding:14px 16px;margin:12px 0}',
    '.bdz-update h3{margin:0 0 6px;font-size:18px}',
    '.bdz-update .bdz-r{font-weight:700;margin-top:6px}',
    '.bdz-update .bdz-tag{display:inline-block;font-size:13px;border-radius:999px;padding:1px 8px;margin-right:6px;background:#fff;border:1px solid #E7C98B}',
    '.bdz-filter{position:sticky;top:0;z-index:5;background:#FAF6EE;border:1px solid #D8C7A8;border-radius:12px;padding:12px;margin:12px 0}',
    '.bdz-filter .bdz-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0}',
    '.bdz .bdz-filter input[type=search],.bdz .bdz-filter select{font-size:15px;padding:6px 10px;border:1px solid #D8C7A8;border-radius:8px;background:#fff;color:#2D3748;width:auto;max-width:100%;margin:0}',
    '.bdz .bdz-filter label{display:inline-flex;align-items:center;gap:4px;font-size:15px;color:#2D3748;margin:0}',
    '.bdz .bdz-filter input[type=checkbox]{width:auto;margin:0}',
    '.bdz-filter input[type=search]{flex:1 1 220px}',
    '.bdz .bdz-chip{font-size:14px;line-height:1.4;padding:4px 12px;margin:0;border-radius:999px;border:1px solid #D8C7A8;background:#fff;color:#2D3748;cursor:pointer;box-shadow:none;text-transform:none;font-weight:400}',
    '.bdz .bdz-chip.on{background:#1c1917;color:#fff;border-color:#1c1917}',
    '.bdz-count{font-weight:700}',
    '.bdz-nav{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}',
    '.bdz-nav a{font-size:14px;padding:3px 10px;border-radius:999px;background:#fff;border:1px solid #D8C7A8;color:#1c1917;text-decoration:none}',
    '.bdz-region{font-size:22px;font-weight:800;margin:28px 0 8px;padding-bottom:6px;border-bottom:2px solid #D8C7A8}',
    '.bdz-group{font-size:18px;font-weight:700;margin:18px 0 6px}',
    '.bdz-hotel{background:#fff;border:1px solid #EDE3D1;border-radius:12px;padding:12px 14px;margin:10px 0}',
    '.bdz-hotel h4{margin:0 0 4px;font-size:17px}',
    '.bdz-hot{color:#C53030;font-weight:800;white-space:nowrap}',
    '.bdz-en{color:#78716c;font-size:13px}',
    '.bdz-promo{margin:8px 0 0;padding-top:8px;border-top:1px dashed #EDE3D1}',
    '.bdz-promo:first-of-type{border-top:0;padding-top:0}',
    '.bdz-t{font-weight:700}',
    '.bdz-new{color:#C53030;font-weight:800}',
    '.bdz-l{white-space:pre-line}',
    '.bdz-empty{color:#78716c;padding:20px;text-align:center}',
    '.bdz-note{color:#78716c;font-size:13px}',
  ].join('');

  function injectCss() {
    if (document.getElementById('bdz-css')) return;
    var s = document.createElement('style');
    s.id = 'bdz-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // ---------- 本次更新 ----------
  function renderUpdate(root, data) {
    injectCss();
    var u = data.update || {};
    var parts = [];
    function block(list, tag) {
      (list || []).forEach(function (r) {
        if (!r.names || !r.names.length) return;
        parts.push('<div><span class="bdz-tag">' + esc(tag) + '</span><span class="bdz-r">' + esc(r.region) + '</span>：' + r.names.map(esc).join('、') + '。</div>');
      });
    }
    block(u.added, '新增');
    block(u.changed, '活動更新');
    block(u.ended, '活動結束');
    root.innerHTML = '<div class="bdz bdz-update"><h3>🆕 本次更新（' + esc(fmtDate(data.publishedAt)) + '）</h3>' +
      (parts.length ? parts.join('') : '<div>' + (u.first ? '本篇活動清單開始自動更新，之後每次更新會在這裡列出新增、變動與結束的活動。' : '這次沒有新增或變動的活動。') + '</div>') + '</div>';
  }

  // ---------- 全部清單與篩選 ----------
  function renderList(root, data) {
    injectCss();
    var state = { q: '', cat: '', type: '', region: '', group: '', hot: false };
    var names = data.promoNames || null; // 新格式：全部活動名稱 [[名稱, 間數]]
    var cats = data.categories || [];
    var types = data.types || [];
    var groups = [];
    data.regions.forEach(function (r) { r.groups.forEach(function (g) { if (groups.indexOf(g.name) < 0) groups.push(g.name); }); });

    root.innerHTML = '<div class="bdz">' +
      '<div class="bdz-filter">' +
      '<div class="bdz-row"><input type="search" class="bdz-q" placeholder="搜尋酒店名稱、城市或活動，例如：住3付2、萬豪、曼谷">' +
      '<span>共 <span class="bdz-count"></span> 間酒店、<span class="bdz-pcount"></span> 個活動</span></div>' +
      '<div class="bdz-row bdz-cats"><button type="button" class="bdz-chip on" data-cat="">全部活動</button>' +
      (names
        ? names.map(function (n) { return '<button type="button" class="bdz-chip" data-cat="' + esc(n[0]) + '">' + esc(n[0]) + ' (' + n[1] + ')</button>'; }).join('')
        : cats.map(function (c) { return '<button type="button" class="bdz-chip" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('')) + '</div>' +
      '<div class="bdz-row">' +
      (data.regions.length > 1 ? '<select class="bdz-region-s"><option value="">全部地區</option>' + data.regions.map(function (r) { return '<option>' + esc(r.label) + '</option>'; }).join('') + '</select>' : '') +
      '<select class="bdz-group-s"><option value="">全部集團</option>' + groups.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select>' +
      '<select class="bdz-type-s"><option value="">全部預訂方式</option>' + types.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select>' +
      '<label><input type="checkbox" class="bdz-hot-c"> 只看熱銷</label></div>' +
      '<div class="bdz-nav"></div></div>' +
      '<div class="bdz-body"></div>' +
      '<p class="bdz-note">資料更新：' + esc(fmtDate(data.publishedAt)) + '。每間酒店的優惠內容各不相同，請於預訂前查看詳情，並以酒店確認為準。</p></div>';

    var $ = function (sel) { return root.querySelector(sel); };
    function promoMatch(p) {
      if (state.cat && (names ? (p.grp || p.name) !== state.cat : (p.cats || []).indexOf(state.cat) < 0)) return false;
      if (state.type && p.type !== state.type) return false;
      return true;
    }
    function hotelText(h) {
      return (h.name + ' ' + h.en + ' ' + h.city + ' ' + h.promos.map(function (p) { return p.title + ' ' + p.lines.map(function (l) { return l.text; }).join(' '); }).join(' ')).toLowerCase();
    }
    function draw() {
      var q = state.q.toLowerCase();
      var out = [], nav = [], nHotels = 0, nPromos = 0;
      data.regions.forEach(function (r, ri) {
        if (state.region && r.label !== state.region) return;
        var rHtml = [];
        r.groups.forEach(function (g) {
          if (state.group && g.name !== state.group) return;
          var gHtml = [];
          g.hotels.forEach(function (h) {
            if (state.hot && !h.hot) return;
            if (q && hotelText(h).indexOf(q) < 0 && g.name.toLowerCase().indexOf(q) < 0) return;
            var ps = h.promos.filter(promoMatch);
            var filtering = state.cat || state.type;
            if (filtering && !ps.length) return;
            nHotels++; nPromos += ps.length;
            gHtml.push(hotelHtml(h, ps));
          });
          if (gHtml.length) rHtml.push('<div class="bdz-group">🏨 ' + esc(g.name) + '（' + gHtml.length + '）</div>' + gHtml.join(''));
        });
        if (rHtml.length) {
          var id = 'bdz-' + data.article + '-r' + ri;
          nav.push('<a href="#' + id + '">📍 ' + esc(r.label) + '</a>');
          out.push('<div class="bdz-region" id="' + id + '">📍 ' + esc(r.label) + '</div>' + rHtml.join(''));
        }
      });
      $('.bdz-count').textContent = nHotels;
      $('.bdz-pcount').textContent = nPromos;
      $('.bdz-nav').innerHTML = nav.length > 1 ? nav.join('') : '';
      $('.bdz-body').innerHTML = out.length ? out.join('') : '<div class="bdz-empty">沒有符合條件的酒店，請換個條件試試。</div>';
    }
    function hotelHtml(h, ps) {
      var hot = h.hot ? ' <span class="bdz-hot">🔥 熱銷' + (h.hot <= 3 ? ' NO.' + h.hot : '') + '</span>' : '';
      var html = '<div class="bdz-hotel"><h4>🔶 ' + esc(h.name) + hot + '</h4>' +
        (h.en || h.city ? '<div class="bdz-en">' + esc([h.en, h.city].filter(Boolean).join('｜')) + '</div>' : '');
      ps.forEach(function (p) {
        html += '<div class="bdz-promo"><div class="bdz-t">' + (p.isNew ? '<span class="bdz-new">🆕 NEW</span>' : '🎁') + ' 專案名稱：' + esc(p.title) + '</div>' +
          p.lines.map(function (l) { return '<div class="bdz-l">' + esc(l.icon ? l.icon + ' ' : '') + esc(l.text) + '</div>'; }).join('') + '</div>';
      });
      if (h.benefit && !(state.cat || state.type)) {
        var b = h.benefit;
        html += '<div class="bdz-promo"><div class="bdz-t">🎁 專案名稱：八大洲專享價</div>';
        if (b.items) {
          // 照八大洲標的禮遇逐項列出；標準以外的（例：100 美金）用粗體標成亮點
          html += '<div>⭐ 活動優惠：' + (b.minNights > 1 ? b.minNights + '晚起預訂，' : '') + '預訂【專享價】可享以下禮遇</div>' +
            b.items.map(function (x) { return '<div class="bdz-l">' + (x.std ? '✅ ' + esc(x.t) : '🌟 <b>' + esc(x.t) + '</b>') + '</div>'; }).join('');
        } else {
          html += '<div>⭐ 活動優惠：' + (b.minNights > 1 ? b.minNights + '晚起預訂' : '') + '【專享價】享受原有' + (b.extras.length ? '以及以下禮遇' : '禮遇') + '</div>' +
            b.extras.map(function (x) { return '<div class="bdz-l">✅ ' + esc(x) + '</div>'; }).join('');
        }
        html += '</div>';
      }
      return html + '</div>';
    }
    $('.bdz-q').addEventListener('input', function (e) { state.q = e.target.value.trim(); draw(); });
    root.querySelectorAll('.bdz-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        state.cat = b.getAttribute('data-cat');
        root.querySelectorAll('.bdz-chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        draw();
      });
    });
    if ($('.bdz-region-s')) $('.bdz-region-s').addEventListener('change', function (e) { state.region = e.target.value; draw(); });
    $('.bdz-group-s').addEventListener('change', function (e) { state.group = e.target.value; draw(); });
    $('.bdz-type-s').addEventListener('change', function (e) { state.type = e.target.value; draw(); });
    $('.bdz-hot-c').addEventListener('change', function (e) { state.hot = e.target.checked; draw(); });
    draw();
  }

  // ---------- 自動載入 ----------
  var cache = {};
  function load(article, src) {
    var url = src || DATA_BASE + article + '.json';
    if (!cache[url]) {
      cache[url] = fetch(url, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }
    return cache[url];
  }
  function boot() {
    [['bdz-update', renderUpdate], ['bdz-list', renderList]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (!el || el.getAttribute('data-bdz-done')) return;
      var a = el.getAttribute('data-article');
      if (!/^(jp|tw|gcg|sea)$/.test(a || '')) return;
      el.setAttribute('data-bdz-done', '1');
      el.innerHTML = '<div class="bdz-note">優惠資料載入中…</div>';
      load(a, el.getAttribute('data-src')).then(function (data) { pair[1](el, data); }).catch(function () {
        el.innerHTML = '<div class="bdz-note">優惠資料暫時載入失敗，請稍後重新整理。</div>';
      });
    });
  }
  window.BadazhouEmbed = { renderUpdate: renderUpdate, renderList: renderList, boot: boot };
  if (!window.BDZ_NO_AUTOBOOT) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();

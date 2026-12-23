/*!
 * 八大洲優惠文章：讀者端顯示程式（Blogger 等頁面嵌入用）
 * 用法（文章裡放）：
 *   <div id="bdz-update" data-article="jp"></div>
 *   <div id="bdz-list" data-article="jp"></div>
 *   <script src="…/badazhou/embed.js"></script>
 * 資料：https://hub.travelideas.workers.dev/data/badazhou-{tw|jp|kr|sea|gcg|hkmo}.json（可用 data-src 改）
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
    '.bdz-filter{background:#FAF6EE;border:1px solid #D8C7A8;border-radius:12px;padding:12px;margin:12px 0}',
    '.bdz-filter .bdz-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0}',
    '.bdz .bdz-filter input[type=search],.bdz .bdz-filter select{font-size:15px;padding:6px 10px;border:1px solid #D8C7A8;border-radius:8px;background:#fff;color:#2D3748;width:auto;max-width:100%;margin:0}',
    '.bdz .bdz-filter label{display:inline-flex;align-items:center;gap:4px;font-size:15px;color:#2D3748;margin:0}',
    '.bdz .bdz-filter input[type=checkbox]{width:auto;margin:0}',
    '.bdz-filter input[type=search]{flex:1 1 220px}',
    '.bdz .bdz-chip{font-size:14px;line-height:1.4;padding:4px 12px;margin:0;border-radius:999px;border:1px solid #D8C7A8;background:#fff;color:#2D3748;cursor:pointer;box-shadow:none;text-transform:none;font-weight:400}',
    '.bdz .bdz-chip.on{background:#1c1917;color:#fff;border-color:#1c1917}',
    '.bdz-count{font-weight:700}',
    '.bdz-tabs{background:#1c1917;border-radius:12px;padding:12px;margin:12px 0}',
    '.bdz-tabs-title{color:#F5E6C8;font-weight:800;font-size:17px;margin:0 0 8px;text-align:center}',
    '.bdz-tabs-list{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}',
    '.bdz .bdz-tab{font-size:16px;line-height:1.4;padding:7px 16px;margin:0;border-radius:999px;border:1px solid #D8C7A8;background:#fff;color:#1c1917;cursor:pointer;box-shadow:none;text-transform:none;font-weight:700}',
    '.bdz .bdz-tab.on{background:#C9A15B;border-color:#C9A15B;color:#1c1917}',
    '.bdz-tab-hint{color:#F5E6C8;font-size:13px;text-align:center;margin-top:6px}',
    '.bdz-nav{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}',
    '.bdz-nav a{font-size:14px;padding:3px 10px;border-radius:999px;background:#fff;border:1px solid #D8C7A8;color:#1c1917;text-decoration:none}',
    '.bdz-region{font-size:22px;font-weight:800;margin:28px 0 8px;padding-bottom:6px;border-bottom:2px solid #D8C7A8}',
    '.bdz-group{font-size:18px;font-weight:700;margin:18px 0 6px}',
    '.bdz-hotel-card{margin:0 0 28px}',
    '.bdz-jump-list{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}',
    '.bdz .bdz-jump-btn:hover{background-color:#2D2926!important}',
    '@media (max-width:600px){.bdz .bdz-jump-btn{font-size:15px!important;padding:7px 14px!important}.bdz-jump-list{gap:8px}}',
    '.bdz-group-section{scroll-margin-top:12px}',
    '.bdz-hot-badge{white-space:nowrap}',
    '.bdz-en{color:#78716c;font-size:13px;text-align:center;margin:-6px 0 4px}',
    '.bdz-promo-title{font-weight:700;margin-bottom:4px}',
    '.bdz-promo-line{white-space:pre-line}',
    '.bdz-empty{color:#78716c;padding:20px;text-align:center}',
    '.bdz-note{color:#78716c;font-size:13px}',
    '.bdz-cta{text-align:center;margin:18px 0 26px}',
    '.bdz .bdz-cta-btn{display:inline-block;width:100%;max-width:520px;background:linear-gradient(90deg,#C59B27,#E8C766);color:#1A1A1A!important;font-weight:800;font-size:18px;padding:14px 18px;border-radius:999px;text-decoration:none!important;box-shadow:0 3px 10px rgba(0,0,0,.18)}',
    '.bdz .bdz-cta-btn span{font-weight:600;font-size:14px}',
    '.bdz .bdz-cta-btn img{width:34px;height:34px;border-radius:50%;vertical-align:middle;margin:-4px 8px 0 0;background:#fff;box-shadow:0 0 0 2px #fff;display:inline-block}',
    '.bdz-more-links{background:#F8F6F1;border:1px solid #E7E2D8;border-radius:14px;padding:14px 16px;margin:18px 0}',
    '.bdz-more-links-title{font-weight:800;font-size:17px;margin-bottom:6px}',
    '.bdz .bdz-more-links a{display:block;padding:6px 0;color:#1A1A1A;font-weight:600;text-decoration:underline}',
    '.bdz-end-pad{height:70px}',
    '#bdz-float{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;pointer-events:none;opacity:0;transform:translateY(20px);transition:opacity .25s,transform .25s}',
    '#bdz-float.show{opacity:1;transform:none}',
    '#bdz-float.show a{pointer-events:auto}',
    '#bdz-float .bdz-fab{position:absolute;right:16px;bottom:72px;width:60px;height:60px;border-radius:50%;background:#fff;border:2px solid #F07A2A;text-decoration:none!important;display:block;box-shadow:0 4px 14px rgba(0,0,0,.3);animation:bdzPulse 2.4s ease-in-out infinite}',
    '#bdz-float .bdz-fab img{width:56px;height:56px;border-radius:50%;display:block;margin:0}',
    '#bdz-float .bdz-fab span{position:absolute;left:50%;bottom:-10px;transform:translateX(-50%);background:#F07A2A;color:#fff!important;font-size:11px;font-weight:700;line-height:1;padding:3px 6px;border-radius:999px;white-space:nowrap}',
    '@keyframes bdzPulse{0%,100%{box-shadow:0 4px 14px rgba(0,0,0,.3),0 0 0 0 rgba(240,122,42,.5)}50%{box-shadow:0 4px 14px rgba(0,0,0,.3),0 0 0 10px rgba(240,122,42,0)}}',
    '@media (prefers-reduced-motion:reduce){#bdz-float .bdz-fab{animation:none}}',
    '#bdz-float .bdz-dock{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:6px;background:rgba(26,26,26,.92);padding:6px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.25);max-width:calc(100% - 20px)}',
    '#bdz-float .bdz-dock a{font-family:inherit;font-size:14px;font-weight:700;color:#FDE68A!important;text-decoration:none!important;padding:7px 14px;border-radius:999px;white-space:nowrap}',
    '#bdz-float .bdz-dock a.on{background:#C59B27;color:#1A1A1A!important}',
    '@media (max-width:420px){#bdz-float .bdz-dock a{font-size:13px;padding:6px 10px}#bdz-float .bdz-fab{right:10px}}',
  ].join('');

  function injectCss() {
    if (document.getElementById('bdz-css')) return;
    var s = document.createElement('style');
    s.id = 'bdz-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // ---------- 排版樣式（行內樣式加 !important，避免被 Blogger 版型蓋掉）----------
  var ST = {
    group: 'background: linear-gradient(90deg, #1A1A1A 0%, #2D2926 100%); color: #FDE68A !important; border-left: 6px solid #C59B27 !important; padding: 14px 20px; border-radius: 0 12px 12px 0; font-size: 22px; font-weight: 700; margin: 36px 0 20px 0;',
    hotel: 'background-color:#1A1A1A!important; color:#FFFFFF!important; padding:12px 18px; border-radius:10px; font-size:19px; font-weight:700; margin:0 0 12px 0; text-align:center; border-bottom:2px solid #C59B27;',
    hot: 'background-color:#DC2626!important; color:#FFFFFF!important; padding:3px 10px; border-radius:999px; font-size:14px; font-weight:700; margin-left:6px; vertical-align:middle;',
    block: 'background-color:#F8FAFC; border-left:4px solid #1A1A1A!important; padding:14px 18px; border-radius:0 10px 10px 0; margin-top:12px;',
    exBlock: 'background-color:#FAF6EC; border-left:4px solid #C59B27!important; padding:14px 18px; border-radius:0 10px 10px 0; margin-top:12px;',
    isNew: 'background-color:#DC2626!important; color:#FFFFFF!important; padding:2px 8px; border-radius:6px; font-size:14px; font-weight:700; margin-right:4px; display:inline-block;',
    green: 'background-color:#15803D!important; color:#FFFFFF!important; padding:2px 8px; border-radius:6px; font-size:14px; font-weight:700;',
    amber: 'background-color:#D97706!important; color:#FFFFFF!important; padding:2px 8px; border-radius:6px; font-size:14px; font-weight:700;',
    gold: 'background-color:#B45F06!important; color:#FFFFFF!important; padding:3px 10px; border-radius:6px; font-weight:700; display:inline-block;',
    hlName: 'color:#C73F1D; font-weight:800;',
    jumpBox: 'background-color:#F8F6F1; border:1px solid #E7E2D8; border-radius:18px; padding:18px 16px 20px; margin:12px 0;',
    jumpTitle: 'text-align:center; font-size:20px; font-weight:700; color:#1A1A1A; margin:0 0 14px; letter-spacing:1px;',
    jumpBtn: 'background-color:#1A1A1A!important; color:#FDE68A!important; border:1px solid #C59B27!important; border-radius:999px; padding:9px 20px; font-size:17px; font-weight:700; cursor:pointer; line-height:1.4; margin:0; box-shadow:none; text-transform:none;',
    hlBody: 'color:#C73F1D; font-weight:700;',
  };
  // 專案名稱拆成：名稱、預訂方式、截止日（新資料有欄位；舊資料從標題拆）
  function splitTitle(p) {
    if (p.name != null) {
      var e = /｜(.+?) 前$/.exec(p.title || '');
      return { name: p.name, type: p.type || '', end: p.end || (e ? e[1] : '') };
    }
    var m = /^(.*?)(?:（([^（）]*)）)?(?:｜(.+?) 前)?$/.exec(p.title || '') || [];
    return { name: m[1] || p.title || '', type: m[2] || '', end: m[3] || '' };
  }
  function typeBadge(t) {
    if (/^(折後價|折后价|訂立享|订立享)$/.test(t)) return '<span class="bdz-badge bdz-tag-green" style="' + ST.green + '">' + esc(t) + '</span>';
    if (/^(訂後改|订后改|確認後享|确认后享)$/.test(t)) return '<span class="bdz-badge bdz-tag-amber" style="' + ST.amber + '">' + esc(t) + '</span>';
    return '（' + esc(t) + '）';
  }
  // 高亮只加顏色，不改字
  var RE_BODY = /((?:US\$|HK\$|NT\$|S\$|RM|\$|¥|￥)\s?\d[\d,]*(?:\.\d+)?|\d[\d,]*(?:\.\d+)?(?:\s*-\s*\d[\d,]*(?:\.\d+)?)?\s*(?:美金|美元|日元|日圓|日幣|円|港幣|港元|人民幣|新台幣|台幣|泰銖|新幣|新加坡幣|新加坡元|韓元|韓幣|澳門幣|令吉|印尼盾|越南盾|披索|比索|USD|HKD|JPY|RMB|CNY|SGD|THB|MYR|KRW|MOP|TWD)|雙倍|三倍)/g;
  function hl(s, re, style) { return esc(s).replace(re, '<span style="' + style + '">$1</span>'); }
  // 專案名稱整串紅色粗體（Eric 2026-12-04）；後面的預訂方式標籤與日期不變
  function hlName(s) { return '<span style="' + ST.hlName + '">' + esc(s) + '</span>'; }
  function hlBody(s) { return hl(s, RE_BODY, ST.hlBody); }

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
  // 城市分區：日本看都道府縣（東京、京都、大阪…）；其他看城市（第一層是省／府／州等行政區就取第二層）
  function areaOf(article, city) {
    var t = String(city || '').trim().split(/\s+/).filter(Boolean);
    if (!t.length) return '';
    if (article === 'jp') return t[0].replace(/(都|府|縣|県)$/, '');
    var a = t[1] && /(省|府|州|自治區|自治道|特區|道)$/.test(t[0]) ? t[1] : t[0];
    return a.replace(/(市|地區|地区)$/, '');
  }
  // 城市排序（Eric 2026-12-04）：先首都、一級城市、大型旅遊城市，其餘再依酒店間數；「其他城市」最後
  var CITY_ORDER = {
    '日本': ['東京', '大阪', '京都', '北海道', '沖繩', '福岡', '神奈川', '愛知', '奈良', '兵庫', '廣島', '石川', '長崎', '靜岡', '長野', '宮城'],
    '中國': ['上海', '北京', '廣州', '深圳', '成都', '杭州', '重慶', '西安', '三亞', '廈門', '南京', '蘇州', '天津', '武漢', '長沙', '昆明', '麗江', '青島', '大連', '珠海'],
    '中國大陸': ['上海', '北京', '廣州', '深圳', '成都', '杭州', '重慶', '西安', '三亞', '廈門', '南京', '蘇州', '天津', '武漢', '長沙', '昆明', '麗江', '青島', '大連', '珠海'], // 改名前已發布的資料用這個名稱
    '泰國': ['曼谷', '普吉島', '清邁', '芭堤雅', '蘇梅島', '甲米', '華欣', '清萊'],
    '越南': ['河內', '胡志明', '峴港', '會安', '芽莊', '富國島', '下龍'],
    '印尼': ['雅加達', '巴厘島', '峇里島', '日惹', '龍目島'],
    '馬來西亞': ['吉隆坡', '檳榔嶼', '檳城', '蘭卡威', '哥打京那巴魯', '沙巴', '馬六甲', '新山'],
    '菲律賓': ['馬尼拉', '宿務', '長灘島', '巴拉望'],
    '柬埔寨': ['金邊', '暹粒'],
    '寮國': ['永珍', '琅勃拉邦'],
    '韓國': ['首爾', '釜山', '濟州島', '濟州'],
    '台灣': ['臺北', '台北', '新北', '臺中', '台中', '高雄', '臺南', '台南', '花蓮', '宜蘭'],
    '新加坡': ['新加坡', '聖淘沙'],
  };
  // 行動呼籲與各篇互連（Eric 2026-12-04）
  var BDZ_APP = 'https://travelideas.us/badazhou2026';
  var BDZ_LOGO = 'https://travelideas.github.io/travelideas-data/badazhou/logo.png'; // 八大洲小程序圖示（Eric 2026-12-04 提供）
  var ARTICLES = [
    // 順序：台灣、日本、韓國、東南亞、中國、港澳；一律用文章完整網址，不用短網址，讓 Google 看得出文章互連（Eric 2026-12-04）
    ['tw', '台灣', '台灣酒店優惠', 'https://www.travelideas.tw/2024/10/badazhou-tw.html'],
    ['jp', '日本', '日本酒店優惠', 'https://www.travelideas.tw/2023/12/badazhou-jp-kr.html'],
    ['kr', '韓國', '韓國酒店優惠', 'https://www.travelideas.tw/2026/12/badazhou-kr.html'],
    ['sea', '東南亞', '東南亞酒店優惠', 'https://www.travelideas.tw/2023/12/badazhou-sea.html'],
    ['gcg', '中國', '中國酒店優惠', 'https://www.travelideas.tw/2023/11/badazhou.html'],
    ['hkmo', '港澳', '港澳酒店優惠', 'https://www.travelideas.tw/2026/12/badazhou-hk-mo.html'],
  ];
  var CTA_EVERY = 20; // 每 20 間酒店插一個「前往八大洲小程序」
  function ctaHtml() {
    return '<div class="bdz-cta"><a class="bdz-cta-btn" href="' + BDZ_APP + '" target="_blank" rel="noopener"><img src="' + BDZ_LOGO + '" alt="" width="34" height="34">前往八大洲小程序<span>（跳轉微信小程序）</span></a></div>';
  }
  function linksHtml(article) {
    return '<nav class="bdz-more-links" aria-label="其他地區酒店優惠"><div class="bdz-more-links-title">🎡 其他地區酒店優惠</div>' +
      ARTICLES.filter(function (a) { return a[0] !== article; }).map(function (a) { return '<a href="' + a[3] + '">【' + esc(a[2]) + '】訂房神器八大洲優惠活動整理</a>'; }).join('') + '</nav>';
  }
  // 浮動按鈕：右下角「八」圓圈＋最下面各篇切換；只在優惠清單出現在畫面上時顯示
  function floatingUi(root, article) {
    if (document.getElementById('bdz-float')) return;
    var f = document.createElement('div');
    f.id = 'bdz-float';
    f.innerHTML = '<a class="bdz-fab" href="' + BDZ_APP + '" target="_blank" rel="noopener" aria-label="前往八大洲小程序"><img src="' + BDZ_LOGO + '" alt="八大洲" width="56" height="56"><span>八大洲</span></a>' +
      '<nav class="bdz-dock" aria-label="切換地區">' + ARTICLES.map(function (a) {
        return '<a href="' + a[3] + '"' + (a[0] === article ? ' class="on" aria-current="page"' : '') + '>' + esc(a[1]) + '</a>';
      }).join('') + '</nav>';
    document.body.appendChild(f);
    if (!window.IntersectionObserver) { f.classList.add('show'); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { f.classList.toggle('show', e.isIntersecting); }); }).observe(root);
  }
  var PAGE = 20; // 一次先畫 20 間，往下滑再接著畫，打開比較快

  function renderList(root, data) {
    injectCss();
    var blank = function () { return { q: '', cat: '', type: '', region: '', area: '', group: '', hot: false }; };
    var state = blank();
    var limit = PAGE;
    var names = data.promoNames || null; // 新格式：全部活動名稱 [[名稱, 間數]]
    var cats = data.categories || [];
    var types = data.types || [];
    var groups = [];
    data.regions.forEach(function (r) { r.groups.forEach(function (g) { (data.layout === 'rank' ? g.hotels.map(function (h) { return h.group; }) : [g.name]).forEach(function (n) { if (n && groups.indexOf(n) < 0) groups.push(n); }); }); });
    var rankMode = data.layout === 'rank'; // 文章產生機「依名次」：不分集團、不分城市，照名次排（Eric 2026-12-04）
    var multi = data.regions.length > 1;
    var total = data.regions.reduce(function (n, r) { return n + r.groups.reduce(function (m, g) { return m + g.hotels.length; }, 0); }, 0);
    var OTHER_AREA = '其他城市';
    // 分層（Eric 2026-12-04）：多國家文章先分國家；一個國家（或單一國家文章）超過 50 間，再分城市。
    // 城市只有 1 間的併入「其他城市」，最多 20 個；50 間以下不再切
    var CITY_MIN = 51;
    var hn = function (r) { return r.groups.reduce(function (m, g) { return m + g.hotels.length; }, 0); };
    var tabs = multi ? data.regions.map(function (r) { return [r.label, hn(r)]; }) : [];
    var areas = {}; // 國家 → { tabs, key(h) }
    data.regions.forEach(function (r) {
      var n = hn(r);
      if (n < CITY_MIN || rankMode) return;
      var ac = {};
      r.groups.forEach(function (g) { g.hotels.forEach(function (h) { var a = areaOf(data.article, h.city); ac[a] = (ac[a] || 0) + 1; }); });
      var pri = CITY_ORDER[r.label] || [];
      var rank = function (a) { var i = pri.indexOf(a); return i < 0 ? 999 : i; };
      var list = Object.keys(ac).filter(function (a) { return a && ac[a] >= 2; })
        .sort(function (x, y) { return rank(x) - rank(y) || ac[y] - ac[x]; }).slice(0, 20); // 首都／一級城市／旅遊城市在前，其餘依間數
      var keep = {}; list.forEach(function (a) { keep[a] = 1; });
      var at = list.map(function (a) { return [a, ac[a]]; });
      var rest = n - at.reduce(function (m, t) { return m + t[1]; }, 0);
      if (rest) at.push([OTHER_AREA, rest]);
      if (at.length > 1) areas[r.label] = { tabs: at, key: function (h) { var a = areaOf(data.article, h.city); return keep[a] ? a : OTHER_AREA; } };
    });
    var curRegion = function () { return multi ? state.region : data.regions[0].label; };
    // 預設「全部」，但依分頁順序排（港澳先香港、東南亞先泰國曼谷、日本先東京、中國先上海），一次 20 間往下滑接著顯示（Eric 2026-12-04）
    function pickRegion(label) { state.region = multi ? label : ''; state.area = ''; }
    function bar(title, list, all, kind) {
      return '<div class="bdz-tabs-title">' + title + '</div><div class="bdz-tabs-list">' +
        list.map(function (t) { return '<button type="button" class="bdz-tab" data-kind="' + kind + '" data-tab="' + esc(t[0]) + '">' + esc(t[0]) + ' (' + t[1] + ')</button>'; }).join('') +
        '<button type="button" class="bdz-tab" data-kind="' + kind + '" data-tab="">全部 (' + all + ')</button></div>';
    }
    function tabsHtml() {
      var ar = state.region || !multi ? areas[curRegion()] : null;
      if (!multi && !ar) return '';
      var h = '<div class="bdz-tabs">';
      if (multi) h += bar('🌏 選擇國家／地區（共 ' + total + ' 間酒店）', tabs, total, 'region');
      if (ar) h += '<div style="height:10px"></div>' + bar('🏙️ ' + (multi ? esc(curRegion()) + '・' : '') + '選擇城市（共 ' + hn(data.regions.filter(function (r) { return r.label === curRegion(); })[0]) + ' 間）', ar.tabs, hn(data.regions.filter(function (r) { return r.label === curRegion(); })[0]), 'area');
      return h + '<div class="bdz-tab-hint">點選只看那裡；搜尋時會找全部</div></div>';
    }
    // 依酒店集團快速跳轉：短名（萬豪、洲際…）＋間數，多到少，「其他」放最後；跟著目前的國家／城市
    var shortName = function (g) { return g.replace(/\s*酒店集團$/, '') || g; };
    function jumpBox(label, gs) {
      gs = gs.slice().sort(function (x, y) { return (x[0] === '其他酒店集團') - (y[0] === '其他酒店集團') || y[1] - x[1]; });
      if (gs.length < 2) return '';
      return '<div class="bdz-jump" style="' + ST.jumpBox + '"><div class="bdz-jump-title" style="' + ST.jumpTitle + '">🧭 ' + (label ? esc(label) + '・' : '') + '依酒店集團快速跳轉</div><div class="bdz-jump-list">' +
        gs.map(function (g) { return '<button type="button" class="bdz-jump-btn" data-jump="' + esc(g[0]) + '" data-jump-r="' + esc(g[2]) + '" style="' + ST.jumpBtn + '">' + esc(shortName(g[0])) + ' (' + g[1] + ')</button>'; }).join('') + '</div></div>';
    }

    root.innerHTML = '<div class="bdz"><div class="bdz-tabbox"></div>' +
      '<div class="bdz-jumptop"></div>' +
      '<div class="bdz-filter">' +
      '<div class="bdz-row"><input type="search" class="bdz-q" placeholder="搜尋酒店名稱、城市或活動，例如：住3付2、萬豪、' + ({ tw: '台北', jp: '京都', kr: '首爾', gcg: '上海', hkmo: '香港' }[data.article] || (/^c-/.test(data.article) ? '城市名' : '曼谷')) + '">' +
      '<span>共 <span class="bdz-count"></span> 間酒店、<span class="bdz-pcount"></span> 個活動</span></div>' +
      '<div class="bdz-row bdz-cats"><button type="button" class="bdz-chip on" data-cat="">全部活動</button>' +
      (names
        ? names.map(function (n) { return '<button type="button" class="bdz-chip" data-cat="' + esc(n[0]) + '">' + esc(n[0]) + ' (' + esc(n[1]) + ')</button>'; }).join('')
        : cats.map(function (c) { return '<button type="button" class="bdz-chip" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('')) + '</div>' +
      '<div class="bdz-row">' +
      '<select class="bdz-group-s"><option value="">全部集團</option>' + groups.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select>' +
      '<select class="bdz-type-s"><option value="">全部預訂方式</option>' + types.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select>' +
      '<label><input type="checkbox" class="bdz-hot-c"> 只看熱門</label></div>' +
      '<div class="bdz-nav"></div></div>' +
      '<div class="bdz-body"></div><div class="bdz-more"></div>' + ctaHtml() + linksHtml(data.article) +
      '<p class="bdz-note">資料更新：' + esc(fmtDate(data.publishedAt)) + '。每間酒店的優惠內容各不相同，請於預訂前查看詳情，並以酒店確認為準。</p><div class="bdz-end-pad"></div></div>';
    floatingUi(root, data.article);

    var $ = function (sel) { return root.querySelector(sel); };
    function promoMatch(p) {
      if (state.cat && (names ? (p.grp || p.name) !== state.cat : (p.cats || []).indexOf(state.cat) < 0)) return false;
      if (state.type && p.type !== state.type) return false;
      return true;
    }
    function hotelText(h) {
      return (h.name + ' ' + h.en + ' ' + h.city + ' ' + h.promos.map(function (p) { return p.title + ' ' + p.lines.map(function (l) { return l.text; }).join(' '); }).join(' ')).toLowerCase().replace(/臺/g, '台'); // 搜「台北」也找得到「臺北」
    }
    function draw() {
      var q = state.q.toLowerCase().replace(/臺/g, '台');
      var out = [], nHotels = 0, nPromos = 0, chipN = {}, shown = 0, jumpTop = [];
      data.regions.forEach(function (r, ri) {
        if (state.region && !q && r.label !== state.region) return; // 搜尋時找全部
        var ar = areas[r.label];
        // 這個國家要分城市 → 依城市順序一段一段排；選了城市就只排那一段
        var alist = !ar ? [null] : (state.area && !q && (!multi || state.region === r.label) ? [state.area] : ar.tabs.map(function (t) { return t[0]; }));
        var rOut = [];
        alist.forEach(function (area, ai) {
          var key = r.label + (area ? '・' + area : '');
          var sHtml = [], sJump = [];
          r.groups.forEach(function (g) {
            if (state.group && !rankMode && g.name !== state.group) return;
            var gHtml = [], gN = 0;
            g.hotels.forEach(function (h) {
              if (area && ar.key(h) !== area) return;
              if (state.group && rankMode && h.group !== state.group) return;
              if (state.hot && !h.hot) return;
              if (q && hotelText(h).indexOf(q) < 0 && g.name.toLowerCase().indexOf(q) < 0) return;
              // 活動按鈕的間數跟著目前的國家／城市／搜尋走（不看已選的活動）
              var seenCat = {};
              h.promos.forEach(function (p) { if (state.type && p.type !== state.type) return; var k = names ? (p.grp || p.name) : null; if (k && !seenCat[k]) { seenCat[k] = 1; chipN[k] = (chipN[k] || 0) + 1; } });
              var ps = h.promos.filter(promoMatch);
              if ((state.cat || state.type) && !ps.length) return;
              nHotels++; nPromos += ps.length; gN++;
              if (shown < limit) { gHtml.push(hotelHtml(h, ps)); shown++; if (shown % CTA_EVERY === 0 && shown < limit) gHtml.push(ctaHtml()); }
            });
            if (gN) sJump.push([g.name, gN, key]);
            if (gHtml.length) sHtml.push('<div class="bdz-group-section" data-bdz-group="' + esc(g.name) + '" data-bdz-region="' + esc(key) + '">' + (g.name ? '<h2 class="bdz-group-title" style="' + ST.group + '">🏨 ' + esc(g.name) + '</h2>' : '') + gHtml.join('') + '</div>');
          });
          if (!multi && !ar && !rankMode) jumpTop = sJump;
          if (!sHtml.length) return;
          var title = area ? (multi ? r.label + '・' + area : area) : r.label;
          var showHead = multi || area;
          rOut.push((showHead ? '<div class="bdz-region" id="bdz-' + esc(data.article) + '-r' + ri + '-a' + ai + '">📍 ' + esc(title) + '</div>' : '') +
            (multi || area ? jumpBox(title, sJump) : '') + sHtml.join(''));
        });
        out.push(rOut.join(''));
      });
      $('.bdz-tabbox').innerHTML = tabsHtml();
      root.querySelectorAll('.bdz-tab').forEach(function (x) { x.classList.toggle('on', !q && x.getAttribute('data-tab') === (x.getAttribute('data-kind') === 'region' ? state.region : state.area)); });
      if (names) root.querySelectorAll('.bdz-chip[data-cat]').forEach(function (x) {
        var k = x.getAttribute('data-cat'); if (!k) return;
        x.textContent = k + ' (' + (chipN[k] || 0) + ')';
        x.style.display = chipN[k] || state.cat === k ? '' : 'none';
      });
      $('.bdz-jumptop').innerHTML = jumpTop.length ? jumpBox('', jumpTop) : '';
      $('.bdz-count').textContent = nHotels;
      $('.bdz-pcount').textContent = nPromos;
      $('.bdz-body').innerHTML = out.join('') ? out.join('') : '<div class="bdz-empty">沒有符合條件的酒店，請換個條件試試。</div>';
      var left = nHotels - shown;
      $('.bdz-more').innerHTML = left > 0 ? '<button type="button" class="bdz-chip bdz-more-btn" style="display:block;margin:8px auto 24px;padding:8px 20px">再顯示 ' + Math.min(PAGE, left) + ' 間（還有 ' + left + ' 間）</button>' : '';
      if (left > 0 && observer) observer.observe($('.bdz-more-btn'));
    }
    // 往下滑到底自動接著畫；不支援的瀏覽器就按「再顯示」
    var observer = window.IntersectionObserver ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { observer.unobserve(e.target); more(); } });
    }, { rootMargin: '600px 0px' }) : null;
    function more() { var y = window.scrollY; limit += PAGE; draw(); window.scrollTo(0, y); }
    function reset() { limit = PAGE; draw(); }
    // 排版規格（Eric 2026-12-03）：集團大標題、酒店卡片、一般方案黑邊框、專享價金邊框、標籤顏色、折扣與金額高亮
    function hotelHtml(h, ps) {
      var hotNum = Number(h.hot);
      var hot = h.hot ? '<span class="bdz-hot-badge" style="' + ST.hot + '">🔥 熱門' + (Number.isFinite(hotNum) && hotNum > 0 && hotNum <= 3 && !h.rank ? ' NO.' + esc(hotNum) : '') + '</span>' : '';
      var html = '<div class="bdz-hotel-card"><h3 class="bdz-hotel-title" style="' + ST.hotel + '">' + (h.rank ? '<span style="' + ST.gold + 'margin-right:6px">No.' + esc(h.rank) + '</span>' : '🔶 ') + esc(h.name) + (hot ? ' ' + hot : '') + (h.rank ? '' : ' 🔶') + '</h3>' +
        (h.en || h.city ? '<div class="bdz-en">' + esc([h.en, h.city].filter(Boolean).join('｜')) + '</div>' : '');
      ps.forEach(function (p) {
        var t = splitTitle(p);
        html += '<div class="bdz-promo-block" style="' + ST.block + '"><div class="bdz-promo-title">' +
          (p.isNew ? '<span class="bdz-badge bdz-badge-new" style="' + ST.isNew + '">🆕 NEW</span>' : '') +
          '🎁專案名稱：' + hlName(t.name) + (t.type ? ' ' + typeBadge(t.type) : '') + (t.end ? '｜' + esc(t.end) + ' 前' : '') + '</div>' +
          p.lines.map(function (l) { return '<div class="bdz-promo-line">' + esc(l.icon && l.icon !== '•' ? l.icon : '') + hlBody(l.text) + '</div>'; }).join('') + '</div>';
      });
      if (h.benefit && !(state.cat || state.type)) {
        var b = h.benefit;
        var minN = Number(b.minNights);
        var items = b.items || b.extras.map(function (t) { return { t: t }; });
        html += '<div class="bdz-promo-block bdz-exclusive-block" style="' + ST.exBlock + '"><div class="bdz-promo-title">🎁專案名稱：<span class="bdz-badge bdz-badge-gold" style="' + ST.gold + '">八大洲專享價</span></div>' +
          '<div class="bdz-promo-line">⭐活動優惠：' + (Number.isFinite(minN) && minN > 1 ? esc(minN) + '晚起預訂，' : '') + (b.items ? '預訂【專享價】可享以下禮遇' : '【專享價】享受原有' + (items.length ? '以及以下禮遇' : '禮遇')) + '</div>' +
          items.map(function (x) { return '<div class="bdz-promo-line">' + (x.note ? '📌' : '✅') + hlBody(x.t) + '</div>'; }).join('') + '</div>';
      }
      return html + '</div>';
    }
    // 按鈕會跟著清單重畫，所以掛在外層
    root.addEventListener('click', function (ev) {
      var mb = ev.target.closest && ev.target.closest('.bdz-more-btn');
      if (mb) { more(); return; }
      var b = ev.target.closest && ev.target.closest('.bdz-jump-btn');
      if (!b) return;
      var g = b.getAttribute('data-jump'), rl = b.getAttribute('data-jump-r');
      var find = function () { return [].filter.call(root.querySelectorAll('.bdz-group-section'), function (x) { return x.getAttribute('data-bdz-group') === g && x.getAttribute('data-bdz-region') === rl; })[0]; };
      limit = Infinity; draw(); // 跳轉前先把目前範圍全部畫出來
      var el = find();
      if (!el) { // 被篩選條件藏起來了 → 清掉篩選（留在同一個國家／城市）再跳
        var keepTab = { region: state.region, area: state.area };
        state = blank(); state.region = keepTab.region; state.area = keepTab.area;
        root.querySelectorAll('.bdz-filter input[type=search]').forEach(function (x) { x.value = ''; });
        root.querySelectorAll('.bdz-filter select').forEach(function (x) { x.value = ''; });
        root.querySelectorAll('.bdz-filter input[type=checkbox]').forEach(function (x) { x.checked = false; });
        root.querySelectorAll('.bdz-chip[data-cat]').forEach(function (x) { x.classList.toggle('on', !x.getAttribute('data-cat')); });
        draw(); el = find();
      }
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('.bdz-q').addEventListener('input', function (e) { state.q = e.target.value.trim(); reset(); });
    root.querySelectorAll('.bdz-chip[data-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.cat = b.getAttribute('data-cat');
        root.querySelectorAll('.bdz-chip[data-cat]').forEach(function (x) { x.classList.toggle('on', x === b); });
        reset();
      });
    });
    // 分頁按鈕每次重畫，點擊掛在外層
    root.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('.bdz-tab');
      if (!b) return;
      if (b.getAttribute('data-kind') === 'region') pickRegion(b.getAttribute('data-tab')); else state.area = b.getAttribute('data-tab');
      if (state.q) { state.q = ''; $('.bdz-q').value = ''; }
      reset();
      var t = $('.bdz-tabs'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('.bdz-group-s').addEventListener('change', function (e) { state.group = e.target.value; reset(); });
    $('.bdz-type-s').addEventListener('change', function (e) { state.type = e.target.value; reset(); });
    $('.bdz-hot-c').addEventListener('change', function (e) { state.hot = e.target.checked; reset(); });
    draw();
  }

  // ---------- 自動載入 ----------
  var ALLOWED_SRC_ORIGINS = ['https://hub.travelideas.workers.dev', 'https://travelideas.github.io', 'https://data.travelideas.tw'];
  function resolveAllowedSrc(src) {
    if (!src) return null;
    try {
      var u = new URL(src, window.location.href);
      if (u.protocol !== 'https:' || ALLOWED_SRC_ORIGINS.indexOf(u.origin) < 0) return false;
      return u.toString();
    } catch (e) {
      return false;
    }
  }
  var cache = {};
  function load(article, src) {
    var safeSrc = resolveAllowedSrc(src);
    if (safeSrc === false) return Promise.reject(new Error('invalid_src'));
    var url = safeSrc || DATA_BASE + article + '.json';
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
      if (!a || a.length > 40 || !/^(tw|jp|kr|sea|gcg|hkmo|c-[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(a)) return;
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

/* 表紙の「最新動画」と「積算物件」。
   積算物件は、積算のページ（sekisan.html・ogawa-nyusatsu.html・kotae.html）をその場で読んで出すので、
   そちらを更新すれば表紙も自動で新しくなります。読めないときは、下の COVER_DATA（控え）を使います。 */
(function () {
  /* ▼ 動画を足すときは、ここに1行足すだけ（新しい順に並び、上から5本が出ます。14日間「新着」が付きます） */
  var VIDEOS = [
    { d: '2027-01-02', t: '本管CADの使い方（管割図のPDFを、動かせる部品に）', len: '7:17', yt: 'aH0FPA_zbw0', img: 'img/honkan_cad_poster.jpg' },
    { d: '2027-01-02', t: '市町村の申請図面の作り方', len: '5:12', yt: 'B9KCCBb1cIk', img: 'img/shinsei_zumen_poster.jpg' },
    { d: '2027-01-02', t: '図面ソフト「新井設備CAD ARAIZ」の使い方', len: '6:35', yt: 'OaEXRos67PI', img: 'img/arai_cad_poster.jpg' },
    { d: '2026-12-28', t: '読めない設計書を、無料で変換します', len: '1:52', src: 'henkan_2026_12_28.mp4', img: 'henkan_2026_12_28_poster.jpg', until: '2027-04-01' },
    { d: '2026-12-21', t: '積算技術研究室「数字の、内側へ。」', len: '2:27', yt: 'TKNPSZbKtYc', img: 'img/sekisan_kenkyu_poster.jpg' },
    { d: '2026-12-17', t: '会社CM「暮らしの足元を、作り、守る。」', len: '1:05', yt: 'y0HcMpmDoto', img: 'img/cm_intelli_poster.jpg' },
    { d: '2026-12-09', t: '冬の水道、凍結に備えましょう', len: '1:47', src: 'touketsu_2026.mp4?v=2', img: 'touketsu_2026_poster.jpg' }
  ];
  var W = '日月火水木金土', $ = function (i) { return document.getElementById(i); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function today() { return new Date(Date.now() + 324e5).toISOString().slice(0, 10); } // 日本時間の日付
  function md(s) { var p = s.slice(0, 10).split('-'); return +p[1] + '/' + +p[2] + '（' + W[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()] + '）'; }
  function mdS(s) { return +s.slice(5, 7) + '/' + +s.slice(8, 10); }
  function iso(t) { var m = /(\d{4})年(\d+)月(\d+)日/.exec(t); return m && m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2); }

  /* ---------- 動画 ---------- */
  var box = $('vModal');
  function play(v) {
    var c = $('vBox'), f; c.textContent = '';
    if (v.yt) { f = ytFrame(v.yt, v.t); ytLog(v.t, v.yt); }
    else { f = el('video'); f.controls = true; f.playsInline = true; f.poster = v.img; f.src = v.src; }
    c.appendChild(f); box.querySelector('.cap').textContent = v.t;
    box.classList.add('open'); document.body.style.overflow = 'hidden'; box.querySelector('.x').focus();
    if (f.play) { var p = f.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function shut() { box.classList.remove('open'); document.body.style.overflow = ''; $('vBox').textContent = ''; }
  box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('x')) shut(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) shut(); });
  VIDEOS.filter(function (v) { return !v.until || today() < v.until; }).slice(0, 5).forEach(function (v, i) {
    var b = el('button', 'vd' + (i ? '' : ' big')); b.type = 'button';
    var im = el('span', 'im'), g = el('img'); g.src = v.img; g.alt = ''; im.appendChild(g);
    if (Date.now() - Date.parse(v.d + 'T00:00:00+09:00') < 14 * 864e5) im.appendChild(el('span', 'new', '新着'));
    im.appendChild(el('span', 'len', v.len));
    b.appendChild(im); b.appendChild(el('b', '', v.t)); b.appendChild(el('small', '', v.d.replace(/-/g, '.') + ' 公開'));
    b.addEventListener('click', function () { play(v); });
    $(i ? 'vSub' : 'vMain').appendChild(b);
  });

  /* ---------- 積算のページを読む ---------- */
  function parse(sek, oga, kot) {
    var P = function (h) { return new DOMParser().parseFromString(h, 'text/html'); }, D = { jobs: [], res: [] };
    function add(dl, close) {
      [].forEach.call(dl.querySelectorAll('div'), function (r) {
        var t = r.querySelector('dt').textContent.replace(/^[0-9０-９]+．/, '').trim(), x = r.querySelector('dd').textContent;
        var o = /開札\s*(\d{4}年\d+月\d+日)/.exec(x), k = /入札できる会社：(土木\s*[特ＡＢＣＤ級・]*級|[^・]*）)/.exec(x);
        if (o) D.jobs.push({ n: t, by: x.split('／')[0].trim(), open: iso(o[1]), close: close, k: k ? k[1] : '', url: 'sekisan.html#boshu2' });
      });
    }
    var s = P(sek), b = s.querySelector('#boshu .boshu-list dl'); if (b) add(b, '2026-12-25T17:00:00+09:00');
    [].forEach.call(s.querySelectorAll('.bo-h[data-until]'), function (h) { add(h.nextElementSibling.querySelector('dl'), h.getAttribute('data-until')); });
    [].forEach.call(P(oga).querySelectorAll('#koukokuchu li[data-open]'), function (l) {
      var k = /工種：(\S+)/.exec([].map.call(l.querySelectorAll('span'), function (e) { return e.textContent; }).join(' '));
      D.jobs.push({ n: l.querySelector('h3').textContent.trim(), by: '小川町', open: l.dataset.open, close: '', k: k ? '工種 ' + k[1] : '', url: 'ogawa-nyusatsu.html' });
    });
    var q = P(kot), a = /（(.*?)現在/.exec(q.querySelector('#matome h2').textContent);
    D.asof = a ? a[1] : '';
    [].forEach.call(q.querySelectorAll('#matome tr'), function (r) { if (r.cells[0].textContent.trim() === '全部') { D.all = parseInt(r.cells[1].textContent, 10); D.just = parseInt(r.cells[2].textContent, 10); D.in1 = parseInt(r.cells[3].textContent, 10); } });
    [].slice.call(q.querySelector('#ichiran table').tBodies[0].rows, 0, 12).forEach(function (r) {
      var c = r.cells, nm = c[2].childNodes[0].textContent.trim(), kind = c[2].textContent.trim().slice(nm.length).trim();
      D.res.push({ d: c[0].textContent.trim(), by: c[1].textContent.trim(), n: nm, kind: kind, mi: c[3].textContent.trim(), ko: c[4].textContent.trim(), sa: c[5].textContent.trim() });
    });
    if (!D.jobs.length || !D.res.length || !D.all) throw 0;
    return D;
  }

  /* ---------- 積算物件を出す ---------- */
  var SHOW = 7, opened = {};
  function row(url, cls, top, big, bottom, name, sub) {
    var li = el('li', 'jb'), a = el('a'); a.href = url;
    var d = el('span', 'dt ' + cls, top); d.appendChild(el('strong', '', big)); d.appendChild(document.createTextNode(bottom));
    var t = el('span'); t.appendChild(el('b', '', name)); t.appendChild(el('small', '', sub));
    a.appendChild(d); a.appendChild(t); li.appendChild(a); return li;
  }
  function fill(id, list, make) {
    var ul = $('l-' + id), m = $('m-' + id); ul.textContent = '';
    (opened[id] ? list : list.slice(0, SHOW)).forEach(function (x) { ul.appendChild(make(x)); });
    m.hidden = list.length <= SHOW;
    m.textContent = opened[id] ? '閉じる' : '残り' + (list.length - SHOW) + '件も見る';
    m.onclick = function () { opened[id] = !opened[id]; fill(id, list, make); };
  }
  function draw(D) {
    var t = today(), now = Date.now();
    var live = D.jobs.filter(function (j) { return j.open >= t; });
    var A = live.filter(function (j) { return !j.close || now < Date.parse(j.close); });
    var B = live.filter(function (j) { return j.close && now >= Date.parse(j.close); });
    /* 小川町の工事（無料の案内）を先に、あとは締切の近い順 */
    A.sort(function (x, y) { if (!x.close !== !y.close) return x.close ? 1 : -1; var p = x.close ? x.close.slice(0, 10) : x.open, q = y.close ? y.close.slice(0, 10) : y.open; return p < q ? -1 : p > q ? 1 : 0; });
    B.sort(function (x, y) { return x.open < y.open ? -1 : x.open > y.open ? 1 : 0; });
    $('n-a').textContent = A.length + '件'; $('n-b').textContent = B.length + '件';
    fill('a', A, function (j) {
      var sub = j.by + '／開札 ' + md(j.open) + (j.k ? '／' + j.k : '');
      if (!j.close) return row(j.url, 'free', '無料', '受付中', '小川町', j.n, sub);
      var left = Math.round((Date.parse(j.close.slice(0, 10)) - Date.parse(t)) / 864e5);
      return row(j.url, left <= 3 ? 'soon' : '', '申込の締切', md(j.close).replace(/（.*/, '') + ' ' + +j.close.slice(11, 13) + '時', left ? 'あと' + left + '日' : '今日まで', j.n, sub);
    });
    fill('b', B, function (j) { return row(j.url, '', '開札日', mdS(j.open), md(j.open).replace(/^.*（(.)）$/, '$1曜日'), j.n, j.by + (j.k ? '／' + j.k : '')); });
    $('s-in').textContent = D.in1; $('s-all').textContent = D.all; $('s-just').textContent = D.just; $('s-asof').textContent = D.asof;
    fill('c', D.res, function (r) {
      var z = Math.abs(parseFloat(r.sa)), just = r.mi === r.ko;
      return row('kotae.html#ichiran', z <= 1 ? 'ok' : 'ng', '公表との差', just ? '0円' : r.sa.replace('-', '−'), just ? 'ぴったり' : z <= 1 ? '±1%以内' : '外れ', r.n, r.by + '／' + r.d + ' 開札' + (r.kind ? '／' + r.kind : ''));
    });
  }
  var tabs = [].slice.call(document.querySelectorAll('.tabs button'));
  function pick(b) { tabs.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !on; }); }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { pick(b); });
    b.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { var n = tabs[(i + k + tabs.length) % tabs.length]; pick(n); n.focus(); } });
  });

  window.coverParse = parse;
  if (window.COVER_DATA) draw(window.COVER_DATA);
  if (!window.COVER_MIHON) Promise.all(['sekisan.html', 'ogawa-nyusatsu.html', 'kotae.html'].map(function (u) {
    return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); });
  })).then(function (h) { draw(parse(h[0], h[1], h[2])); }).catch(function () {});
})();

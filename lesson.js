/* ══════════════════════════════════════════════════════════════
   블록 뷰 매칭 — 수업 슬라이드 원고
   화면은 links 의 공용 board-pro.js 가 그린다. 이 파일은 원고만 담는다.

   ▸ 근거 자료 (실제로 열어서 확인한 것만 옮겼다)
     · 기초제도(씨마스 2015개정) 교과서 PDF
       「Ⅲ. 제도의 기본 도법 — 2. 정투상도 그리기」 91~99쪽
       (정투상도의 원리 · 기본 투상면 · 기본 6면도 · 제3각법 · 숨은선 · 투상도의 선정)
     · 같은 단원 강의용 PPT (Ⅲ_02, 36장)
     · 도구가 쓰는 뷰 이름(정면 · 우측면 · 좌측면 · 후면 · 평면)과
       교과서 이름(정면도 · 우측면도 · 좌측면도 · 배면도 · 평면도)을 함께 적었다.
     · 2026-11-30 2022 개정 기초제도(부산교육감 인정 · 서울교과서 공급)와 대조 — 정투상도 Ⅲ-2 65~73쪽.
       뷰 이름·배치는 2022판도 같다. 「기본 6면도」만 2022판 표기인 「6면도(표준 배치)」로 바꿨다.

   ▸ 그림은 슬라이드에서 새로 그린다 — 도구의 render3D 는 게임 상태(state.build)와
     화면의 특정 캔버스에 묶여 있어 그대로 부를 수 없다. 대신 도구와 **똑같은 규칙**을
     썼다 : 등각 좌표 (x−z, x+z−y) · 뒤에서 앞으로 그려 가리기 · 색 3종은 도구의 값.
     뷰 계산도 도구의 computeViews 와 같은 규칙이다(가장 앞의 블록 색만 보인다).

   ▸ 게임 화면은 그대로 둔다. 슬라이드는 별도의 한 벌이다.
   ══════════════════════════════════════════════════════════════ */
(function () {
'use strict';

var st = document.createElement('style');
st.textContent =
  '#bp .bp-fig{background:#0f1a27;border-color:#2f3b4f}' +
  '#bp .bp-fig .lfig{flex:1 1 100%;width:100%;min-width:0;display:flex;gap:2vw;' +
  '  align-items:center;justify-content:center;flex-wrap:wrap}' +
  '#bp .bp-fig .lfig>div{flex:1 1 0;min-width:0;text-align:center}' +
  /* 그림 **아래**에 캡션(.lcap)이 한 줄 붙고 그림칸에는 안쪽 여백이 있다.
     vh 만으로 못 박으면 그 한 줄만큼 칸을 넘겨 칸 안에 스크롤이 생긴다
     (고치기 전 7~19px). 캡션 한 줄(약 20px)을 미리 빼 둔다. */
  /* 그림 **아래**에 캡션(.lcap)이 한 줄 붙는다. vh 만으로 못 박으면 그 한 줄만큼
     그림칸을 넘겨 칸 안에 스크롤이 조금 생긴다 — 캡션 한 줄(약 20px)을 미리 뺀다.
     ※ 「칸 높이의 %」로 묶으려 해 봤지만 안 된다. 이 칸(.lfig>div)의 높이는 auto 라
       퍼센트가 풀리지 않아 max-height 선언 자체가 무효가 되고, 오히려 그림이 커진다. */
  '#bp .bp-fig svg{width:100%;height:auto;max-height:calc(30vh - 22px)}' +
  '#bp-in.compact .bp-fig svg{max-height:calc(17vh - 22px)}' +
  '@media(max-width:640px){#bp .bp-fig svg{max-height:calc(19vh - 20px)}' +
  '  #bp-in.compact .bp-fig svg{max-height:calc(12vh - 20px)}' +
  '  #bp .bp-fig .lfig{gap:6px}}' +
  /* 각법 배치 그림(.bvarr)은 세로로 두 줄이다. 한 장에 30vh 를 다 주면
     두 줄이 60vh 가 되어 그림칸을 넘는다 — 이 그림만 따로 못 박는다. */
  '#bp .bp-fig .bvarr{width:100%}' +
  '#bp .bp-fig .bvarr svg{max-height:11vh}' +
  '#bp-in.compact .bp-fig .bvarr svg{max-height:6vh}' +
  '@media(max-width:640px){#bp .bp-fig .bvarr svg{max-height:7vh}' +
  '  #bp-in.compact .bp-fig .bvarr svg{max-height:4.5vh}}' +
  '#bp .bp-fig .lcap{color:#93a2ba;font-weight:800;margin-top:3px;' +
  '  font-size:clamp(11px,1vw,17px)}';
document.head.appendChild(st);

/* ── 도구가 쓰는 색 그대로 ── */
var HEX = { red: '#e6543f', blue: '#3f7fe6', yellow: '#e6c23f' };
function shade(hex, f) {
  var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  var cl = function (v) { return Math.max(0, Math.min(255, Math.round(v))); };
  return 'rgb(' + cl(r * f) + ',' + cl(g * f) + ',' + cl(b * f) + ')';
}

/* ── 슬라이드에 쓰는 블록 — 늘 같은 모양이라야 설명과 어긋나지 않는다 ──
   [x, y, z, 색]  ·  x 왼→오 · y 아래→위 · z 앞→뒤 */
var N = 3;
var BLOCKS = [
  [0, 0, 0, 'red'], [1, 0, 0, 'red'], [1, 1, 0, 'blue'],
  [1, 0, 1, 'yellow'], [2, 0, 1, 'blue']
];
/* 뒤가 파인 짝 — 앞에서 보면 같아 보이는 것을 보여 줄 때 쓴다 */
var BLOCKS2 = [
  [0, 0, 0, 'red'], [1, 0, 0, 'red'], [1, 1, 0, 'blue'],
  [1, 0, 1, 'yellow']
];

function cellMap(list) {
  var m = {};
  list.forEach(function (b) { m[b[0] + ',' + b[1] + ',' + b[2]] = b[3]; });
  return m;
}
/* 도구의 computeViews 와 같은 규칙 — 그 방향에서 가장 앞에 있는 블록의 색만 보인다 */
function views(list) {
  var m = cellMap(list), n = N;
  function g() { var a = [], r, c; for (r = 0; r < n; r++) { a.push([]); for (c = 0; c < n; c++) a[r].push(null); } return a; }
  var front = g(), back = g(), right = g(), left = g(), top = g(), x, y, z, k;
  for (x = 0; x < n; x++) for (y = 0; y < n; y++) {
    for (z = 0; z < n; z++) { k = m[x + ',' + y + ',' + z]; if (k) { front[n - 1 - y][x] = k; break; } }
    for (z = n - 1; z >= 0; z--) { k = m[x + ',' + y + ',' + z]; if (k) { back[n - 1 - y][n - 1 - x] = k; break; } }
  }
  for (z = 0; z < n; z++) for (y = 0; y < n; y++) {
    for (x = n - 1; x >= 0; x--) { k = m[x + ',' + y + ',' + z]; if (k) { right[n - 1 - y][z] = k; break; } }
    for (x = 0; x < n; x++) { k = m[x + ',' + y + ',' + z]; if (k) { left[n - 1 - y][n - 1 - z] = k; break; } }
  }
  for (x = 0; x < n; x++) for (z = 0; z < n; z++) {
    for (y = n - 1; y >= 0; y--) { k = m[x + ',' + y + ',' + z]; if (k) { top[n - 1 - z][x] = k; break; } }
  }
  return { front: front, back: back, right: right, left: left, top: top };
}

/* ── 등각 입체도 — 도구의 render3D 와 같은 좌표·같은 순서 ── */
function isoSvg(list) {
  var tw = 26, th = 13, cht = 25, n = N;
  var ox = (n + 1) * tw, oy = 20 + (n - 1) * cht;
  var W = ox * 2, H = oy + (2 * (n - 1)) * th + cht + th + 16;
  var out = '';
  /* 바닥 격자 */
  var x, z;
  for (x = 0; x < n; x++) for (z = 0; z < n; z++) {
    var cx = ox + (x - (n - 1 - z)) * tw, cy = oy + (x + (n - 1 - z)) * th + cht;
    out += '<path d="M' + cx + ' ' + (cy - th) + ' L' + (cx + tw) + ' ' + cy +
           ' L' + cx + ' ' + (cy + th) + ' L' + (cx - tw) + ' ' + cy + ' z" ' +
           'fill="none" stroke="rgba(255,255,255,.10)" stroke-width="1"/>';
  }
  /* 앞-오른쪽에서 본다 — 게임의 render3D 와 같다(2026-09-30 둘 다 고침). z 대신 n-1-z */
  var bs = list.slice().sort(function (a, b) { return (a[0] - a[2]) - (b[0] - b[2]) || a[1] - b[1]; });
  bs.forEach(function (b) {
    var cx = ox + (b[0] - (n - 1 - b[2])) * tw, cy = oy + (b[0] + (n - 1 - b[2])) * th - b[1] * cht;
    var base = HEX[b[3]];
    [[[cx, cy - th], [cx + tw, cy], [cx, cy + th], [cx - tw, cy], shade(base, 1.2)],
     [[cx - tw, cy], [cx, cy + th], [cx, cy + th + cht], [cx - tw, cy + cht], shade(base, .82)],
     [[cx + tw, cy], [cx, cy + th], [cx, cy + th + cht], [cx + tw, cy + cht], shade(base, .6)]]
    .forEach(function (f) {
      var col = f.pop();
      out += '<path d="M' + f.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L') + ' z" ' +
             'fill="' + col + '" stroke="rgba(0,0,0,.4)" stroke-width="1"/>';
    });
  });
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' + out + '</svg>';
}

/* ── 뷰 한 장 — 칸 격자 ── */
function gridSvg(grid, mark) {
  var s = 26, n = grid.length, pad = 3, out = '';
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
    var col = grid[r][c] ? HEX[grid[r][c]] : 'rgba(255,255,255,.05)';
    out += '<rect x="' + (pad + c * s) + '" y="' + (pad + r * s) + '" width="' + (s - 2) + '" height="' + (s - 2) +
           '" rx="3" fill="' + col + '" stroke="rgba(255,255,255,.16)" stroke-width="1"/>';
  }
  if (mark) {
    out += '<text x="' + (pad + n * s / 2) + '" y="' + (pad + n * s + 13) +
           '" text-anchor="middle" fill="#93a2ba" font-size="11" font-weight="700">' + mark + '</text>';
  }
  var H = pad * 2 + n * s + (mark ? 17 : 0);
  return '<svg viewBox="0 0 ' + (pad * 2 + n * s) + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">' + out + '</svg>';
}

function one(html) { return '<div class="lfig"><div>' + html + '</div></div>'; }
function two(a, ca, b, cb) {
  return '<div class="lfig">' +
    '<div>' + a + '<div class="lcap">' + ca + '</div></div>' +
    '<div>' + b + '<div class="lcap">' + cb + '</div></div></div>';
}
function row(items) {
  return '<div class="lfig">' + items.map(function (it) {
    return '<div>' + it[0] + '<div class="lcap">' + it[1] + '</div></div>';
  }).join('') + '</div>';
}

var V  = views(BLOCKS);
var V2 = views(BLOCKS2);

/* ══════════ 그림 등록 ══════════ */
/* ── 칸 그림을 「선 그림」으로 — 도면과 견주어 보여 줄 때 쓴다 ──
   채워진 칸끼리 맞닿지 않은 변만 굵게(외형선), 안쪽 변은 가늘게 긋는다.
   도면의 외형선/내부선과 같은 규칙이라 그대로 견줄 수 있다. */
function outlineSvg(grid) {
  var s = 26, n = grid.length, pad = 4, out = '';
  function on(r, c) { return r >= 0 && c >= 0 && r < n && c < n && !!grid[r][c]; }
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
    if (!grid[r][c]) continue;
    var x = pad + c * s, y = pad + r * s;
    out += '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" fill="#e8e2d0"/>';
  }
  var seg = function (x1, y1, x2, y2, w) {
    out += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
           '" stroke="#1b2430" stroke-width="' + w + '" stroke-linecap="square"/>';
  };
  for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
    if (!grid[r][c]) continue;
    var X = pad + c * s, Y = pad + r * s;
    seg(X, Y, X + s, Y, on(r - 1, c) ? 1 : 2.6);          /* 위 */
    seg(X, Y + s, X + s, Y + s, on(r + 1, c) ? 1 : 2.6);  /* 아래 */
    seg(X, Y, X, Y + s, on(r, c - 1) ? 1 : 2.6);          /* 왼 */
    seg(X + s, Y, X + s, Y + s, on(r, c + 1) ? 1 : 2.6);  /* 오른 */
  }
  var W = pad * 2 + n * s;
  return '<svg viewBox="0 0 ' + W + ' ' + W + '" xmlns="http://www.w3.org/2000/svg">' + out + '</svg>';
}

/* ── 기본 투상면 — 입화면 · 평화면 · 측화면 (2015 교과서 91쪽 · 2022 교과서 66~67쪽) ──
   도구에 없는 그림이라 새로 그린다. 세 면이 직각으로 만나는 모습만 보여 준다. */
function planesSvg() {
  var t =
    '<svg viewBox="0 0 300 210" xmlns="http://www.w3.org/2000/svg">' +
    /* 입화면 — 뒤쪽 수직면 */
    '<path d="M60 20 L210 20 L210 140 L60 140 z" fill="#2a3a52" stroke="#7f93ad"/>' +
    /* 측화면 — 오른쪽 수직면 */
    '<path d="M210 20 L268 52 L268 172 L210 140 z" fill="#24334a" stroke="#7f93ad"/>' +
    /* 평화면 — 아래 수평면 */
    '<path d="M60 140 L210 140 L268 172 L118 172 z" fill="#1e2b3e" stroke="#7f93ad"/>' +
    '<text x="135" y="80" fill="#cfe0f5" font-size="13" font-weight="800" text-anchor="middle">입화면</text>' +
    '<text x="135" y="96" fill="#8fa3bd" font-size="11" text-anchor="middle">→ 정면도</text>' +
    '<text x="241" y="104" fill="#cfe0f5" font-size="12" font-weight="800" text-anchor="middle">측화면</text>' +
    '<text x="241" y="119" fill="#8fa3bd" font-size="10" text-anchor="middle">→ 측면도</text>' +
    '<text x="163" y="160" fill="#cfe0f5" font-size="12" font-weight="800" text-anchor="middle">평화면</text>' +
    '<text x="163" y="172" fill="#8fa3bd" font-size="10" text-anchor="middle">→ 평면도</text>' +
    '</svg>';
  return t;
}

/* ── 각법 기호 — 원뿔대를 두 방향에서 본 그림 (2015 교과서 96쪽 · 2022 교과서 67쪽) ── */
function markSvg(third) {
  function cone(x) {   /* 사다리꼴 — 좁은 쪽이 왼쪽 */
    return '<path d="M' + x + ' 28 L' + (x + 46) + ' 14 L' + (x + 46) + ' 74 L' + x + ' 60 z" ' +
           'fill="none" stroke="#e6e9ef" stroke-width="2"/>' +
           '<line x1="' + (x - 6) + '" y1="44" x2="' + (x + 52) + '" y2="44" ' +
           'stroke="#7f93ad" stroke-width="1" stroke-dasharray="7 3 2 3"/>';
  }
  function circ(x) {   /* 동심원 */
    return '<circle cx="' + (x + 24) + '" cy="44" r="27" fill="none" stroke="#e6e9ef" stroke-width="2"/>' +
           '<circle cx="' + (x + 24) + '" cy="44" r="14" fill="none" stroke="#e6e9ef" stroke-width="2"/>' +
           '<line x1="' + (x - 6) + '" y1="44" x2="' + (x + 54) + '" y2="44" ' +
           'stroke="#7f93ad" stroke-width="1" stroke-dasharray="7 3 2 3"/>';
  }
  return '<svg viewBox="0 0 160 92" xmlns="http://www.w3.org/2000/svg">' +
         (third ? circ(8) + cone(94) : cone(14) + circ(88)) + '</svg>';
}

/* ── 세 뷰를 도면처럼 배치해 보여 준다 (제3각법 · 제1각법) ── */
function arrange(third) {
  var g = function (v) { return gridSvg(v); };
  var cell = function (html, lab, area) {
    return '<div style="grid-area:' + area + ';text-align:center">' + (html || '') +
           (lab ? '<div class="lcap">' + lab + '</div>' : '') + '</div>';
  };
  var body = third
    ? cell(g(V.top), '평면도', 'a') + cell(g(V.front), '정면도', 'b') + cell(g(V.right), '우측면도', 'c')
    : cell(g(V.right), '우측면도', 'b') + cell(g(V.front), '정면도', 'c') + cell(g(V.top), '평면도', 'e');
  /* 제3각법 — 평면도가 정면도 **위**, 우측면도가 **오른쪽**
     제1각법 — 우측면도가 정면도 **왼쪽**, 평면도가 **아래** (2015 교과서 95쪽 · 2022 교과서 67쪽 그림 Ⅲ-14) */
  return '<div class="lfig"><div class="bvarr" style="display:grid;gap:3px;' +
         'grid-template-areas:' + (third ? "'a .' 'b c'" : "'b c' '. e'") + ';' +
         /* 1fr 의 최소 크기는 min-content 라서 SVG 가 칸을 밀어낸다 — minmax(0,1fr) 로 못 박는다 */
         'grid-template-columns:minmax(0,1fr) minmax(0,1fr);width:100%">' + body + '</div></div>';
}

/* ══════════ figs.js 의 그림 (2026-09-30 그림04) ══════════
   아래 그림 가운데 입체(isoSvg)가 들어간 것은 **뒤-오른쪽**에서 본 모습이라 정면 뷰와 어긋났다
   (노란 블록이 「뒤」라면서 앞으로 나와 보였다 — isoSvg 도 이제 고쳤다). figs.js 에 앞-오른쪽에서 본 모습으로 다시 그려
   게임 화면의 「📖 먼저 보고 시작하기」와 같은 그림을 쓴다. fig.js 를 못 불렀을 때만 옛 그림을 쓴다.
   hide — 그 장의 빈칸·퀴즈 정답이 되는 이름표(ans)를 ? 로 가린다 (정답 유출 방지) */
function NF(key, old, hide) {
  return function () {
    var G = window.FIG;
    if (G && G.has && G.has(key)) return one(G.svgOf(key, hide ? { labels: false } : {}));
    return old();
  };
}

var FIGS = {
  iso:      NF('gravity', function () { return one(isoSvg(BLOCKS)); }),
  planes:   function () { return one(planesSvg()); },
  arr3:     NF('arr3', function () { return arrange(true); }),
  arr1:     function () { return two(arrange(true), '제3각법 — 평면도가 위, 우측면도가 오른쪽',
                                     arrange(false), '제1각법 — 평면도가 아래, 우측면도가 왼쪽'); },
  angleMark:function () { return two(markSvg(true),  '제3각법 기호 — 동심원이 왼쪽',
                                     markSvg(false), '제1각법 기호 — 동심원이 오른쪽'); },
  cellVsLine:function(){ return two(gridSvg(V.front), '이 게임 — 칸의 색으로 나타낸다',
                                    outlineSvg(V.front), '도면 — 선으로 나타낸다'); },
  isoFront: NF('hidden', function () { return two(isoSvg(BLOCKS), '입체 (등각으로 본 모습)',
                                     gridSvg(V.front), '앞에서 본 그림'); }),
  fb:       NF('frontBack', function () { return two(gridSvg(V.front), '정면 — 도면에서는 정면도',
                                     gridSvg(V.back),  '후면 — 도면에서는 배면도'); }, 1),
  rl:       NF('rightLeft', function () { return two(gridSvg(V.right), '우측면 — 오른쪽에서',
                                     gridSvg(V.left),  '좌측면 — 왼쪽에서'); }),
  top:      NF('topView', function () { return two(isoSvg(BLOCKS), '입체',
                                     gridSvg(V.top),  '평면 — 위에서 (뒤쪽이 위)'); }),
  five:     NF('fiveViews', function () { return row([[gridSvg(V.front), '정면'], [gridSvg(V.right), '우측면'],
                                      [gridSvg(V.left), '좌측면'], [gridSvg(V.back), '후면'],
                                      [gridSvg(V.top), '평면']]); }),
  hide:     NF('hidden', function () { return two(isoSvg(BLOCKS), '노란 블록은 뒤에 있다',
                                     gridSvg(V.front), '앞에서는 보이지 않는다'); }),
  same:     function () { return two(gridSvg(V.front),  '물체 ㉠의 정면',
                                     gridSvg(V2.front), '물체 ㉡의 정면'); },
  sameIso:  NF('sameIso', function () { return two(isoSvg(BLOCKS),  '물체 ㉠',
                                     isoSvg(BLOCKS2), '물체 ㉡'); }),
  sameTop:  function () { return two(gridSvg(V.top),  '물체 ㉠의 평면',
                                     gridSvg(V2.top), '물체 ㉡의 평면'); },
  color:    function () { return two(gridSvg(V.right), '우측면',
                                     gridSvg(V.top),  '평면'); }
};

/* ══════════ 슬라이드 원고 ══════════ */
var LESSON = [

/* ───────── 1. 블록으로 익히는 투상 ───────── */
{ u:'1. 블록으로 익히는 투상', t:'입체를 한 방향에서 본다', fig:'isoFront', cap:'입체와 앞에서 본 그림',
  pts:['물체를 한 방향에서 <b>수직으로</b> 바라본 모습을 그린 것이 {{투상도}}다.',
       '블록으로 만든 입체도 마찬가지다 — 앞에서 보면 <b>납작한 칸 그림</b>이 된다.',
       '그 방향에서 <b>가장 앞에 있는 블록</b>만 보인다.',
       '뒤에 있는 블록은 앞 블록에 <b>가려진다</b>.'],
  ask:'같은 자리에 블록이 둘 겹쳐 있으면 앞에서는 몇 개로 보일까?',
  ansq:'한 방향에서 볼 때 그림에 나타나는 블록은?',
  anso:['모든 블록','가장 앞의 블록','가장 뒤의 블록','가장 높은 블록'], ansa:1,
  anse:'<b>가장 앞의 블록</b>만 보인다. 뒤엣것은 가려진다.' },

{ u:'1. 블록으로 익히는 투상', t:'앞과 뒤 — 정면과 후면', fig:'fb', cap:'좌우가 뒤집힌다',
  pts:['<b>정면</b>은 앞에서 본 그림 — 도면에서는 {{정면도}}라고 한다.',
       '<b>후면</b>은 뒤에서 본 그림 — 도면에서는 <b>배면도</b>라고 한다.',
       '뒤에서 보면 좌우가 <b>뒤집혀</b> 보인다.',
       '그래서 정면과 후면은 <b>같은 그림이 아니다</b>.'],
  ask:'정면에서 오른쪽에 있던 블록은 후면에서 어느 쪽에 보일까?',
  ansq:'뒤에서 본 그림을 도면에서 부르는 이름은?',
  anso:['평면도','저면도','배면도','좌측면도'], ansa:2,
  anse:'뒤에서 본 것이 <b>배면도</b>다. 위에서 본 것이 평면도, 아래에서 본 것이 저면도.' },

{ u:'1. 블록으로 익히는 투상', t:'좌와 우 — 좌측면과 우측면', fig:'rl', cap:'앞뒤 순서가 뒤바뀐다',
  pts:['<b>우측면</b>은 오른쪽에서 본 그림 — 도면의 {{우측면도}}.',
       '<b>좌측면</b>은 왼쪽에서 본 그림 — 도면의 <b>좌측면도</b>.',
       '옆에서 보면 가로 방향이 물체의 <b>깊이</b>(앞뒤)가 된다.',
       '오른쪽에서 볼 때와 왼쪽에서 볼 때, 앞뒤 순서가 <b>서로 반대</b>다.'],
  ask:'옆에서 본 그림의 가로 칸은 무엇의 길이일까?',
  ansq:'옆에서 본 그림의 <b>가로</b>가 나타내는 것은?',
  anso:['너비','높이','깊이(앞뒤)','두께 기호'], ansa:2,
  anse:'옆에서 보면 가로가 <b>깊이</b>다. 너비는 정면·평면에서 읽는다.' },

{ u:'1. 블록으로 익히는 투상', t:'위에서 — 평면', fig:'top', cap:'뒤쪽이 위로 간다',
  pts:['<b>평면</b>은 위에서 내려다본 그림 — 도면의 {{평면도}}.',
       '위에서 보면 <b>가장 높은</b> 블록만 보인다.',
       '그림의 <b>위쪽</b>이 물체의 뒤, <b>아래쪽</b>이 물체의 앞이다.',
       '가로는 <b>너비</b>, 세로는 <b>깊이</b>가 된다.'],
  ask:'평면에서 위쪽 줄에 있는 블록은 물체의 어디에 있는 것일까?',
  ansq:'평면(위에서 본 그림)에서 보이는 블록은?',
  anso:['가장 앞의 블록','가장 높은 블록','가장 낮은 블록','모든 블록'], ansa:1,
  anse:'위에서 보므로 <b>가장 높은</b> 블록만 보인다.' },

{ u:'1. 블록으로 익히는 투상', t:'다섯 뷰를 한눈에', fig:'five', cap:'정면 · 우측면 · 좌측면 · 후면 · 평면',
  pts:['이 도구는 <b>다섯 방향</b>의 그림을 맞춘다.',
       '교과서의 {{6면도}} 가운데 <b>{{저면도}}</b>(아래에서 본 것)만 빠진 것이다.',
       '실제 도면은 여섯을 다 그리지 않고 <b>꼭 필요한 것만</b> 고른다.',
       '평면도와 저면도가 조건이 같으면 <b>저면도를 생략</b>한다.'],
  ask:'다섯 그림을 모두 맞춰야 하는 까닭은 무엇일까?',
  ansq:'6면도 가운데 이 도구에 <b>없는</b> 것은?',
  anso:['배면도','저면도','좌측면도','평면도'], ansa:1,
  anse:'아래에서 본 <b>저면도</b>가 빠져 있다. 도면에서도 가장 자주 생략되는 투상도다.' },

{ u:'1. 블록으로 익히는 투상', t:'투상선은 투상면에 직각으로 간다', fig:'isoFront', cap:'비스듬히 보는 것이 아니다',
  pts:['눈에서 물체로 가는 선을 <b>투상선</b>, 그림이 맺히는 면을 <b>투상면</b>이라 한다.',
       '정투상은 투상선이 투상면에 <b>직각</b>이면서 서로 <b>{{평행}}</b>하다고 보고 그린다.',
       '그래서 멀리 있는 것도 <b>작아지지 않는다</b> — 사진과 다른 점이다.',
       '이 게임의 다섯 그림도 모두 <b>정면으로 곧게</b> 본 모습이다.'],
  ask:'사진처럼 멀리 있는 것이 작게 찍히면, 도면으로 쓸 때 무엇이 곤란해질까?',
  ansq:'정투상에서 투상선과 투상면의 관계는?',
  anso:['비스듬하다','직각이고 서로 평행하다','한 점에 모인다','나란하지 않다'], ansa:1,
  anse:'투상선은 투상면에 <b>직각</b>이고 투상선끼리 <b>평행</b>하다. 그래서 크기가 줄지 않는다.' },

{ u:'1. 블록으로 익히는 투상', t:'그림이 맺히는 세 면', fig:'planes', cap:'입화면 · 평화면 · 측화면',
  pts:['물체를 <b>투명한 상자</b> 안에 넣었다고 생각한다.',
       '뒤쪽 수직면이 <b>입화면</b> → 여기 맺힌 것이 정면도.',
       '아래 수평면이 <b>평화면</b> → 평면도. 옆의 수직면이 <b>측화면</b> → 측면도.',
       '세 면을 한 장으로 <b>{{펼치면}}</b> 우리가 아는 도면 배치가 된다.'],
  ask:'세 면을 펼치지 않고 상자째로 두면 무엇이 불편할까?',
  ansq:'정면도가 맺히는 투상면의 이름은?',
  anso:['평화면','측화면','입화면','기준면'], ansa:2,
  anse:'앞에서 본 그림은 뒤쪽 수직면인 <b>입화면</b>에 맺힌다.' },

/* ───────── 2. 뷰 읽는 요령 ───────── */
{ u:'2. 뷰 읽는 요령', t:'칸을 세어 읽는다', fig:'isoFront', cap:'칸 수가 곧 치수',
  pts:['그림의 <b>가로 칸 수</b> = 그 방향에서 본 <b>너비</b>.',
       '<b>세로 칸 수</b> = <b>높이</b>(평면에서는 깊이).',
       '칸을 세는 것이 도면에서 <b>치수를 읽는</b> 연습이다.',
       '세 방향의 칸 수가 <b>서로 맞아야</b> 같은 물체다.'],
  ask:'정면의 가로 칸이 3, 평면의 가로 칸이 2라면 무엇이 잘못된 걸까?',
  ansq:'정면 그림의 <b>세로</b> 칸 수가 나타내는 것은?',
  anso:['너비','높이','깊이','무게'], ansa:1,
  anse:'정면에서 세로는 <b>높이</b>다. 깊이는 평면이나 측면에서 읽는다.' },

{ u:'2. 뷰 읽는 요령', t:'가려진 블록은 나오지 않는다', fig:'hide', cap:'뒤에 있는 블록',
  pts:['앞에 블록이 있으면 뒤엣것은 그림에 <b>나오지 않는다</b>.',
       '그래서 <b>한 방향만</b> 봐서는 블록 개수를 알 수 없다.',
       '도면에서는 가려진 모서리를 {{숨은선}}(파선)으로 그려 알려 준다.',
       '이 게임은 색 칸만 쓰므로, 가려진 것은 <b>다른 뷰</b>에서 찾아야 한다.'],
  ask:'정면에 보이지 않는 블록을 찾으려면 어느 그림을 봐야 할까?',
  ansq:'도면에서 가려진 모서리를 나타내는 선은?',
  anso:['굵은 실선','파선(숨은선)','1점 쇄선','2점 쇄선'], ansa:1,
  anse:'가려진 모서리는 <b>파선(숨은선)</b>으로 그린다.' },

{ u:'2. 뷰 읽는 요령', t:'정면이 같아도 물체는 다르다', fig:'same', cap:'㉠과 ㉡의 정면',
  pts:['두 물체의 <b>정면</b>을 나란히 놓고 견주어 본다.',
       '앞줄이 같으면 <b>정면은 똑같이</b> 나온다.',
       '차이는 <b>다른 뷰</b>에서 드러난다.'],
  ask:'㉠과 ㉡ 중 어느 쪽에 블록이 더 많을까? 어느 그림을 보면 알 수 있을까?',
  ansq:'정면이 같은 두 물체를 구별하려면?',
  anso:['정면을 크게 본다','다른 뷰를 함께 본다','색을 바꾼다','칸을 넓힌다'], ansa:1,
  anse:'<b>다른 뷰</b>를 함께 봐야 한다. 한 방향만으로는 물체가 정해지지 않는다.' },

{ u:'2. 뷰 읽는 요령', t:'평면에서 차이가 드러난다', fig:'sameTop', cap:'㉠과 ㉡의 평면',
  pts:['㉡은 뒤쪽 오른쪽 칸이 <b>비어 있다</b>.',
       '평면에서 그 자리가 <b>빈칸</b>으로 나타난다.',
       '이렇게 <b>여러 뷰를 겹쳐 읽어야</b> 입체가 하나로 정해진다.'],
  ask:'다섯 뷰가 모두 같은데 블록 배치가 다를 수도 있을까?',
  ansq:'㉡에서 비어 있는 자리는 어느 그림에서 드러났는가?',
  anso:['정면','평면','후면','좌측면'], ansa:1,
  anse:'위에서 본 <b>평면</b>에서 빈칸으로 드러났다.' },

{ u:'2. 뷰 읽는 요령', t:'색까지 맞아야 한다', fig:'color', cap:'같은 칸, 다른 색',
  pts:['이 도구는 칸의 <b>색</b>까지 목표와 같아야 완성으로 친다.',
       '색은 그 방향에서 <b>가장 앞에 있는 블록의 색</b>이다.',
       '칸 자리는 맞는데 색이 다르면 <b>앞뒤 순서</b>가 틀린 것이다.',
       '틀린 칸은 화면에서 {{빨간 테두리}}로 알려 준다.'],
  ask:'모양은 맞는데 색이 다르다면 무엇을 고쳐야 할까?',
  ansq:'뷰에 나타나는 칸의 색은 어느 블록의 색인가?',
  anso:['가장 뒤','가장 앞','가장 위','가장 아래'], ansa:1,
  anse:'그 방향에서 <b>가장 앞</b>에 있는 블록의 색이다.' },

{ u:'2. 뷰 읽는 요령', t:'세 뷰가 치수를 나누어 갖는다', fig:'five', cap:'같은 치수가 두 그림에 함께 나온다',
  pts:['<b>너비</b>는 정면과 평면이 함께 갖는다.',
       '<b>높이</b>는 정면과 좌·우측면이 함께 갖는다.',
       '<b>깊이</b>는 평면과 좌·우측면이 함께 갖는다.',
       '어느 한 쌍이 어긋나면 <b>같은 물체가 아니다</b> — 검산에 쓸 수 있다.'],
  ask:'평면의 세로 칸이 2인데 우측면의 가로 칸이 3이면, 둘 중 어느 쪽을 고쳐야 할까?',
  ansq:'<b>높이</b>를 함께 갖는 두 그림은?',
  anso:['평면과 측면','정면과 측면','정면과 평면','후면과 평면'], ansa:1,
  anse:'높이는 <b>정면과 측면</b>이 함께 갖는다. 평면에는 높이가 나타나지 않는다.' },

{ u:'2. 뷰 읽는 요령', t:'빈칸도 알려 주는 것이 있다', fig:'sameTop', cap:'㉠과 ㉡의 평면 — 빈칸을 견주어 보자',
  pts:['칠해진 칸은 <b>거기에 무언가 있다</b>는 뜻이다.',
       '빈칸은 <b>그 줄 전체에 아무것도 없다</b>는 뜻이다 — 훨씬 센 정보다.',
       '칠해진 칸은 <b>몇 개인지</b>는 알려 주지 않지만, 빈칸은 <b>{{0개}}</b>임을 못 박는다.',
       '그래서 빈칸부터 채워 나가면 헤매지 않는다.'],
  ask:'평면의 어떤 칸이 비어 있다면, 그 자리의 위아래에는 무엇이 있을까?',
  ansq:'평면 그림의 빈칸이 뜻하는 것은?',
  anso:['그 줄에 블록이 하나도 없다','그 줄에 블록이 하나 있다','색을 모른다','아직 안 그렸다'], ansa:0,
  anse:'위에서 봐서 아무것도 안 보였다는 뜻이므로 그 자리에는 블록이 <b>하나도 없다</b>.' },

{ u:'2. 뷰 읽는 요령', t:'이 게임의 칸 그림과 진짜 도면', fig:'cellVsLine', cap:'같은 정면, 두 가지 표현',
  pts:['이 게임은 보이는 것을 <b>칸의 색</b>으로 나타낸다 — 앞뒤 순서까지 한눈에 보라고.',
       '진짜 도면은 <b>선</b>으로 나타낸다 — 바깥 테두리는 굵은 <b>외형선</b>.',
       '도면에는 색이 없으므로 가려진 것은 <b>파선(숨은선)</b>으로 따로 알린다.',
       '읽는 방법은 같다 — <b>칸을 세고 여러 방향을 겹쳐</b> 읽는다.'],
  ask:'색을 쓸 수 없는 도면은, 앞뒤 순서를 어떻게 알려 줄까?',
  ansq:'도면에서 <b>바깥 테두리</b>를 그리는 선은?',
  anso:['파선','1점 쇄선','굵은 실선(외형선)','가는 실선'], ansa:2,
  anse:'보이는 바깥 모양은 <b>굵은 실선(외형선)</b>으로 그린다.' },

/* ───────── 3. 도면에서는 이렇게 부른다 (2015 교과서 93~98쪽 · 2022 교과서 66~70쪽) ───────── */
{ u:'3. 도면에서는 이렇게 부른다', t:'제3각법 — 본 방향 그대로 놓는다', fig:'arr3', cap:'평면도가 위, 우측면도가 오른쪽',
  pts:['<b>제3각법</b>은 <b>눈 → 투상면 → 물체</b> 순서로 놓고 그린 것이다.',
       '본 방향 그대로 놓이므로 <b>평면도는 위</b>, <b>우측면도는 오른쪽</b>에 온다.',
       '투상도끼리 <b>비교·대조가 쉽고</b> 치수 기입이 편하다.',
       '한국 산업 표준(KS)은 <b>{{제3각법}}</b>을 원칙으로 한다.'],
  ask:'위에서 본 그림을 위에 놓으면 읽는 사람에게 어떤 점이 편할까?',
  ansq:'KS 에서 도면 작성의 <b>원칙</b>으로 삼는 각법은?',
  anso:['제1각법','제2각법','제3각법','제4각법'], ansa:2,
  anse:'KS 는 <b>제3각법</b>을 원칙으로 한다. 미국도 같고, 유럽은 제1각법을 쓴다.' },

{ u:'3. 도면에서는 이렇게 부른다', t:'제1각법은 배치가 반대', fig:'arr1', cap:'낱장은 같고 자리만 바뀐다',
  pts:['<b>제1각법</b>은 <b>눈 → 물체 → 투상면</b> 순서라 그림이 건너편에 맺힌다.',
       '그래서 평면도가 <b>아래</b>, 우측면도가 <b>왼쪽</b>으로 간다.',
       '<b>낱장 그림은 똑같다</b> — 놓이는 자리만 다르다.',
       '한 도면 안에서 두 각법을 <b>섞어 쓸 수 없다</b>.'],
  ask:'각법을 모른 채 도면을 읽으면 물체를 어떻게 잘못 읽게 될까?',
  ansq:'제3각법과 제1각법에서 <b>달라지는</b> 것은?',
  anso:['투상도가 놓이는 자리','각 투상도의 모양','물체의 치수','선의 굵기'], ansa:0,
  anse:'놓이는 <b>자리</b>만 달라진다. 그림 자체와 치수는 같다.' },

{ u:'3. 도면에서는 이렇게 부른다', t:'각법 기호를 먼저 본다', fig:'angleMark', cap:'교과서 67쪽 — 원뿔대를 두 방향에서 본 그림',
  pts:['도면을 받으면 <b>표제란의 「투상」 칸</b>을 먼저 본다.',
       '문자로 「제3각법」이라 적거나 <b>각법 기호</b>로 표시한다.',
       '기호는 <b>원뿔대</b>를 두 방향에서 본 그림이다.',
       '제3각법 기호는 <b>{{동심원이 왼쪽}}</b>에 온다.'],
  ask:'각법 표시가 없는 도면을 받으면 어느 각법으로 읽는 것이 안전할까?',
  ansq:'각법을 표시하는 <b>원칙</b>인 자리는?',
  anso:['부품란','표제란의 「투상」 칸','도면 오른쪽 위','도면 뒷면'], ansa:1,
  anse:'원칙은 <b>표제란의 「투상」 칸</b>이다. 투상도 부근에 함께 표시하기도 한다.' },

{ u:'3. 도면에서는 이렇게 부른다', t:'실제 도면은 다섯을 다 그리지 않는다', fig:'five', cap:'이 게임은 다섯, 도면은 필요한 만큼',
  pts:['이 게임은 연습이라 <b>다섯 뷰를 다</b> 준다.',
       '실제 도면은 <b>물체를 나타낼 수 있는 가장 적은 수</b>로 그린다.',
       '고를 때는 <b>숨은선이 적은</b> 쪽을 — 같으면 저면도보다 평면도, 좌측면도보다 우측면도.',
       '모양이 다소 복잡할 때에 비로소 <b>3면도</b>로 나타낸다.'],
  ask:'그림을 많이 그려 줄수록 좋은 도면일까?',
  ansq:'숨은선 수가 같을 때 남기는 쪽은?',
  anso:['저면도와 좌측면도','평면도와 좌측면도','평면도와 우측면도','저면도와 우측면도'], ansa:2,
  anse:'<b>평면도와 우측면도</b>가 원칙이다. 조건이 같으면 저면도를 생략한다.' },

/* ───────── 4. 쌓을 때의 규칙 ───────── */
{ u:'4. 쌓을 때의 규칙', t:'중력 — 떠 있는 블록은 없다', fig:'iso', cap:'바닥이나 블록 위에만',
  pts:['블록은 <b>바닥</b>이나 <b>다른 블록 위</b>에만 놓을 수 있다.',
       '허공에 뜬 블록은 만들 수 없다 — 실제 물체와 같은 조건이다.',
       '조립 화면의 <b>점선</b>은 아래층에 블록이 있다는 표시(받침)다.',
       '위층을 쌓으려면 <b>아래층부터</b> 채워야 한다.'],
  ask:'아래층을 비워 둔 채 위층만 만들 수 있을까?',
  ansq:'블록을 놓을 수 있는 자리는?',
  anso:['어디든','바닥이나 다른 블록 위','맨 위층만','가장자리만'], ansa:1,
  anse:'<b>바닥이나 다른 블록 위</b>에만 놓을 수 있다(중력).' },

{ u:'4. 쌓을 때의 규칙', t:'층을 골라 쌓는다', fig:'top', cap:'평면과 층 화면은 같은 방향',
  pts:['조립 화면은 <b>한 층씩</b> 위에서 내려다본 판이다.',
       '판의 <b>위쪽이 뒤</b>, <b>아래쪽이 앞</b> — 평면 그림과 방향이 같다.',
       '층을 바꾸면 그 높이의 <b>단면</b>을 보는 셈이다.',
       '평면 그림과 판을 나란히 놓고 <b>같은 자리</b>를 찾으면 쉽다.'],
  ask:'평면 그림의 맨 윗줄은 조립판의 어느 줄과 같은 자리일까?',
  ansq:'조립판에서 <b>위쪽</b>은 물체의 어디인가?',
  anso:['앞','뒤','왼쪽','오른쪽'], ansa:1,
  anse:'조립판의 위쪽이 물체의 <b>뒤</b>다 — 평면 그림과 같은 방향이다.' },

{ u:'4. 쌓을 때의 규칙', t:'답이 하나가 아닐 수도 있다', fig:'sameIso', cap:'㉠과 ㉡',
  pts:['다섯 뷰가 모두 같아지면 <b>완성</b>으로 친다.',
       '뷰가 모두 같다면 그것도 <b>맞는 답</b>이다 — 블록 배치가 꼭 하나일 필요는 없다.',
       '도면도 마찬가지다 — 투상도로 나타나지 않는 차이는 <b>도면이 정하지 않은 것</b>이다.',
       '그래서 도면에는 필요한 만큼의 <b>투상도와 치수</b>를 빠짐없이 적어야 한다.'],
  ask:'도면에 투상도를 하나 덜 그리면 만드는 사람은 무엇을 마음대로 정하게 될까?',
  ansq:'도면에 나타나지 않은 부분은 어떻게 되는가?',
  anso:['만드는 사람이 임의로 정하게 된다','자동으로 대칭이 된다','없는 것으로 본다','불량 처리한다'], ansa:0,
  anse:'도면이 정하지 않은 것은 <b>만드는 사람이 임의로</b> 정하게 된다. 그래서 필요한 투상도를 빠뜨리면 안 된다.' },

{ u:'4. 쌓을 때의 규칙', t:'어느 그림부터 보고 쌓을까', fig:'top', cap:'평면으로 바닥부터 잡는다',
  pts:['① <b>평면</b>을 먼저 본다 — 어느 자리에 블록이 있는지(발자국)가 정해진다.',
       '② <b>정면·측면</b>으로 그 자리의 <b>높이</b>를 정한다.',
       '③ <b>{{빈칸}}</b>부터 지워 나가면 고를 자리가 확 줄어든다.',
       '④ 마지막에 <b>색</b>으로 앞뒤 순서를 맞춘다.'],
  ask:'정면부터 보고 쌓으면 왜 헤매기 쉬울까?',
  ansq:'블록의 <b>바닥 자리</b>를 한 번에 알려 주는 그림은?',
  anso:['정면','우측면','평면','후면'], ansa:2,
  anse:'위에서 본 <b>평면</b>이 어느 자리에 블록이 있는지를 알려 준다.' },

{ u:'4. 쌓을 때의 규칙', t:'자주 하는 실수 셋', fig:'fb', cap:'정면과 후면 — 좌우가 뒤집혀 있다',
  pts:['실수 ① <b>후면을 정면처럼</b> 읽는다 — 좌우가 뒤집힌 것을 잊는다.',
       '실수 ② <b>좌측면을 우측면처럼</b> 읽는다 — 앞뒤 순서가 반대다.',
       '실수 ③ 모양만 맞추고 <b>색</b>을 안 본다 — 앞뒤 순서가 틀린 것이다.',
       '세 가지 모두 <b>방향을 잘못 잡은</b> 것이지, 세는 것을 틀린 것이 아니다.'],
  ask:'세 실수의 공통점은 무엇일까?',
  ansq:'모양은 맞는데 <b>색</b>이 다르다면 무엇이 틀린 것인가?',
  anso:['블록 개수','앞뒤 순서','전체 높이','바닥 자리'], ansa:1,
  anse:'색은 그 방향에서 가장 앞에 있는 블록의 것이므로 <b>앞뒤 순서</b>가 틀린 것이다.' },

/* ───────── 5. 정리 ───────── */
{ u:'5. 정리', t:'오늘 정리', fig:'five', cap:'다섯 방향의 그림',
  pts:['투상도 = 한 방향에서 <b>수직으로</b> 본 모습. 그 방향의 <b>가장 앞</b>만 보인다.',
       '정면 = 정면도 · 후면 = <b>배면도</b> · 평면 = 평면도 · 좌우 = 좌·우측면도.',
       '6면도 중 <b>저면도</b>만 빠진 다섯 뷰를 맞춘다.',
       '한 방향만으로는 물체가 정해지지 않는다 — <b>여러 뷰를 겹쳐</b> 읽는다.',
       '블록은 <b>바닥이나 블록 위</b>에만 — 실제 물체와 같은 조건이다.'],
  ask:'이제 직접 쌓아 볼까? (나가기 → 난이도 「하」부터)' }
];

window.LESSON  = LESSON;
window.LESSFIG = FIGS;
})();

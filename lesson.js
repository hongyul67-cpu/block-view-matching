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
  '#bp .bp-fig svg{width:100%;height:auto;max-height:30vh}' +
  '#bp-in.compact .bp-fig svg{max-height:17vh}' +
  '@media(max-width:640px){#bp .bp-fig svg{max-height:19vh}' +
  '  #bp-in.compact .bp-fig svg{max-height:12vh}' +
  '  #bp .bp-fig .lfig{gap:6px}}' +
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
    var cx = ox + (x - z) * tw, cy = oy + (x + z) * th + cht;
    out += '<path d="M' + cx + ' ' + (cy - th) + ' L' + (cx + tw) + ' ' + cy +
           ' L' + cx + ' ' + (cy + th) + ' L' + (cx - tw) + ' ' + cy + ' z" ' +
           'fill="none" stroke="rgba(255,255,255,.10)" stroke-width="1"/>';
  }
  var bs = list.slice().sort(function (a, b) { return (a[0] + a[2]) - (b[0] + b[2]) || a[1] - b[1]; });
  bs.forEach(function (b) {
    var cx = ox + (b[0] - b[2]) * tw, cy = oy + (b[0] + b[2]) * th - b[1] * cht;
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
var FIGS = {
  iso:      function () { return one(isoSvg(BLOCKS)); },
  isoFront: function () { return two(isoSvg(BLOCKS), '입체 (등각으로 본 모습)',
                                     gridSvg(V.front), '앞에서 본 그림'); },
  fb:       function () { return two(gridSvg(V.front), '정면 — 도면에서는 정면도',
                                     gridSvg(V.back),  '후면 — 도면에서는 배면도'); },
  rl:       function () { return two(gridSvg(V.right), '우측면 — 오른쪽에서',
                                     gridSvg(V.left),  '좌측면 — 왼쪽에서'); },
  top:      function () { return two(isoSvg(BLOCKS), '입체',
                                     gridSvg(V.top),  '평면 — 위에서 (뒤쪽이 위)'); },
  five:     function () { return row([[gridSvg(V.front), '정면'], [gridSvg(V.right), '우측면'],
                                      [gridSvg(V.left), '좌측면'], [gridSvg(V.back), '후면'],
                                      [gridSvg(V.top), '평면']]); },
  hide:     function () { return two(isoSvg(BLOCKS), '노란 블록은 뒤에 있다',
                                     gridSvg(V.front), '앞에서는 보이지 않는다'); },
  same:     function () { return two(gridSvg(V.front),  '물체 ㉠의 정면',
                                     gridSvg(V2.front), '물체 ㉡의 정면'); },
  sameIso:  function () { return two(isoSvg(BLOCKS),  '물체 ㉠',
                                     isoSvg(BLOCKS2), '물체 ㉡'); },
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
       '교과서의 {{기본 6면도}} 가운데 <b>저면도</b>(아래에서 본 것)만 빠진 것이다.',
       '실제 도면은 여섯을 다 그리지 않고 <b>꼭 필요한 것만</b> 고른다.',
       '평면도와 저면도가 조건이 같으면 <b>저면도를 생략</b>한다.'],
  ask:'다섯 그림을 모두 맞춰야 하는 까닭은 무엇일까?',
  ansq:'기본 6면도 가운데 이 도구에 <b>없는</b> 것은?',
  anso:['배면도','저면도','좌측면도','평면도'], ansa:1,
  anse:'아래에서 본 <b>저면도</b>가 빠져 있다. 도면에서도 가장 자주 생략되는 투상도다.' },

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

/* ───────── 3. 쌓을 때의 규칙 ───────── */
{ u:'3. 쌓을 때의 규칙', t:'중력 — 떠 있는 블록은 없다', fig:'iso', cap:'바닥이나 블록 위에만',
  pts:['블록은 <b>바닥</b>이나 <b>다른 블록 위</b>에만 놓을 수 있다.',
       '허공에 뜬 블록은 만들 수 없다 — 실제 물체와 같은 조건이다.',
       '조립 화면의 <b>점선</b>은 아래층에 블록이 있다는 표시(받침)다.',
       '위층을 쌓으려면 <b>아래층부터</b> 채워야 한다.'],
  ask:'아래층을 비워 둔 채 위층만 만들 수 있을까?',
  ansq:'블록을 놓을 수 있는 자리는?',
  anso:['어디든','바닥이나 다른 블록 위','맨 위층만','가장자리만'], ansa:1,
  anse:'<b>바닥이나 다른 블록 위</b>에만 놓을 수 있다(중력).' },

{ u:'3. 쌓을 때의 규칙', t:'층을 골라 쌓는다', fig:'top', cap:'평면과 층 화면은 같은 방향',
  pts:['조립 화면은 <b>한 층씩</b> 위에서 내려다본 판이다.',
       '판의 <b>위쪽이 뒤</b>, <b>아래쪽이 앞</b> — 평면 그림과 방향이 같다.',
       '층을 바꾸면 그 높이의 <b>단면</b>을 보는 셈이다.',
       '평면 그림과 판을 나란히 놓고 <b>같은 자리</b>를 찾으면 쉽다.'],
  ask:'평면 그림의 맨 윗줄은 조립판의 어느 줄과 같은 자리일까?',
  ansq:'조립판에서 <b>위쪽</b>은 물체의 어디인가?',
  anso:['앞','뒤','왼쪽','오른쪽'], ansa:1,
  anse:'조립판의 위쪽이 물체의 <b>뒤</b>다 — 평면 그림과 같은 방향이다.' },

{ u:'3. 쌓을 때의 규칙', t:'답이 하나가 아닐 수도 있다', fig:'sameIso', cap:'㉠과 ㉡',
  pts:['다섯 뷰가 모두 같아지면 <b>완성</b>으로 친다.',
       '뷰가 모두 같다면 그것도 <b>맞는 답</b>이다 — 블록 배치가 꼭 하나일 필요는 없다.',
       '도면도 마찬가지다 — 투상도로 나타나지 않는 차이는 <b>도면이 정하지 않은 것</b>이다.',
       '그래서 도면에는 필요한 만큼의 <b>투상도와 치수</b>를 빠짐없이 적어야 한다.'],
  ask:'도면에 투상도를 하나 덜 그리면 만드는 사람은 무엇을 마음대로 정하게 될까?',
  ansq:'도면에 나타나지 않은 부분은 어떻게 되는가?',
  anso:['만드는 사람이 임의로 정하게 된다','자동으로 대칭이 된다','없는 것으로 본다','불량 처리한다'], ansa:0,
  anse:'도면이 정하지 않은 것은 <b>만드는 사람이 임의로</b> 정하게 된다. 그래서 필요한 투상도를 빠뜨리면 안 된다.' },

/* ───────── 4. 정리 ───────── */
{ u:'4. 정리', t:'오늘 정리', fig:'five', cap:'다섯 방향의 그림',
  pts:['투상도 = 한 방향에서 <b>수직으로</b> 본 모습. 그 방향의 <b>가장 앞</b>만 보인다.',
       '정면 = 정면도 · 후면 = <b>배면도</b> · 평면 = 평면도 · 좌우 = 좌·우측면도.',
       '기본 6면도 중 <b>저면도</b>만 빠진 다섯 뷰를 맞춘다.',
       '한 방향만으로는 물체가 정해지지 않는다 — <b>여러 뷰를 겹쳐</b> 읽는다.',
       '블록은 <b>바닥이나 블록 위</b>에만 — 실제 물체와 같은 조건이다.'],
  ask:'이제 직접 쌓아 볼까? (나가기 → 난이도 「하」부터)' }
];

window.LESSON  = LESSON;
window.LESSFIG = FIGS;
})();

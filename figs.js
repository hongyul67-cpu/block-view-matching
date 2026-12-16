/* ══════════════════════════════════════════════════════════════
   블록 뷰 매칭 — 그림 모음 (그림04 · 2026-09-30)
   공용 그리기 도우미 links/fig.js 를 쓴다. index.html(📖 먼저 보고 시작하기) 과 lesson.js(수업 슬라이드) 가 함께 부른다.

   한 칸의 모양
     키: { cap:'캡션 한 줄', draw:function(){ … } , slideOnly:true(배우기 칸에는 안 넣음) }
     순서 = 배우기 칸에 나오는 순서.

   ▸ 슬라이드(lesson.js)에 있던 그림을 옮겨 흰 종이 바탕으로 다시 그렸다.
     블록 · 뷰 계산 규칙은 게임의 computeViews 와 같다 — 그 방향에서 가장 앞의 블록 색만 보인다.
     좌표: x 왼→오 · y 아래→위 · z 앞(0)→뒤(2).
   ▸ 입체 그림은 **앞-오른쪽 위**에서 본 모습이다 — 왼쪽 아래 면이 정면, 오른쪽 아래 면이 우측면.
     (옛 슬라이드 그림과 게임의 3D 미리보기는 뒤-오른쪽에서 본 모습이라 정면 뷰와 어긋나 있었다 — 2026-09-30 둘 다 고쳤다.)
   ▸ 블록 색(빨강·파랑·노랑)은 게임 속 블록 색 그대로다 — 내용이 되는 색이라 FIG.C 대신 쓴다.
   ▸ 근거: 기초제도(씨마스) 교과서 Ⅲ-2 정투상도 91~99쪽 (기본 6면도 · 제3각법 배치) — 슬라이드 원고와 같다.
     2022 개정판(부산 인정)에서는 Ⅲ-2 65~73쪽, 「6면도」 그림 Ⅲ-14 · 15 — 배치는 같다.
   ══════════════════════════════════════════════════════════════ */
var FIGS = (function () {
  var F = window.FIG;
  if (!F) return {};
  var C = F.C, t = F.t, line = F.line, arrow = F.arrow;

  var HEX = { red: '#e6543f', blue: '#3f7fe6', yellow: '#e6c23f' };
  function shade(hex, f) {
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    var cl = function (v) { return Math.max(0, Math.min(255, Math.round(v))); };
    return 'rgb(' + cl(r * f) + ',' + cl(g * f) + ',' + cl(b * f) + ')';
  }
  var N = 3;
  /* 슬라이드와 같은 블록 — [x, y, z, 색] */
  var BLOCKS = [[0, 0, 0, 'red'], [1, 0, 0, 'red'], [1, 1, 0, 'blue'], [1, 0, 1, 'yellow'], [2, 0, 1, 'blue']];
  var BLOCKS2 = [[0, 0, 0, 'red'], [1, 0, 0, 'red'], [1, 1, 0, 'blue'], [1, 0, 1, 'yellow'], [2, 0, 0, 'blue']];

  /* 게임의 computeViews 와 같은 규칙 */
  function views(list) {
    var m = {}, n = N;
    list.forEach(function (b) { m[b[0] + ',' + b[1] + ',' + b[2]] = b[3]; });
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
  var V = views(BLOCKS), V2 = views(BLOCKS2);

  /* 등각 입체 — 앞-오른쪽에서 본다 (zf = 뒤에서부터 센 칸 → 앞이 왼쪽 아래로 온다)
     그림 크기: 폭 208 · 높이 164 (원점 = 왼쪽 위). 뒤→앞 순서로 그려 가린다. */
  var TW = 26, TH = 13, CH = 25, OX = 104, OY = 62;
  function isoPt(x, y, zf) { return [OX + (x - zf) * TW, OY + (x + zf) * TH - y * CH]; }
  function iso(list, o) {
    o = o || {};
    var out = '', x, z;
    for (x = 0; x < N; x++) for (z = 0; z < N; z++) {
      var c = isoPt(x, 0, z); c[1] += CH;
      out += '<path d="M' + c[0] + ' ' + (c[1] - TH) + ' L' + (c[0] + TW) + ' ' + c[1] + ' L' + c[0] + ' ' + (c[1] + TH) +
        ' L' + (c[0] - TW) + ' ' + c[1] + ' z" fill="' + C.grayL + '" stroke="' + C.grayM + '" stroke-width="1"/>';
    }
    var bs = list.map(function (b) { return [b[0], b[1], N - 1 - b[2], b[3], b[4]]; })
      .sort(function (a, b) { return (a[0] + a[2]) - (b[0] + b[2]) || a[1] - b[1]; });
    bs.forEach(function (b) {
      var p = isoPt(b[0], b[1], b[2]), cx = p[0], cy = p[1], base = HEX[b[3]];
      var op = b[4] ? ' opacity="' + b[4] + '"' : '';
      [[[cx, cy - TH], [cx + TW, cy], [cx, cy + TH], [cx - TW, cy], shade(base, 1.18)],
       [[cx - TW, cy], [cx, cy + TH], [cx, cy + TH + CH], [cx - TW, cy + CH], shade(base, 0.92)],
       [[cx + TW, cy], [cx, cy + TH], [cx, cy + TH + CH], [cx + TW, cy + CH], shade(base, 0.7)]]
      .forEach(function (f) {
        var col = f.pop();
        out += '<path d="M' + f.map(function (q) { return q[0] + ' ' + q[1]; }).join(' L') + ' z" fill="' + col +
          '" stroke="rgba(0,0,0,.45)" stroke-width="1"' + op + '/>';
      });
    });
    return out;
  }
  /* 뷰 한 장 — 3×3 칸 (폭 · 높이 84) */
  function grid(gr, o) {
    o = o || {};
    var s = 28, out = '';
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var col = gr[r][c] ? HEX[gr[r][c]] : C.paper;
      out += '<rect x="' + (c * s) + '" y="' + (r * s) + '" width="' + (s - 2) + '" height="' + (s - 2) + '" rx="3" fill="' + col +
        '" stroke="' + (gr[r][c] ? 'rgba(0,0,0,.35)' : C.grayM) + '" stroke-width="1"/>';
    }
    return out;
  }
  function at(body, x, y, sc) { return '<g transform="translate(' + x + ' ' + y + ')' + (sc ? ' scale(' + sc + ')' : '') + '">' + body + '</g>'; }
  function gridAt(gr, x, y, name, sub, o) {
    o = o || {};
    return at(grid(gr), x, y) + t(x + 41, y + 102, name, { a: 'm', b: 1, size: 15 }) +
      (sub ? t(x + 41, y + 122, sub, { a: 'm', size: 13, c: C.sub, ans: o.ans }) : '');
  }
  function sep(x, y1, y2) { return line(x, y1, x, y2, { c: C.grayM, w: 1.2, dash: '6 5' }); }

  return {

  lookDirs: {
    cap: '같은 입체를 다섯 방향에서 본다 — 앞(정면) · 오른쪽(우측면) · 왼쪽(좌측면) · 뒤(후면) · 위(평면)',
    draw: function () {
      var X = 115, Y = 62, S = 1.2, s = at(iso(BLOCKS), X, Y, S);
      function P(q) { return [X + q[0] * S, Y + q[1] * S]; }
      /* 바닥 마름모의 네 변 가운데(블록 높이 절반만큼 올림) + 바깥쪽 방향 */
      var d = [
        [[65, 128], [-0.89, 0.45], '정면', '앞에서', C.blue],
        [[143, 128], [0.89, 0.45], '우측면', '오른쪽에서', C.ink],
        [[143, 90], [0.89, -0.45], '후면', '뒤에서', C.ink],
        [[65, 90], [-0.89, -0.45], '좌측면', '왼쪽에서', C.ink]
      ];
      d.forEach(function (q) {
        var p = P(q[0]), a = [p[0] + q[1][0] * 86, p[1] + q[1][1] * 86], b = [p[0] + q[1][0] * 22, p[1] + q[1][1] * 22];
        s += arrow(a[0], a[1], b[0], b[1], { c: q[4], w: 2.4 });
        var tx = a[0] + q[1][0] * 8, ty = a[1] + q[1][1] * 8 + (q[1][1] > 0 ? 12 : -12);
        s += t(tx, ty, q[2], { a: q[1][0] < 0 ? 'e' : 's', b: 1, c: q[4] }) +
          t(tx, ty + (q[1][1] > 0 ? 20 : -20), q[3], { a: q[1][0] < 0 ? 'e' : 's', size: 13, c: C.sub });
      });
      var tp = P([104, 26]);
      s += arrow(tp[0], 14, tp[0], tp[1] + 6, { c: C.ink, w: 2.4 }) + t(tp[0] + 12, 22, '평면 (위에서)', { b: 1 });
      return F.svg(480, 318, s);
    } },

  fiveViews: {
    cap: '다섯 뷰 — 그 방향에서 가장 앞에 있는 블록의 색만 칸에 나타난다',
    draw: function () {
      var s = '', L = [['front', '정면'], ['right', '우측면'], ['left', '좌측면'], ['back', '후면'], ['top', '평면']];
      L.forEach(function (q, i) { s += gridAt(V[q[0]], 12 + i * 93, 24, q[1]); });
      return F.svg(480, 150, s);
    } },

  frontBack: {
    cap: '정면과 후면 — 뒤에서 보면 좌우가 뒤집힌다 (도면 이름: 정면도 · 배면도)',
    draw: function () {
      var s = gridAt(V.front, 70, 30, '정면 (앞에서)', '도면: 정면도', { ans: 1 }) + gridAt(V.back, 326, 30, '후면 (뒤에서)', '도면: 배면도', { ans: 1 });
      s += arrow(186, 72, 294, 72, { c: C.orange, both: 1, w: 2 }) + t(240, 54, '좌우가 뒤집힌다', { a: 'm', b: 1, c: C.orange, size: 14 });
      return F.svg(480, 172, s);
    } },

  rightLeft: {
    cap: '우측면과 좌측면 — 앞뒤 순서가 뒤바뀐다 (우측면은 앞이 왼쪽, 좌측면은 앞이 오른쪽)',
    draw: function () {
      var s = gridAt(V.right, 70, 34, '우측면', '오른쪽에서') + gridAt(V.left, 326, 34, '좌측면', '왼쪽에서');
      s += t(72, 22, '앞', { size: 13, b: 1, c: C.blue }) + t(152, 22, '뒤', { a: 'e', size: 13, c: C.sub }) +
        t(328, 22, '뒤', { size: 13, c: C.sub }) + t(408, 22, '앞', { a: 'e', size: 13, b: 1, c: C.blue });
      s += arrow(186, 76, 294, 76, { c: C.orange, both: 1, w: 2 }) + t(240, 58, '앞뒤가 바뀐다', { a: 'm', b: 1, c: C.orange, size: 14 });
      return F.svg(480, 178, s);
    } },

  topView: {
    cap: '평면 — 위에서 내려다본 그림. 뒤쪽 줄이 위로, 앞쪽 줄이 아래로 간다',
    draw: function () {
      var s = at(iso(BLOCKS), 16, 22) + sep(250, 20, 190);
      s += gridAt(V.top, 330, 46, '평면 (위에서)', '');
      s += t(320, 60, '뒤', { a: 'e', size: 14, b: 1, c: C.sub }) + t(320, 116, '앞', { a: 'e', size: 14, b: 1, c: C.blue });
      s += arrow(426, 116, 426, 60, { c: C.sub, w: 1.4, head: 8 }) + t(436, 88, '안쪽', { size: 13, c: C.sub });
      s += t(52, 186, '앞', { size: 14, b: 1, c: C.blue }) + t(196, 98, '뒤', { size: 14, b: 1, c: C.sub });
      return F.svg(480, 212, s);
    } },

  hidden: {
    cap: '가려진 블록은 나오지 않는다 — 노란 블록은 빨간 블록 뒤에 있어 정면에 안 보인다',
    draw: function () {
      var s = at(iso(BLOCKS), 16, 22) + sep(250, 20, 190);
      s += F.callout(130, 115, 200, 30, '노란 블록 — 뒤', { c: C.orange, b: 1 });
      s += gridAt(V.front, 330, 46, '정면 (앞에서)', '노랑이 없다');
      s += t(52, 186, '앞', { size: 14, b: 1, c: C.blue });
      return F.svg(480, 212, s);
    } },

  sameFront: {
    cap: '정면이 같아도 물체는 다를 수 있다 — ㉠과 ㉡은 정면이 같고, 평면에서 차이가 드러난다',
    draw: function () {
      var s = t(18, 30, '㉠', { b: 1, size: 18 }) + t(18, 200, '㉡', { b: 1, size: 18 });
      s += at(iso(BLOCKS), 22, 8, 0.82) + at(iso(BLOCKS2), 22, 178, 0.82);
      s += sep(200, 20, 330) + line(24, 170, 460, 170, { c: C.grayM, w: 1.2, dash: '6 5' });
      s += at(grid(V.front), 230, 36) + at(grid(V2.front), 230, 206) + at(grid(V.top), 360, 36) + at(grid(V2.top), 360, 206);
      s += t(272, 142, '정면', { a: 'm', b: 1, size: 15 }) + t(402, 142, '평면', { a: 'm', b: 1, size: 15 }) +
        t(272, 312, '정면', { a: 'm', b: 1, size: 15 }) + t(402, 312, '평면', { a: 'm', b: 1, size: 15 });
      s += t(272, 162, '같다', { a: 'm', size: 13, c: C.green, b: 1 }) + t(402, 162, '다르다', { a: 'm', size: 13, c: C.red, b: 1 });
      s += F.circle(360 + 70, 206 + 42, 16, { fill: 'none', c: C.red, w: 2.4 });
      return F.svg(480, 330, s);
    } },

  gravity: {
    cap: '중력 — 블록은 바닥이나 다른 블록 위에만 놓인다. 아래가 빈 칸에 뜬 블록은 없다',
    draw: function () {
      var s = at(iso([[1, 0, 1, 'blue'], [1, 1, 1, 'red']]), 16, 22) + sep(250, 20, 196);
      s += at(iso([[1, 0, 1, 'blue'], [1, 2, 1, 'red']]), 250, 22);
      s += t(120, 206, '✓ 블록 위에 놓였다', { a: 'm', b: 1, c: C.green });
      s += t(354, 206, '✗ 떠 있다 — 놓을 수 없다', { a: 'm', b: 1, c: C.red });
      var p = isoPt(1, 1, 1);
      s += F.callout(250 + p[0] + 4, 22 + p[1] + 30, 250 + p[0] + 66, 22 + p[1] + 44, '빈 칸', { c: C.red, tc: C.red });
      return F.svg(480, 226, s);
    } },

  arr3: {
    cap: '제3각법 배치 — 평면도는 정면도 위에, 우측면도는 정면도 오른쪽에 놓는다',
    draw: function () {
      var s = gridAt(V.top, 150, 16, '평면도', '') + gridAt(V.front, 150, 150, '정면도', '') + gridAt(V.right, 270, 150, '우측면도', '');
      s += line(140, 140, 380, 140, { c: C.grayM, w: 1, dash: '5 4' }) + line(260, 10, 260, 270, { c: C.grayM, w: 1, dash: '5 4' });
      return F.svg(480, 282, s);
    } },

  /* 슬라이드에만 — ㉠ · ㉡ 입체 두 개 */
  sameIso: { slideOnly: true,
    cap: '물체 ㉠과 ㉡',
    draw: function () {
      var s = at(iso(BLOCKS), 16, 22) + at(iso(BLOCKS2), 256, 22) + sep(240, 20, 190);
      s += t(120, 200, '물체 ㉠', { a: 'm', b: 1 }) + t(360, 200, '물체 ㉡', { a: 'm', b: 1 });
      return F.svg(480, 216, s);
    } }

  };
})();

/* ══════════════════════════════════════════════════════════════
   slide-materials.js — 투상 ③ 정투상도 매칭 — 게임 수업 슬라이드 25장에서 자료 열기 (작도와 투상)
   _작업/모듈편성/작도투상-장별자료.mjs 가 만든다. 손으로 고치면 다음 생성 때 덮인다.

   ▸ 선생님이 띄우는 장(lesson.js)마다 공용 뷰어(links/board-pro.js)의 「이 장의 활동지」가 생긴다.
     그 활동지는 같은 장의 그림 · 요점 · 「같이 복습하자」 발문을 그대로 쓰는 학생 PC 화면이고,
     같은 화면에서 A4 로 인쇄한다. 여기서는 장 주소(materialId)와 관련 자료(materials)만 붙인다.
   ▸ 주소
       index.html?bp-slide=bv-1   → 선생님 · 1장을 바로 연다
       index.html?bp-sheet=bv-1   → 학생 · 1장의 PC 활동지를 바로 연다
   ▸ 주차 유인물은 다른 수치·부품을 쓰므로 이름 앞에 「응용」을 붙였다.
   ══════════════════════════════════════════════════════════════ */
(function (W) {
  'use strict';
  var L = W.LESSON;
  if (!L || !L.length) return;
  var ROWS = [["입체를 한 방향에서 본다",[["이어서 · 5주 모듈 설명 「정면부터 정하고 화살표로 표시하기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=5#slides"],
    ["응용 · 5주 유인물 「블록을 어느 쪽에서 볼까」(다른 사례: 블록 세 개)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w05.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["앞과 뒤 — 정면과 후면",[["이어서 · 5주 모듈 설명 「정면부터 정하고 화살표로 표시하기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=5#slides"],
    ["응용 · 5주 유인물 「블록을 어느 쪽에서 볼까」(다른 사례: 블록 세 개)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w05.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["좌와 우 — 좌측면과 우측면",[["이어서 · 5주 모듈 설명 「정면부터 정하고 화살표로 표시하기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=5#slides"],
    ["응용 · 5주 유인물 「블록을 어느 쪽에서 볼까」(다른 사례: 블록 세 개)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w05.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["위에서 — 평면",[["이어서 · 5주 모듈 설명 「정면부터 정하고 화살표로 표시하기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=5#slides"],
    ["응용 · 5주 유인물 「블록을 어느 쪽에서 볼까」(다른 사례: 블록 세 개)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w05.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["다섯 뷰를 한눈에",[["이어서 · 5주 모듈 설명 「정면부터 정하고 화살표로 표시하기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=5#slides"],
    ["응용 · 5주 유인물 「블록을 어느 쪽에서 볼까」(다른 사례: 블록 세 개)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w05.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["투상선은 투상면에 직각으로 간다",[["이어서 · 5주 모듈 설명 「정면부터 정하고 화살표로 표시하기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=5#slides"],
    ["응용 · 5주 유인물 「블록을 어느 쪽에서 볼까」(다른 사례: 블록 세 개)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w05.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["그림이 맺히는 세 면",[["이어서 · 5주 모듈 설명 「정면부터 정하고 화살표로 표시하기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=5#slides"],
    ["응용 · 5주 유인물 「블록을 어느 쪽에서 볼까」(다른 사례: 블록 세 개)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w05.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["같은 개념 · 투상 ① 투상도 — 개념 4장 「투상면을 펼치면 3면도」","https://hongyul67-cpu.github.io/tusang-master/index.html?bp-slide=ts-4"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["칸을 세어 읽는다",[["이어서 · 7주 모듈 설명 「한 특징에 같은 기호를 붙이는 대응도」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=7#slides"],
    ["응용 · 7주 유인물 「같은 모서리를 세 그림에서 찾기」(다른 사례: 블록 E-7)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w07.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["같은 개념 · 투상 ② 3면도 — 실습 5장 「칸을 세어 읽는다」","https://hongyul67-cpu.github.io/three-view-trainer/index.html?bp-slide=tv-5"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["가려진 블록은 나오지 않는다",[["이어서 · 7주 모듈 설명 「한 특징에 같은 기호를 붙이는 대응도」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=7#slides"],
    ["응용 · 7주 유인물 「같은 모서리를 세 그림에서 찾기」(다른 사례: 블록 E-7)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w07.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["정면이 같아도 물체는 다르다",[["이어서 · 8주 모듈 설명 「두 그림이 같아도 블록은 다를 수 있다」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=8#slides"],
    ["응용 · 8주 유인물 「두 그림이 같아도 다른 블록」(다른 사례: 후보 블록)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w08.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["같은 개념 · 투상 ② 3면도 — 실습 15장 「정면도가 같아도 물체는 다르다」","https://hongyul67-cpu.github.io/three-view-trainer/index.html?bp-slide=tv-15"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["평면에서 차이가 드러난다",[["이어서 · 8주 모듈 설명 「두 그림이 같아도 블록은 다를 수 있다」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=8#slides"],
    ["응용 · 8주 유인물 「두 그림이 같아도 다른 블록」(다른 사례: 후보 블록)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w08.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["색까지 맞아야 한다",[["이어서 · 7주 모듈 설명 「한 특징에 같은 기호를 붙이는 대응도」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=7#slides"],
    ["응용 · 7주 유인물 「같은 모서리를 세 그림에서 찾기」(다른 사례: 블록 E-7)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w07.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["세 뷰가 치수를 나누어 갖는다",[["이어서 · 7주 모듈 설명 「한 특징에 같은 기호를 붙이는 대응도」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=7#slides"],
    ["응용 · 7주 유인물 「같은 모서리를 세 그림에서 찾기」(다른 사례: 블록 E-7)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w07.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["같은 개념 · 투상 ① 투상도 — 개념 14장 「세 그림은 선이 맞아 있다」","https://hongyul67-cpu.github.io/tusang-master/index.html?bp-slide=ts-14"],
    ["같은 개념 · 투상 ② 3면도 — 실습 3장 「세 그림이 나눠 갖는 치수」","https://hongyul67-cpu.github.io/three-view-trainer/index.html?bp-slide=tv-3"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["빈칸도 알려 주는 것이 있다",[["이어서 · 7주 모듈 설명 「한 특징에 같은 기호를 붙이는 대응도」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=7#slides"],
    ["응용 · 7주 유인물 「같은 모서리를 세 그림에서 찾기」(다른 사례: 블록 E-7)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w07.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["이 게임의 칸 그림과 진짜 도면",[["이어서 · 7주 모듈 설명 「한 특징에 같은 기호를 붙이는 대응도」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=7#slides"],
    ["응용 · 7주 유인물 「같은 모서리를 세 그림에서 찾기」(다른 사례: 블록 E-7)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w07.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["제3각법 — 본 방향 그대로 놓는다",[["이어서 · 6주 모듈 설명 「본 쪽에 그 그림을 놓기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=6#slides"],
    ["응용 · 6주 유인물 「세 그림을 제자리에 놓고 치수 잇기」(다른 사례: 예제 B-1)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w06.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["제1각법은 배치가 반대",[["이어서 · 6주 모듈 설명 「본 쪽에 그 그림을 놓기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=6#slides"],
    ["응용 · 6주 유인물 「세 그림을 제자리에 놓고 치수 잇기」(다른 사례: 예제 B-1)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w06.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["같은 개념 · 투상 ① 투상도 — 개념 9장 「제1각법은 배치가 반대」","https://hongyul67-cpu.github.io/tusang-master/index.html?bp-slide=ts-9"],
    ["같은 개념 · 투상 ② 3면도 — 실습 11장 「제1각법의 배치」","https://hongyul67-cpu.github.io/three-view-trainer/index.html?bp-slide=tv-11"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["각법 기호를 먼저 본다",[["이어서 · 6주 모듈 설명 「본 쪽에 그 그림을 놓기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=6#slides"],
    ["응용 · 6주 유인물 「세 그림을 제자리에 놓고 치수 잇기」(다른 사례: 예제 B-1)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w06.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["같은 개념 · 투상 ① 투상도 — 개념 10장 「각법의 표시법」","https://hongyul67-cpu.github.io/tusang-master/index.html?bp-slide=ts-10"],
    ["같은 개념 · 투상 ② 3면도 — 실습 13장 「각법 기호로 알아본다」","https://hongyul67-cpu.github.io/three-view-trainer/index.html?bp-slide=tv-13"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["실제 도면은 다섯을 다 그리지 않는다",[["이어서 · 6주 모듈 설명 「본 쪽에 그 그림을 놓기」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=6#slides"],
    ["응용 · 6주 유인물 「세 그림을 제자리에 놓고 치수 잇기」(다른 사례: 예제 B-1)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w06.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["중력 — 떠 있는 블록은 없다",[["이어서 · 8주 모듈 설명 「두 그림이 같아도 블록은 다를 수 있다」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=8#slides"],
    ["응용 · 8주 유인물 「두 그림이 같아도 다른 블록」(다른 사례: 후보 블록)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w08.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["층을 골라 쌓는다",[["이어서 · 8주 모듈 설명 「두 그림이 같아도 블록은 다를 수 있다」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=8#slides"],
    ["응용 · 8주 유인물 「두 그림이 같아도 다른 블록」(다른 사례: 후보 블록)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w08.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["답이 하나가 아닐 수도 있다",[["이어서 · 8주 모듈 설명 「두 그림이 같아도 블록은 다를 수 있다」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=8#slides"],
    ["응용 · 8주 유인물 「두 그림이 같아도 다른 블록」(다른 사례: 후보 블록)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w08.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["어느 그림부터 보고 쌓을까",[["이어서 · 8주 모듈 설명 「두 그림이 같아도 블록은 다를 수 있다」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=8#slides"],
    ["응용 · 8주 유인물 「두 그림이 같아도 다른 블록」(다른 사례: 후보 블록)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w08.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["같은 개념 · 투상 ② 3면도 — 실습 17장 「입체를 보고 투상도 고르기」","https://hongyul67-cpu.github.io/three-view-trainer/index.html?bp-slide=tv-17"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["자주 하는 실수 셋",[["이어서 · 8주 모듈 설명 「두 그림이 같아도 블록은 다를 수 있다」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=8#slides"],
    ["응용 · 8주 유인물 「두 그림이 같아도 다른 블록」(다른 사례: 후보 블록)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w08.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]],
    ["오늘 정리",[["이어서 · 8주 모듈 설명 「두 그림이 같아도 블록은 다를 수 있다」","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html?w=8#slides"],
    ["응용 · 8주 유인물 「두 그림이 같아도 다른 블록」(다른 사례: 후보 블록)","https://hongyul67-cpu.github.io/basic-construction-master/handout/w08.html"],
    ["보충 · 쉬운 단계 「세 방향 그림 다시 하기」","https://hongyul67-cpu.github.io/basic-construction-master/handout/m2-plus.html"],
    ["실습 과제 · 입체를 세 방향에서 읽고 배치하기","https://hongyul67-cpu.github.io/tusang-master/three-view-place.html#assignment"],
    ["작도와 투상 전체 장 순서 · 8벌 180장","https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html"]]]];
  L.forEach(function (s, i) {
    var row = ROWS[i];
    var title = String(s.t || '').replace(/<[^>]+>/g, '').replace(/\{\{([^}]*)\}\}/g, '$1').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (!row || row[0] !== title) {           /* 원고의 장이 바뀌면 엉뚱한 자료를 붙이지 않는다 */
      if (W.console) console.warn('slide-materials: ' + (i + 1) + '장 제목 확인 필요 — ' + title);
      return;
    }
    s.materialId = 'bv-' + (i + 1);
    s.materials = row[1].map(function (m) { return { label: m[0], url: m[1] }; });
  });

  /* 과목 홈의 선생님 입구 옆에 작도와 투상 전체 장 순서를 둔다 */
  function entry() {
    var b = document.getElementById('openBoard') || document.getElementById('openBoardBtn') ||
      document.querySelector('[onclick="openBoard()"]');
    if (!b || document.getElementById('proj-order')) return b;
    var a = document.createElement('a');
    a.id = 'proj-order'; a.href = 'https://hongyul67-cpu.github.io/basic-construction-master/slide-order.html';
    a.textContent = '작도와 투상 전체 장 순서 · 장별 PC·A4 활동지';
    a.style.cssText = 'display:inline-block;margin:6px 10px;font-weight:700;color:inherit;text-decoration:underline;text-underline-offset:3px';
    b.insertAdjacentElement('afterend', a);
    return b;
  }
  /* 공용 활동지는 장 그림의 HTML을 복사한다. canvas 로 그린 그림은 빈 칸이 되므로
     화면에 그려진 같은 그림을 이미지로 옮긴다(PC 활동지와 A4 인쇄 모두 같은 그림). */
  function copyCanvas() {
    var dlg = document.getElementById('bp-sheet'), host = document.getElementById('bp-in');
    var fig = dlg && dlg.querySelector('.sheet-source-figure');
    if (!fig || !host) return;
    var src = host.querySelectorAll('.bp-fig canvas');
    fig.querySelectorAll('canvas').forEach(function (cv, k) {
      var img = document.createElement('img');
      img.setAttribute('data-cv', k); img.alt = (cv.parentNode && cv.parentNode.textContent.trim()) || '장 그림';
      cv.replaceWith(img);
    });
    fig.querySelectorAll('img[data-cv]').forEach(function (img) {
      var cv = src[Number(img.getAttribute('data-cv'))];
      if (!cv || !cv.width) return;
      try {
        var data = cv.toDataURL('image/png');
        if (img.src !== data) img.src = data;
        img.style.cssText = 'display:block;max-width:100%;height:auto;width:' + Math.round(cv.getBoundingClientRect().width || cv.width) + 'px';
      } catch (e) { /* 다른 출처 그림은 옮기지 않는다 */ }
    });
  }
  var sheetWatch = new MutationObserver(function () {
    if (!document.getElementById('bp-sheet')) return;
    copyCanvas(); setTimeout(copyCanvas, 120); setTimeout(copyCanvas, 600);
  });
  function watchSheet() { sheetWatch.observe(document.body, {childList: true, subtree: true}); }
  if (document.body) watchSheet(); else document.addEventListener('DOMContentLoaded', watchSheet);

  /* 장 주소로 들어오면 수업 슬라이드를 바로 연다 */
  var q = new URLSearchParams(location.search), tries = 0;
  function boot() {
    var b = entry();
    if (!(q.has('bp-slide') || q.has('bp-sheet'))) return;
    if (!W.BoardPro) { if (++tries < 40) setTimeout(boot, 150); return; }
    if (b && typeof b.click === 'function') b.click();
    else if (typeof W.openBoard === 'function') W.openBoard();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);

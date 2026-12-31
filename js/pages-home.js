/* GEOnation home — ported verbatim from the imweb widgets (ground truth) */

/* ---- hero ---- */
(function(){
const ROOT_SELECTOR = '.gh-wrap';
const MOBILE_MAX_WIDTH = 768;
const TABLET_MAX_WIDTH = 1280;
const DEFAULT_INTERVAL_SEC = 6;
const MIN_INTERVAL_SEC = 2;
const SWIPE_THRESHOLD = 50;
const PARALLAX_RATIO = 0.3;

// 문구 등장 순서 (초): 왼쪽 글자 → 가로선 → 오른쪽 글자
const TEXT_START = 0.2;
const CHAR_STEP = 0.06;
const CHAR_DURATION = 0.5;
const LINE_DURATION = 0.9;
const LINE_GAP = 0.05;
const RIGHT_OVERLAP = 0.15;

let root = null;
let bgs = [];
let rows = [];
let pills = [];
let current = -1;
let timer = null;
let autoplay = true;
let intervalMs = DEFAULT_INTERVAL_SEC * 1000;
let swipeStartX = null;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const sizeObserver = new ResizeObserver(updateSize);

function toArray(list) {
  const result = [];
  for (let i = 0; i < list.length; i++) result.push(list[i]);
  return result;
}

function bind() {
  root = document.querySelector(ROOT_SELECTOR);
  if (!root) return false;
  bgs = toArray(root.querySelectorAll('.gh-bg'));
  rows = toArray(root.querySelectorAll('.gh-row'));
  pills = toArray(root.querySelectorAll('.gh-pill'));
  for (let i = 0; i < rows.length; i++) prepareRow(rows[i]);
  root.setAttribute('data-count', String(rows.length));

  autoplay = root.getAttribute('data-autoplay') !== 'false';
  const sec = parseFloat(root.getAttribute('data-interval')) || DEFAULT_INTERVAL_SEC;
  intervalMs = Math.max(sec, MIN_INTERVAL_SEC) * 1000;

  root.querySelector('.gh-prev').addEventListener('click', goPrev);
  root.querySelector('.gh-next').addEventListener('click', goNext);
  for (let i = 0; i < pills.length; i++) pills[i].addEventListener('click', handlePillClick);
  root.addEventListener('pointerdown', handleSwipeStart);
  root.addEventListener('pointerup', handleSwipeEnd);

  sizeObserver.disconnect();
  sizeObserver.observe(root);
  updateSize();

  current = -1;
  goTo(0);
  return true;
}

// 디자인 모드 모바일 뷰는 viewport가 아닌 컨테이너만 줄어들어서 폭으로 판단
function updateSize() {
  if (!root) return;
  const width = root.offsetWidth;
  let size = 'pc';
  if (width <= MOBILE_MAX_WIDTH) size = 'mobile';
  else if (width <= TABLET_MAX_WIDTH) size = 'tablet';
  if (root.getAttribute('data-size') !== size) root.setAttribute('data-size', size);
}

// 문구를 글자 단위 span으로 쪼개고, 글자마다 등장 지연값을 CSS 변수로 넣어 둠
function splitChars(el, startSec) {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const span = document.createElement('span');
    span.className = 'gh-char';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = text[i];
    span.style.setProperty('--gh-d', (startSec + count * CHAR_STEP).toFixed(3));
    el.appendChild(span);
    if (text[i] !== ' ') count += 1;
  }
  return startSec + Math.max(count - 1, 0) * CHAR_STEP + CHAR_DURATION;
}

function prepareRow(row) {
  if (row.getAttribute('data-split') === 'true') return;
  row.setAttribute('data-split', 'true');
  const left = row.querySelector('.gh-text-left');
  const line = row.querySelector('.gh-line');
  const right = row.querySelector('.gh-text-right');
  const leftEnd = splitChars(left, TEXT_START);
  const lineStart = leftEnd + LINE_GAP;
  line.style.setProperty('--gh-ld', lineStart.toFixed(3));
  splitChars(right, lineStart + LINE_DURATION - RIGHT_OVERLAP);
}

function setState(el, state) {
  if (el.getAttribute('data-state') !== state) el.setAttribute('data-state', state);
}

function goTo(index) {
  const count = rows.length;
  if (count === 0) return;
  const next = (index + count) % count;
  if (next === current) return;
  current = next;
  const groups = [bgs, rows, pills];
  for (let g = 0; g < groups.length; g++) {
    for (let i = 0; i < groups[g].length; i++) {
      setState(groups[g][i], i === next ? 'active' : 'inactive');
    }
  }
  for (let i = 0; i < pills.length; i++) {
    pills[i].setAttribute('aria-current', i === next ? 'true' : 'false');
  }
  restartTimer();
}

function goNext() {
  goTo(current + 1);
}

function goPrev() {
  goTo(current - 1);
}

function handlePillClick(event) {
  goTo(pills.indexOf(event.currentTarget));
}

// 수동으로 넘겨도 진행 바와 타이머가 같이 처음부터 시작
function restartTimer() {
  clearTimeout(timer);
  if (!autoplay || rows.length < 2) return;
  timer = setTimeout(goNext, intervalMs);
}

function handleSwipeStart(event) {
  if (event.pointerType === 'mouse') return;
  swipeStartX = event.clientX;
}

function handleSwipeEnd(event) {
  if (swipeStartX === null) return;
  const dx = event.clientX - swipeStartX;
  swipeStartX = null;
  if (Math.abs(dx) < SWIPE_THRESHOLD) return;
  if (dx < 0) goNext();
  else goPrev();
}

// 스크롤하면 배경은 느리게, 문구는 위로 빠지며 사라짐
function renderScroll() {
  const rect = root.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;
  const scrolled = clamp(-rect.top, 0, rect.height);
  root.style.setProperty('--gh-s', (scrolled / rect.height).toFixed(4));
  root.style.setProperty('--gh-py', (scrolled * PARALLAX_RATIO).toFixed(1));
}

function tick() {
  if (!root || !root.isConnected) {
    clearTimeout(timer);
    bind();
  }
  if (root && root.isConnected) renderScroll();
  requestAnimationFrame(tick);
}

window.addEventListener('resize', updateSize);
requestAnimationFrame(tick);
})();

/* ---- gcm expand ---- */
(function(){
const ROOT_SELECTOR = '.gx-wrap';
const MOBILE_MAX_WIDTH = 768;
const TABLET_MAX_WIDTH = 1280;
const STICKY_TOLERANCE = 2;
const CONTENT_VISIBLE_MIN = 0.02;

// 스크롤 진행 구간 (0~1)
const PHASE_EXPAND = [0, 0.55];
const PHASE_INTRO_OUT = [0, 0.3];
const PHASE_CONTENT_IN = [0.5, 0.72];

let root = null;
let stage = null;
let content = null;
let bgs = [];
let copies = [];
let tabs = [];
let activeIndex = -1;
let lastPointerType = 'mouse';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const segment = (p, range) => clamp((p - range[0]) / (range[1] - range[0]), 0, 1);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const sizeObserver = new ResizeObserver(updateSize);

function toArray(list) {
  const result = [];
  for (let i = 0; i < list.length; i++) result.push(list[i]);
  return result;
}

function bind() {
  root = document.querySelector(ROOT_SELECTOR);
  if (!root) return false;
  stage = root.querySelector('.gx-stage');
  content = root.querySelector('.gx-content');
  bgs = toArray(root.querySelectorAll('.gx-bg'));
  copies = toArray(root.querySelectorAll('.gx-copy'));
  tabs = toArray(root.querySelectorAll('.gx-tab'));
  activeIndex = -1;
  setActive(0);

  root.addEventListener('pointerover', handlePointerOver);
  root.addEventListener('pointerdown', rememberPointer);
  root.addEventListener('focusin', handleFocus);
  root.addEventListener('click', handleClick);

  sizeObserver.disconnect();
  sizeObserver.observe(root);
  updateSize();
  return true;
}

// 디자인 모드 모바일 뷰는 viewport가 아닌 컨테이너만 줄어들어서 폭으로 판단
function updateSize() {
  if (!root) return;
  const width = root.offsetWidth;
  let size = 'pc';
  if (width <= MOBILE_MAX_WIDTH) size = 'mobile';
  else if (width <= TABLET_MAX_WIDTH) size = 'tablet';
  if (root.getAttribute('data-size') !== size) root.setAttribute('data-size', size);
}

function setState(el, state) {
  if (el.getAttribute('data-state') !== state) el.setAttribute('data-state', state);
}

function setActive(index) {
  if (index === activeIndex || index < 0 || index >= tabs.length) return;
  activeIndex = index;
  const groups = [bgs, copies, tabs];
  for (let g = 0; g < groups.length; g++) {
    for (let i = 0; i < groups[g].length; i++) {
      setState(groups[g][i], i === index ? 'active' : 'inactive');
    }
  }
}

function tabIndexOf(target) {
  const tab = target && target.closest ? target.closest('.gx-tab') : null;
  return tab ? tabs.indexOf(tab) : -1;
}

function rememberPointer(event) {
  lastPointerType = event.pointerType || 'mouse';
}

function handlePointerOver(event) {
  if (event.pointerType && event.pointerType !== 'mouse') return;
  setActive(tabIndexOf(event.target));
}

function handleFocus(event) {
  setActive(tabIndexOf(event.target));
}

// 터치는 호버가 없으니 첫 탭은 전환, 활성 상태에서 한 번 더 누르면 이동
function handleClick(event) {
  const index = tabIndexOf(event.target);
  if (index < 0 || lastPointerType === 'mouse') return;
  if (index !== activeIndex) {
    event.preventDefault();
    setActive(index);
  }
}

function setVar(name, value) {
  root.style.setProperty(name, value.toFixed(4));
}

// 상위 섹션의 overflow 때문에 sticky가 풀리면 transform 고정으로 전환
function syncPin(offset, distance) {
  if (root.getAttribute('data-pin') === 'js') {
    setVar('--gx-y', offset);
    return;
  }
  if (offset <= 0 || offset >= distance) return;
  if (Math.abs(stage.getBoundingClientRect().top) <= STICKY_TOLERANCE) return;
  root.setAttribute('data-pin', 'js');
  setVar('--gx-y', offset);
}

function render() {
  const viewportHeight = window.innerHeight;
  const rect = root.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > viewportHeight) return;

  const stageHeight = stage.offsetHeight || viewportHeight;
  const distance = Math.max(rect.height - stageHeight, 0);
  const offset = clamp(-rect.top, 0, distance);
  const p = distance > 0 ? offset / distance : 1;

  syncPin(offset, distance);

  const contentIn = easeOut(segment(p, PHASE_CONTENT_IN));
  setVar('--gx-e', easeInOut(segment(p, PHASE_EXPAND)));
  setVar('--gx-t', easeOut(segment(p, PHASE_INTRO_OUT)));
  setVar('--gx-c', contentIn);
  setState(content, contentIn > CONTENT_VISIBLE_MIN ? 'visible' : 'hidden');
}

// 스크롤 이벤트 대신 rAF로 위치를 읽어서, 페이지 스크롤 구조와 상관없이 동작
function tick() {
  const ready = (root && root.isConnected) || bind();
  if (ready) render();
  requestAnimationFrame(tick);
}

window.addEventListener('resize', updateSize);
requestAnimationFrame(tick);
})();

/* ---- biz tiles ---- */
(function(){
const ROOT_SELECTOR = '.gb-wrap';
const MOBILE_MAX_WIDTH = 768;
const TABLET_MAX_WIDTH = 1280;

let root = null;
let tiles = [];
let lastPointerType = 'mouse';

const sizeObserver = new ResizeObserver(updateSize);

function toArray(list) {
  const result = [];
  for (let i = 0; i < list.length; i++) result.push(list[i]);
  return result;
}

function bind() {
  root = document.querySelector(ROOT_SELECTOR);
  if (!root) return false;
  tiles = toArray(root.querySelectorAll('.gb-tile'));
  root.addEventListener('pointerdown', rememberPointer);
  root.addEventListener('click', handleTap);
  sizeObserver.disconnect();
  sizeObserver.observe(root);
  updateSize();
  return true;
}

// 디자인 모드 모바일 뷰는 viewport가 아닌 컨테이너만 줄어들어서 폭으로 판단
function updateSize() {
  if (!root) return;
  const width = root.offsetWidth;
  let size = 'pc';
  if (width <= MOBILE_MAX_WIDTH) size = 'mobile';
  else if (width <= TABLET_MAX_WIDTH) size = 'tablet';
  if (root.getAttribute('data-size') !== size) root.setAttribute('data-size', size);
}

function rememberPointer(event) {
  lastPointerType = event.pointerType || 'mouse';
}

// 태블릿 터치는 탭으로 열고 닫음 (모바일은 CSS에서 항상 열림)
function handleTap(event) {
  if (lastPointerType === 'mouse' || root.getAttribute('data-size') === 'mobile') return;
  const tile = event.target && event.target.closest ? event.target.closest('.gb-tile') : null;
  if (!tile) return;
  const willOpen = tile.getAttribute('data-state') !== 'active';
  for (let i = 0; i < tiles.length; i++) {
    tiles[i].setAttribute('data-state', tiles[i] === tile && willOpen ? 'active' : 'inactive');
  }
}

function tick() {
  if (!root || !root.isConnected) bind();
  requestAnimationFrame(tick);
}

window.addEventListener('resize', updateSize);
requestAnimationFrame(tick);
})();

/* ---- tech cards ---- */
(function(){
const ROOT_SELECTOR = '.gt-wrap';
const MOBILE_MAX_WIDTH = 768;
const TABLET_MAX_WIDTH = 1280;

let root = null;
let cards = [];
let lastPointerType = 'mouse';

const sizeObserver = new ResizeObserver(updateSize);

function toArray(list) {
  const result = [];
  for (let i = 0; i < list.length; i++) result.push(list[i]);
  return result;
}

function bind() {
  root = document.querySelector(ROOT_SELECTOR);
  if (!root) return false;
  cards = toArray(root.querySelectorAll('.gt-card'));
  root.addEventListener('pointerdown', rememberPointer);
  root.addEventListener('click', handleTap);
  sizeObserver.disconnect();
  sizeObserver.observe(root);
  updateSize();
  return true;
}

// 디자인 모드 모바일 뷰는 viewport가 아닌 컨테이너만 줄어들어서 폭으로 판단
function updateSize() {
  if (!root) return;
  const width = root.offsetWidth;
  let size = 'pc';
  if (width <= MOBILE_MAX_WIDTH) size = 'mobile';
  else if (width <= TABLET_MAX_WIDTH) size = 'tablet';
  if (root.getAttribute('data-size') !== size) root.setAttribute('data-size', size);
}

function rememberPointer(event) {
  lastPointerType = event.pointerType || 'mouse';
}

// 터치는 호버가 없으니 탭한 카드만 흰색으로 (다시 탭하면 해제)
function handleTap(event) {
  if (lastPointerType === 'mouse') return;
  const card = event.target && event.target.closest ? event.target.closest('.gt-card') : null;
  if (!card) return;
  const willOpen = card.getAttribute('data-state') !== 'active';
  for (let i = 0; i < cards.length; i++) {
    cards[i].setAttribute('data-state', cards[i] === card && willOpen ? 'active' : 'inactive');
  }
}

function tick() {
  if (!root || !root.isConnected) bind();
  requestAnimationFrame(tick);
}

window.addEventListener('resize', updateSize);
requestAnimationFrame(tick);
})();

/* ---- certs marquee ---- */
(function () {
  var root = document;

  // 이미지 안 올린 칸(빈 값 / 아임웹 회색 플레이스홀더)은 빼기
  function isEmptyImg(img) {
    var s = img.getAttribute('src') || '';
    return !s.trim() || s.indexOf('data:image/svg+xml') === 0;
  }

  function whenLoaded(imgs, cb) {
    var left = imgs.length;
    if (!left) return cb();
    imgs.forEach(function (img) {
      if (img.complete && img.naturalWidth) { if (--left === 0) cb(); return; }
      var done = function () { if (--left === 0) cb(); };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  function setupRow(row, speed) {
    var track = row.querySelector('.gn-mq__track');
    var group = track && track.querySelector('.gn-mq__group');
    if (!group) return;

    if (!group.children.length) { row.style.display = 'none'; return; }

    // blob: 이미지 깨짐 방지 → 문자열 복제 말고 cloneNode 사용
    var base = group.cloneNode(true);
    var lastW = 0;

    function build() {
      var cw = row.clientWidth;
      if (!cw || cw === lastW) return;
      lastW = cw;

      while (track.firstChild) track.removeChild(track.firstChild);
      var first = base.cloneNode(true);
      track.appendChild(first);
      var gw = first.getBoundingClientRect().width;
      if (!gw) return;

      // 화면 폭을 채울 만큼 반복한 "한 세트"를 만들고, 똑같은 세트를 한 번 더 붙여서 -50% 이동
      var n = Math.max(1, Math.ceil(cw / gw));
      var total = n * 2;
      for (var i = 1; i < total; i++) {
        var c = base.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        track.appendChild(c);
      }
      track.style.setProperty('--gn-dur', ((gw * n) / speed).toFixed(2) + 's');
    }

    whenLoaded(Array.prototype.slice.call(group.querySelectorAll('img')), function () {
      build();
      var t;
      var onResize = function () { clearTimeout(t); t = setTimeout(build, 150); };
      if (window.ResizeObserver) new ResizeObserver(onResize).observe(row);
      else window.addEventListener('resize', onResize);
    });
  }

  function init(w) {
    if (w.getAttribute('data-ready')) return;
    w.setAttribute('data-ready', '1');
    var speed = parseFloat(w.getAttribute('data-speed'));
    if (!(speed > 0)) speed = 25;

    // 등록한 로고를 반으로 나눠 윗줄 / 아랫줄에 배치 (홀수면 윗줄이 하나 더)
    var src = w.querySelector('.gn-mq__source');
    var items = src ? Array.prototype.slice.call(src.children).filter(function (li) {
      var img = li.querySelector('img');
      return img && !isEmptyImg(img);
    }) : [];
    var groups = w.querySelectorAll('.gn-mq__group');
    var half = items.length > 1 ? Math.ceil(items.length / 2) : items.length;
    items.forEach(function (li, i) {
      var c = li.cloneNode(true);
      var im = c.querySelector('img');
      // 플랫폼이 붙이는 width/height 속성·인라인 크기 제거 → CSS 높이로 통일
      im.removeAttribute('width'); im.removeAttribute('height'); im.removeAttribute('style');
      groups[i < half ? 0 : 1].appendChild(c);
    });
    Array.prototype.slice.call(w.querySelectorAll('.gn-mq__row')).forEach(function (row) {
      setupRow(row, speed);
    });
  }

  Array.prototype.slice.call(root.querySelectorAll('.gn-mq')).forEach(init);
})();

/* ---- stats roll + cta fill ---- */

(function () {
  var DURATION = 2000;   // 굴러가는 시간(ms)
  var STAGGER = 60;      // 숫자 안에서 자리마다 출발 간격(ms, 왼쪽→오른쪽)
  var THRESHOLD = 0.4;   // 섹션이 40% 보이면 시작
  var EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function span(cls, text) {
    var s = document.createElement('span');
    s.className = cls;
    if (text != null) s.textContent = text;
    return s;
  }

  // "500,000" → 자리마다 0~9가 세로로 쌓인 띠를 만들고, 띠를 위로 밀어 최종 숫자에 멈추게 함
  function build(el) {
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';

    var wrap = span('gn-roll');
    wrap.setAttribute('aria-hidden', 'true');
    var cols = [];

    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (/\d/.test(c)) {
        var d = +c;
        var len = 10 + d + 1;                    // 모든 자리가 한 바퀴 돌고 최종 숫자에 멈춤 → 움직임이 가지런함
        var col = span('gn-roll__col');
        var strip = span('gn-roll__strip');
        for (var k = 0; k < len; k++) strip.appendChild(span('gn-roll__digit', String(k % 10)));
        col.appendChild(strip);
        wrap.appendChild(col);
        cols.push({ strip: strip, shift: (len - 1) / len * 100 });
      } else {
        wrap.appendChild(span('gn-roll__char', c));
      }
    }
    el.appendChild(wrap);
    return cols;
  }

  function play(cols) {
    cols.forEach(function (c, i) {
      c.strip.style.transition = 'transform ' + DURATION + 'ms ' + EASING + ' ' + (i * STAGGER) + 'ms';
      c.strip.style.transform = 'translate3d(0, -' + c.shift + '%, 0)';
    });
  }

  function init(section) {
    if (section.__gnInit) return;
    section.__gnInit = true;
    // 모션 줄이기 설정 / 구형 브라우저 → 최종 숫자 그대로 노출
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    // 숫자별로 자리 목록을 따로 보관 → 네 숫자가 동시에 출발
    var groups = Array.prototype.map.call(section.querySelectorAll('.gn-stats__num'), build);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          io.disconnect();
          // 초기 위치(0)가 먼저 그려진 뒤 출발하도록 두 프레임 대기
          requestAnimationFrame(function () { requestAnimationFrame(function () { groups.forEach(play); }); });
        }
      });
    }, { threshold: THRESHOLD });
    io.observe(section);
  }

  function boot() {
    document.querySelectorAll('[data-gn-stats]').forEach(init);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

;

(function () {
  /* ---------- 설정 ---------- */
  var PIN_LENGTH = 1.5;  // 화면 고정 구간 길이 (화면 높이의 배수, 1.5 = 화면 1.5개만큼 스크롤)
  var FILL_END = 0.85;   // 고정 구간 중 85% 지점에서 다 차오르고, 나머지는 꽉 찬 상태로 잠깐 머묾
  var SPREAD = 2;        // 동시에 차오르는 글자 수 (1 = 딱 한 글자씩)

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function split(title) {
    var chars = [];
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
    title.querySelectorAll('.gn-cta__line').forEach(function (line) {
      var words = line.textContent.trim().split(/\s+/);
      line.textContent = '';
      line.setAttribute('aria-hidden', 'true');
      words.forEach(function (word, wi) {
        if (wi > 0) line.appendChild(document.createTextNode(' '));
        var w = document.createElement('span');
        w.className = 'gn-cta__word';
        Array.from(word).forEach(function (ch) {
          var c = document.createElement('span');
          c.className = 'gn-cta__ch';
          c.textContent = ch;
          c.setAttribute('data-ch', ch);
          w.appendChild(c);
          chars.push(c);
        });
        line.appendChild(w);
      });
    });
    return chars;
  }

  function paint(chars, p) {
    var t = p * (chars.length + SPREAD - 1);
    for (var i = 0; i < chars.length; i++) {
      var f = Math.min(Math.max((t - i) / SPREAD, 0), 1);
      chars[i].style.setProperty('--f', f.toFixed(3));
    }
  }

  // 상위 요소에 overflow 가 걸려 있으면 sticky 가 동작하지 않으므로 확인
  function stickyBlocked(el) {
    var node = el.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      var cs = getComputedStyle(node);
      var ov = cs.overflow + cs.overflowX + cs.overflowY;
      if (/hidden|auto|scroll/.test(ov)) return true;
      node = node.parentElement;
    }
    return false;
  }

  function init(section) {
    if (section.__gnInit) return;
    section.__gnInit = true;

    var stage = section.querySelector('.gn-cta__stage');
    var chars = split(section.querySelector('.gn-cta__title'));

    if (reduceMotion) { paint(chars, 1); return; }   // 고정·애니메이션 없이 완성 상태로

    section.style.height = ((1 + PIN_LENGTH) * 100) + 'vh';
    var jsPin = stickyBlocked(section);
    if (jsPin) section.classList.add('is-js-pin');

    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      var rect = section.getBoundingClientRect();
      var range = section.offsetHeight - vh;
      var scrolled = Math.min(Math.max(-rect.top, 0), range);

      if (jsPin) stage.style.transform = 'translate3d(0,' + scrolled + 'px,0)';
      paint(chars, Math.min(scrolled / (range * FILL_END), 1));
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  function boot() { document.querySelectorAll('[data-gn-cta]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

;


/* ---- scroll reveal (imweb snippet, targets [data-reveal]) ---- */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.setProperty('--sr-delay', Math.min(n++ * 0.12, 0.6) + 's');
      e.target.classList.add('sr-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  function init() {
    document.documentElement.classList.add('sr-on');
    [].slice.call(document.querySelectorAll('[data-reveal]')).forEach(function (el) {
      el.classList.add('sr'); el.setAttribute('data-sr', 'up'); io.observe(el);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* services.html — imweb 위젯 스크립트 이식 (히어로 확대 · 사업영역 타일 탭) */
(function(){
const ROOT_SELECTOR = '.gs-wrap';
const MOBILE_MAX_WIDTH = 768;
const TABLET_MAX_WIDTH = 1280;
const STICKY_TOLERANCE = 2;

// 스크롤 진행 구간 (0~1): 앞부분에서 확장, 나머지는 확장된 화면 유지
const PHASE_EXPAND = [0, 0.7];

let root = null;
let stage = null;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const segment = (p, range) => clamp((p - range[0]) / (range[1] - range[0]), 0, 1);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const sizeObserver = new ResizeObserver(updateSize);

function bind() {
  root = document.querySelector(ROOT_SELECTOR);
  if (!root) return false;
  stage = root.querySelector('.gs-stage');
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

function setVar(name, value) {
  root.style.setProperty(name, value.toFixed(4));
}

// 상위 섹션의 overflow 때문에 sticky가 풀리면 transform 고정으로 전환
function syncPin(offset, distance) {
  if (root.getAttribute('data-pin') === 'js') {
    setVar('--gs-y', offset);
    return;
  }
  if (offset <= 0 || offset >= distance) return;
  if (Math.abs(stage.getBoundingClientRect().top) <= STICKY_TOLERANCE) return;
  root.setAttribute('data-pin', 'js');
  setVar('--gs-y', offset);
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
  setVar('--gs-e', easeInOut(segment(p, PHASE_EXPAND)));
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
/* 헤더 겹침: 히어로(.gs-wrap)가 헤더 뒤를 지나는 동안 투명, 이미지(.gs-box)가 헤더 뒤까지 올라오면 흰 글씨 (imweb updateOver 이식) */
(function(){
  var h=document.getElementById('siteHeader'); if(!h) return;
  var t=document.querySelector('.gs-wrap'), ticking=false;
  function update(){
    var hb=h.offsetHeight, over=false, light=false;
    if(t){
      var r=t.getBoundingClientRect();
      if(r.height>0 && r.top<hb-1 && r.bottom>hb){
        over=true;
        var m=t.querySelector('.gs-box');
        if(!m || m.getBoundingClientRect().top<hb) light=true;
      }
    }
    h.classList.toggle('sv-over',over);
    h.classList.toggle('sv-light',light);
  }
  function tick(){ if(ticking) return; ticking=true; requestAnimationFrame(function(){ticking=false;update();}); }
  window.addEventListener('scroll',tick,{passive:true});
  window.addEventListener('resize',tick);
  window.addEventListener('load',update);
  update();
})();

/* 스크롤 등장 연출 (imweb 리빌 스크립트 이식) */
(function () {
  /* ---------- 설정 ---------- */
  var CFG = {
    targets: '.sv-text, .sv-widget, .sv-pad',       // 기본 대상: 본문 위젯
    exclude: 'header, #doz_header, #doz_header_wrap, ._fixed_header, footer, #doz_footer, .sr-off, [data-reveal-off]',
    dir: 'up',          // 기본 방향: up | down | left | right | zoom | fade
    stagger: 0.12,      // 같이 들어온 요소 간 간격(초)
    maxStagger: 0.6,    // 최대 딜레이
    threshold: 0,       // 요소 윗부분이 화면 아래 12% 지점에 닿으면 시작 (긴 요소도 OK)
    once: true          // false면 위로 스크롤 시 다시 숨겨짐
  };

  if (!('IntersectionObserver' in window)) return;
  // 아임웹 에디터(관리자) 화면에서는 끄기
  if (/^\/admin/.test(location.pathname) || window.self !== window.top) return;

  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      var el = e.target;
      if (e.isIntersecting) {
        var d = el.getAttribute('data-reveal-delay');
        var delay = d != null ? parseFloat(d) : Math.min(n++ * CFG.stagger, CFG.maxStagger);
        el.style.setProperty('--sr-delay', delay + 's');
        el.classList.add('sr-in');
        if (CFG.once) io.unobserve(el);
      } else if (!CFG.once) {
        el.classList.remove('sr-in');
      }
    });
  }, { threshold: CFG.threshold, rootMargin: '0px 0px -12% 0px' });

  function prep(el, dir) {
    if (el.__sr) return;
    el.__sr = true;
    if (dir === 'none') return;
    el.classList.add('sr');
    el.setAttribute('data-sr', dir || CFG.dir);
    io.observe(el);
  }

  function scan() {
    // 1) 커스텀 위젯 안에서 data-reveal 달아둔 요소들
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      if (el.closest(CFG.exclude)) return;
      prep(el, el.getAttribute('data-reveal'));
    });

    // 2) 일반 위젯 전체
    document.querySelectorAll(CFG.targets).forEach(function (w) {
      if (w.__sr) return;
      if (w.closest(CFG.exclude)) return;
      if (w.parentElement && w.parentElement.closest(CFG.targets)) return; // 중첩 위젯은 바깥만
      if (w.querySelector('[data-reveal], [data-reveal-off]')) return;     // 내부에서 직접 지정했으면 통째 X
      if (w.offsetHeight > window.innerHeight * 1.5) return;               // 스크롤 연출용 긴 섹션(sticky 등)은 건드리지 않음
      prep(w, w.getAttribute('data-reveal'));
    });
  }

  function init() {
    document.documentElement.classList.add('sr-on');
    scan();
    // 커스텀 위젯처럼 늦게 렌더되는 요소도 잡기
    var t;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(scan, 120);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

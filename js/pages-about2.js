/* about.html — imweb 위젯 동작 이식: 히어로 확대(gs-wrap) · 경영이념(gn-phil) · 로고 등장(gn-logos) · 헤더 투명 */
(function () {
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  /* imweb은 768~1024px에서 body를 0.85배 축소해서 보여줌 → 정적 섹션에 같은 배율 적용 */
  var setZoom = function () {
    var w = window.innerWidth;
    document.documentElement.style.setProperty('--abz', (w >= 768 && w <= 1024 ? 0.85 : 1).toFixed(2));
  };
  setZoom(); window.addEventListener('resize', setZoom);
  var hdr = document.getElementById('siteHeader');
  var clearFns = [];
  function syncHeader() {
    if (!hdr) return;
    var hb = hdr.offsetHeight, on = clearFns.some(function (f) { return f(hb); });
    hdr.classList.toggle('is-clear', on);
  }

  /* ---------- hero ---------- */
  var gs = document.querySelector('.gs-wrap');
  if (gs) {
    var stage = gs.querySelector('.gs-stage'), box = gs.querySelector('.gs-box');
    var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var setVar = function (n, v) { gs.style.setProperty(n, v.toFixed(4)); };
    var upSize = function () {
      var w = gs.offsetWidth, s = w <= 768 ? 'mobile' : w <= 1280 ? 'tablet' : 'pc';
      if (gs.getAttribute('data-size') !== s) gs.setAttribute('data-size', s);
    };
    new ResizeObserver(upSize).observe(gs); upSize();
    var renderGs = function () {
      var vh = window.innerHeight, r = gs.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var sh = stage.offsetHeight || vh, dist = Math.max(r.height - sh, 0), off = clamp(-r.top, 0, dist);
      var p = dist > 0 ? off / dist : 1;
      if (gs.getAttribute('data-pin') === 'js') setVar('--gs-y', off);
      else if (off > 0 && off < dist && Math.abs(stage.getBoundingClientRect().top) > 2) { gs.setAttribute('data-pin', 'js'); setVar('--gs-y', off); }
      setVar('--gs-e', ease(seg(p, 0, 0.7)));
    };
    (function tick() { renderGs(); requestAnimationFrame(tick); })();
    clearFns.push(function (hb) {
      var r = gs.getBoundingClientRect();
      return r.top < hb - 1 && r.bottom > hb && box.getBoundingClientRect().top < hb;
    });
  }

  /* ---------- philosophy ---------- */
  var phil = document.querySelector('.gn-phil');
  if (phil) {
    var GROW_END = 0.2, STEPS_FROM = 0.3;
    var pst = phil.querySelector('.gn-phil__stage'), slot = phil.querySelector('.gn-phil__slot'), media = phil.querySelector('.gn-phil__media');
    var items = [].slice.call(phil.querySelectorAll('.gn-phil__item')), feats = phil.querySelector('.gn-phil__feats');
    items.forEach(function (it, k) {
      it.querySelector('.gn-phil__no').textContent = (k < 9 ? '0' : '') + (k + 1);
      if (it.getAttribute('data-type') === 'icons' && feats) {
        var c = feats.cloneNode(true); c.removeAttribute('hidden');
        it.querySelector('.gn-phil__feat-slot').appendChild(c);
      }
    });
    var cur = -1;
    var tickPhil = function () {
      var r = phil.getBoundingClientRect(), vh = window.innerHeight, range = r.height - vh;
      var prog = range > 0 ? clamp(-r.top / range, 0, 1) : 0;
      var g = pst.getBoundingClientRect(), s = slot.getBoundingClientRect();
      var W = g.width, H = g.height, sl = s.left - g.left, stp = s.top - g.top;
      var t = clamp(prog / GROW_END, 0, 1), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      media.style.left = lerp(sl, 0, e) + 'px';
      media.style.top = lerp(stp, 0, e) + 'px';
      media.style.width = lerp(s.width, W, e) + 'px';
      media.style.height = lerp(s.height, H + 1, e) + 'px';
      media.style.setProperty('--e', e.toFixed(3));
      phil.style.setProperty('--ph', clamp((prog - GROW_END) / (STEPS_FROM - GROW_END), 0, 1).toFixed(3));
      var i = Math.floor(clamp((prog - STEPS_FROM) / (1 - STEPS_FROM), 0, 0.999) * items.length);
      if (i !== cur) {
        cur = i; phil.style.setProperty('--i', cur);
        items.forEach(function (el, k) { el.classList.toggle('is-active', k === cur); });
      }
    };
    var raf = 0, req = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; tickPhil(); syncHeader(); }); };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    window.addEventListener('load', req);
    new ResizeObserver(req).observe(pst);
    tickPhil();
    var panel = phil.querySelector('.gn-phil__panel');
    clearFns.push(function (hb) {
      var r = phil.getBoundingClientRect();
      if (!(r.top < hb - 1 && r.bottom > hb)) return false;
      var q = panel.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      var visW = Math.min(q.right, vw) - Math.max(q.left, 0);
      if (q.height > 0 && visW > 1 && q.top < hb && q.bottom > 0) return false;   // 흰 패널이 헤더 영역에 들어오면 흰 헤더
      return media.getBoundingClientRect().top < hb;
    });
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('load', syncHeader);
  syncHeader();

  /* ---------- logos fly-in ---------- */
  var logos = document.querySelector('.gn-logos');
  if (logos && 'IntersectionObserver' in window) {
    var cols = window.innerWidth <= 768 ? 2 : window.innerWidth <= 1024 ? 3 : 5;
    [].slice.call(logos.querySelectorAll('.gn-logos__grid')).forEach(function (grid) {
      [].slice.call(grid.children).forEach(function (el, i) {
        el.style.setProperty('--fd', ((i % cols) * 70 + Math.floor(i / cols) * 50) + 'ms');
      });
    });
    logos.classList.add('is-js');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    [].slice.call(logos.querySelectorAll('[data-lfly]')).forEach(function (el) { io.observe(el); });
  }
})();

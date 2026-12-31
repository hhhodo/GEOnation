/* products.html — imweb /product 동작 재현 (히어로 확대, KPI 롤링, 슬로건 차오름) */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.getElementById('siteHeader');
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };

  // sticky 가 막히는지(상위 overflow) 확인
  function stickyBlocked(el) {
    var n = el.parentElement;
    while (n && n !== document.body && n !== document.documentElement) {
      var cs = getComputedStyle(n);
      if (/hidden|auto|scroll/.test(cs.overflow + cs.overflowX + cs.overflowY)) return true;
      n = n.parentElement;
    }
    return false;
  }

  /* ---------- 히어로: 라운드 카드 -> 전체 화면 (imweb gs-wrap) ---------- */
  (function () {
    var wrap = document.querySelector('[data-pp-hero]');
    if (!wrap) return;
    var stage = wrap.querySelector('.pp-hero__stage');
    var box = wrap.querySelector('.pp-hero__box');
    var jsPin = stickyBlocked(wrap);
    if (jsPin) wrap.classList.add('is-js-pin');
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var ticking = false;
    function update() {
      ticking = false;
      var r = wrap.getBoundingClientRect();
      var vh = window.innerHeight;
      var range = Math.max(r.height - vh, 1);
      var scrolled = clamp(-r.top, 0, range);
      var e = reduce ? 1 : ease(clamp(scrolled / range / 0.7, 0, 1));
      wrap.style.setProperty('--gs-e', e.toFixed(4));
      if (jsPin) wrap.style.setProperty('--gs-y', scrolled.toFixed(1));
      if (header) {                                   // 이미지가 헤더 뒤까지 올라오면 투명 + 흰 글씨
        var hb = header.offsetHeight;
        var bt = box.getBoundingClientRect().top;
        header.classList.toggle('is-clear', r.top < hb - 1 && r.bottom > hb && bt < hb);
      }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', update);
    update();
  })();

  /* ---------- KPI: 슬롯머신 롤링 ---------- */
  (function () {
    var DURATION = 2000, STAGGER = 60, THRESHOLD = 0.4, EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';
    function span(cls, text) { var s = document.createElement('span'); s.className = cls; if (text != null) s.textContent = text; return s; }
    function build(el) {
      var text = el.textContent.trim();
      el.setAttribute('aria-label', text);
      el.textContent = '';
      var wrap = span('pp-roll');
      wrap.setAttribute('aria-hidden', 'true');
      var cols = [];
      for (var i = 0; i < text.length; i++) {
        var c = text.charAt(i);
        if (/\d/.test(c)) {
          var d = +c, len = 10 + d + 1;
          var col = span('pp-roll__col'), strip = span('pp-roll__strip');
          for (var k = 0; k < len; k++) strip.appendChild(span('pp-roll__digit', String(k % 10)));
          col.appendChild(strip);
          wrap.appendChild(col);
          cols.push({ strip: strip, shift: (len - 1) / len * 100 });
        } else wrap.appendChild(span('pp-roll__char', c));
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
    document.querySelectorAll('[data-pp-kpi]').forEach(function (section) {
      if (reduce || !('IntersectionObserver' in window)) return;
      var groups = Array.prototype.map.call(section.querySelectorAll('.pp-kpi__num'), build);
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(function () { requestAnimationFrame(function () { groups.forEach(play); }); });
      }, { threshold: THRESHOLD });
      io.observe(section);
    });
  })();

  /* ---------- 슬로건: 글자가 하나씩 차오름 ---------- */
  (function () {
    var PIN_LENGTH = 1.5, FILL_END = 0.85, SPREAD = 2;
    function split(title) {
      var chars = [];
      title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
      title.querySelectorAll('.pp-slogan__line').forEach(function (line) {
        var words = line.textContent.trim().split(/\s+/);
        line.textContent = '';
        line.setAttribute('aria-hidden', 'true');
        words.forEach(function (word, wi) {
          if (wi > 0) line.appendChild(document.createTextNode(' '));
          var w = document.createElement('span');
          w.className = 'pp-slogan__word';
          Array.from(word).forEach(function (ch) {
            var c = document.createElement('span');
            c.className = 'pp-slogan__ch';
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
      for (var i = 0; i < chars.length; i++) chars[i].style.setProperty('--f', clamp((t - i) / SPREAD, 0, 1).toFixed(3));
    }
    document.querySelectorAll('[data-pp-slogan]').forEach(function (section) {
      var stage = section.querySelector('.pp-slogan__stage');
      var chars = split(section.querySelector('.pp-slogan__title'));
      if (reduce) { paint(chars, 1); return; }
      section.style.height = ((1 + PIN_LENGTH) * 100) + 'vh';
      var jsPin = stickyBlocked(section);
      if (jsPin) section.classList.add('is-js-pin');
      var ticking = false;
      function update() {
        ticking = false;
        var vh = window.innerHeight;
        var rect = section.getBoundingClientRect();
        var range = section.offsetHeight - vh;
        var scrolled = clamp(-rect.top, 0, range);
        if (jsPin) stage.style.transform = 'translate3d(0,' + scrolled + 'px,0)';
        paint(chars, Math.min(scrolled / (range * FILL_END), 1));
      }
      function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();
    });
  })();
})();

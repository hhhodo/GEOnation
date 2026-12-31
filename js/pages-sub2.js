/* certificates / location — imweb 히어로(라운드 카드 → 전체화면) 스크롤 연동 */
(function () {
  var wrap = document.querySelector('.gs-wrap');
  if (!wrap) return;
  var header = document.getElementById('siteHeader');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var size = function () {                                       // imweb: 컨테이너 폭 기준 pc / tablet / mobile
    var w = wrap.clientWidth;
    return w <= 767 ? 'mobile' : (w <= 1280 ? 'tablet' : 'pc');
  };
  var tick = function () {
    var r = wrap.getBoundingClientRect();
    var vh = window.innerHeight;
    var t = clamp(-r.top / (vh * 1.05), 0, 1);                   // 250vh 중 앞 구간(= 1.05 × 화면높이)에서 확대
    var e = reduce ? 1 : (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // easeInOutCubic
    wrap.style.setProperty('--gs-e', e.toFixed(4));
    if (header) {                                                // 이미지가 화면을 채우는 동안 GNB 투명 + 흰 글씨
      var clear = e > 0.98 && r.top <= 1 && r.bottom > header.offsetHeight;
      header.classList.toggle('is-clear', clear);
    }
  };
  var raf = 0;
  var on = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; tick(); }); };
  var resize = function () { wrap.setAttribute('data-size', size()); tick(); };
  window.addEventListener('scroll', on, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('load', resize);
  resize();
})();

/* 아임웹 GCM 헤더 동작: 언어 드롭다운, 모바일 메뉴, 홈 최상단 투명/흰 글씨 */
(function () {
  var h = document.getElementById('siteHeader'), d = document.getElementById('gch-drawer');
  if (!h) return;
  var root = document.documentElement, home = h.hasAttribute('data-overlay');
  function update() {
    var top = (window.pageYOffset || 0) <= 10;
    var clear = h.classList.contains('is-clear');
    var on = clear || (home && top);
    h.classList.toggle('is-over', on);
    h.classList.toggle('is-light', on);
    h.classList.toggle('is-scrolled', !top);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('load', update);
  new MutationObserver(update).observe(h, { attributes: true, attributeFilter: ['class'] });
  update();

  var lang = h.querySelector('.gch__lang');
  h.querySelector('.gch__lang-btn').addEventListener('click', function (e) { e.stopPropagation(); lang.classList.toggle('is-open'); });
  document.addEventListener('click', function () { lang.classList.remove('is-open'); });

  var burger = h.querySelector('.gch__burger');
  function setOpen(o) {
    h.classList.toggle('is-open', o); d.classList.toggle('is-open', o); root.classList.toggle('gch-menu-open', o);
    burger.setAttribute('aria-label', o ? '메뉴 닫기' : '메뉴 열기');
  }
  burger.addEventListener('click', function () { setOpen(!h.classList.contains('is-open')); });
  d.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1024) setOpen(false); });
})();

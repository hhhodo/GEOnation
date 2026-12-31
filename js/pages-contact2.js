(function () {
  /* ---------- HERO: imweb gs-wrap 진행값(--gs-e) ---------- */
  var hero = document.querySelector('[data-ct-hero]');
  if (hero) {
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var sizeOf = function (w) { return w <= 760 ? 'mobile' : (w <= 1280 ? 'tablet' : 'pc'); };
    var tick = function () {
      var vh = window.innerHeight, range = hero.offsetHeight - vh;
      var top = hero.getBoundingClientRect().top;
      var p = range > 0 ? Math.min(1, Math.max(0, -top / range)) : 0;
      var e = ease(Math.min(1, p / 0.7));
      hero.style.setProperty('--gs-e', e.toFixed(4));
      var s = sizeOf(window.innerWidth);
      if (hero.getAttribute('data-size') !== s) hero.setAttribute('data-size', s);
    };
    var raf = 0;
    var queue = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; tick(); }); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    tick();
  }

  /* ---------- 폼 ---------- */
  var form = document.querySelector('[data-ct-form]');
  if (!form) return;
  var modal = document.querySelector('[data-ct-modal]');
  var msg = modal.querySelector('[data-ct-msg]');
  var okBtn = modal.querySelector('[data-ct-ok]');
  var submit = document.querySelector('[data-ct-submit]');
  var onClose = null;
  var show = function (text, cb) { msg.textContent = text; onClose = cb || null; modal.hidden = false; okBtn.focus(); };
  var hide = function () { modal.hidden = true; var cb = onClose; onClose = null; if (cb) cb(); };
  okBtn.addEventListener('click', hide);
  modal.addEventListener('click', function (e) { if (e.target === modal) hide(); });
  document.addEventListener('keydown', function (e) { if (!modal.hidden && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); hide(); } });

  var file = form.querySelector('[data-file]');
  var list = form.querySelector('[data-file-list]');
  var nameEl = form.querySelector('[data-file-name]');
  var sizeEl = form.querySelector('[data-file-size]');
  var fmt = function (n) { return n < 1024 ? n + (n === 1 ? ' Byte' : ' Bytes') : (n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB'); };
  file.addEventListener('change', function () {
    var f = file.files && file.files[0];
    nameEl.textContent = f ? f.name : '';
    sizeEl.textContent = f ? '(' + fmt(f.size) + ')' : '';
    list.hidden = !f;
  });
  form.querySelector('[data-file-remove]').addEventListener('click', function () { file.value = ''; nameEl.textContent = ''; sizeEl.textContent = ''; list.hidden = true; });

  var send = function () {
    var f = form.elements;
    var body = ['업체명: ' + f.company.value, '담당자(직급): ' + f.name.value, '이메일: ' + f.email.value, '연락처: ' + f.phone.value, '', '[문의내용]', f.message.value].join('\n');
    var url = 'mailto:' + form.getAttribute('data-mail-to') + '?subject=' + encodeURIComponent('[홈페이지 문의] ' + f.subject.value) + '&body=' + encodeURIComponent(body);
    show('정상적으로 접수되었습니다', function () {
      form.reset(); list.hidden = true; nameEl.textContent = ''; sizeEl.textContent = '';
    });
    window.location.href = url;
  };
  var run = function () {
    var reqs = [].slice.call(form.querySelectorAll('[data-req]'));
    for (var i = 0; i < reqs.length; i++) {
      if (!reqs[i].value.trim()) return show('필수 항목을 입력하여 주시기 바랍니다.', function () { reqs[i].focus(); });
    }
    var em = form.elements.email;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) return show('이메일을 정확히 입력하세요', function () { em.focus(); });
    if (!form.elements.agree.checked) return show('개인정보 수집 및 이용에 동의하여 주시기 바랍니다.');
    send();
  };
  submit.addEventListener('click', run);
  form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
})();

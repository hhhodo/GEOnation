(function () {
  var form = document.querySelector('[data-mailto]');
  if (!form) return;
  var file = form.querySelector('#f-file');
  var pick = form.querySelector('[data-file-pick]');
  var nameEl = form.querySelector('[data-file-name]');
  var rm = form.querySelector('[data-file-remove]');
  pick.addEventListener('click', function () { file.click(); });
  file.addEventListener('change', function () {
    var f = file.files && file.files[0];
    nameEl.textContent = f ? f.name : '';
    rm.hidden = !f;
  });
  rm.addEventListener('click', function () { file.value = ''; nameEl.textContent = ''; rm.hidden = true; });
  var done = document.querySelector('[data-done]');
  form.addEventListener('submit', function () {
    if (form.checkValidity() && done) { done.hidden = false; done.querySelector('[data-done-ok]').focus(); }
  });
  if (done) done.querySelector('[data-done-ok]').addEventListener('click', function () { done.hidden = true; form.reset(); nameEl.textContent = ''; rm.hidden = true; });
})();

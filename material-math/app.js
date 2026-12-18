/* Recalculates a calculator whenever one of its inputs changes. */
(function () {
  'use strict';
  var MAX = 1000000;
  document.querySelectorAll('form[data-calc]').forEach(function (form) {
    var calc = window.MM.bySlug[form.dataset.calc];
    var out = document.getElementById(form.dataset.out);
    if (!calc || !out) return;

    // Screen readers hear only the headline, once typing pauses, not the whole table per keystroke.
    var status = document.createElement('p');
    status.className = 'sr';
    status.setAttribute('role', 'status');
    out.parentNode.insertBefore(status, out.nextSibling);
    var timer;
    function announce(text) {
      clearTimeout(timer);
      timer = setTimeout(function () { status.textContent = text; }, 700);
    }

    function run(e) {
      var v = {}, ok = true;
      calc.inputs.forEach(function (i) {
        // Not form.elements[id]: an input named "length" is shadowed by the collection's own length.
        var el = form.querySelector('[name="' + i.id + '"]');
        var n = parseFloat(el.value);
        var good = n > 0 && isFinite(n) && n <= MAX;
        if (good) el.removeAttribute('aria-invalid'); else { el.setAttribute('aria-invalid', 'true'); ok = false; }
        v[i.id] = n;
      });
      if (!ok) {
        out.innerHTML = '<p class="alt">Enter a number above zero, up to 1,000,000, in every field.</p>';
        if (e && e.type !== 'pageshow') announce('Enter a number above zero in every field.');
        return;
      }
      var res = calc.compute(v);
      out.innerHTML = window.MM.render(res);
      if (e && e.type !== 'pageshow') announce(res.head + (res.alt ? ', ' + res.alt : ''));
    }
    form.addEventListener('input', run);
    form.addEventListener('submit', function (e) { e.preventDefault(); run(e); });
    // Browsers restore typed values on Back and reload without firing "input".
    window.addEventListener('pageshow', run);
  });
})();

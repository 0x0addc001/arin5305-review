/* Render the TeX we kept in data-math spans with KaTeX (no auto-render: we know
   exactly which nodes are maths, so nothing is missed). */
(function () {
  function texOf(el) {
    var t = el.textContent.trim();
    t = t.replace(/^\\\(/, '').replace(/\\\)$/, '');
    t = t.replace(/^\\\[/, '').replace(/\\\]$/, '');
    return t.trim();
  }

  function run() {
    if (typeof katex === 'undefined') return;
    Array.prototype.forEach.call(
      document.querySelectorAll('.math-inline, .math-display'),
      function (el) {
        if (el.getAttribute('data-katex-done')) return;
        var tex = texOf(el);
        if (!tex) return;
        try {
          katex.render(tex, el, {
            displayMode: el.classList.contains('math-display'),
            throwOnError: false,
            strict: 'ignore'
          });
          el.setAttribute('data-katex-done', '1');
        } catch (e) { /* keep the raw TeX visible */ }
      }
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
  window.renderMathAll = run;
})();

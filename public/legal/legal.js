// Completa nombre, correo y fecha en las páginas legales. Si falta un dato, lo deja marcado para que se note.
(function () {
  var d = window.EASY_LEGAL || {};
  document.querySelectorAll('[data-f]').forEach(function (el) {
    var k = el.getAttribute('data-f'), v = d[k];
    if (v) {
      if (k === 'email') { var a = document.createElement('a'); a.href = 'mailto:' + v; a.textContent = v; el.replaceChildren(a); }
      else el.textContent = v;
      el.classList.remove('pend');
    }
  });
})();

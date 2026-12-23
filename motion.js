/* FindDO — camada de movimento da página inicial.
   Tudo aqui é decorativo: se o JavaScript falhar, o site funciona igual.
   Quem pediu "reduzir movimento" no sistema recebe a versão estática. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var doc = document.documentElement;
  doc.classList.add('js');

  /* 1. barra de progresso da leitura */
  var bar = document.querySelector('.sprog');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (bar) {
        var max = doc.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
      }
      steps();
    });
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* 2. palavra que gira no topo */
  var words = ['um eletricista', 'uma manicure', 'um contador', 'uma diarista', 'um fotógrafo', 'um pedreiro', 'um professor de inglês', 'um mecânico', 'um banho e tosa', 'um DJ'];
  var rw = document.querySelector('.rw'), wi = 0;
  if (rw && !reduce) {
    setInterval(function () {
      if (document.hidden) return;
      rw.classList.add('out');
      setTimeout(function () {
        wi = (wi + 1) % words.length;
        rw.textContent = words[wi];
        rw.classList.remove('out'); rw.classList.add('in');
        void rw.offsetWidth; rw.classList.remove('in');
      }, 420);
    }, 2400);
  }

  /* 3. elementos entram ao rolar a página */
  var sel = '.shead, .acard, .grp, .benefits .b4 > div, .s4 > div, .plan, .psteps li, .echips li, .states li, .wl, details, .lgrid > div > *, .egrid > div > *, .wgrid > div > *';
  var items = Array.prototype.slice.call(document.querySelectorAll(sel));
  if ('IntersectionObserver' in window && !reduce) {
    var groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement, n = groups.get(p) || 0;
      groups.set(p, n + 1);
      el.style.setProperty('--d', Math.min(n, 6));
      el.classList.add('rv');
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* 4. números que contam ao aparecer */
  var nums = document.querySelectorAll('[data-count]');
  function fmt(el, v) { el.textContent = (el.dataset.pre || '') + v + (el.dataset.suf || ''); }
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, t0 = performance.now(), dur = 1200;
        if (!to) return fmt(el, 0);
        (function tick(t) {
          var k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
          fmt(el, Math.round(to * ease));
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { fmt(n, 0); cio.observe(n); });
  }

  /* 5. "como funciona": o celular troca de tela conforme o passo na tela */
  var scs = document.querySelectorAll('.scs .sc'),
      shots = document.querySelectorAll('.sticky .phone img'),
      dots = document.querySelectorAll('.dots li'), cur = -1;
  function steps() {
    if (!scs.length) return;
    var mid = innerHeight * 0.55, best = 0;
    scs.forEach(function (s, i) { if (s.getBoundingClientRect().top < mid) best = i; });
    if (best === cur) return; cur = best;
    scs.forEach(function (s, i) { s.classList.toggle('on', i === best); });
    shots.forEach(function (s, i) { s.classList.toggle('on', i === best); });
    dots.forEach(function (d, i) { d.classList.toggle('on', i === best); });
  }

  /* 6. efeitos de cursor (só com mouse): brilho nos cartões, celulares que acompanham, botões magnéticos */
  if (fine && !reduce) {
    document.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.grp, .acard, .s4 > div');
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });

    var hero = document.querySelector('.hero'), phones = document.querySelectorAll('.hphones .phone');
    if (hero && phones.length) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        phones.forEach(function (p, i) {
          var k = i ? 14 : 8;
          p.style.translate = (x * k) + 'px ' + (y * k) + 'px'; p.style.rotate = (x * (i ? 3 : -2)) + 'deg';
        });
      });
      hero.addEventListener('pointerleave', function () { phones.forEach(function (p) { p.style.translate = ''; p.style.rotate = ''; }); });
    }

    document.querySelectorAll('.btn.pri, .btn.dark').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.15) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.25) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }

  onScroll();
})();

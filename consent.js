/* FindDO — aviso de cookies + Google Analytics 4 (LGPD).
   Nada do Google é carregado antes de a pessoa tocar em "Aceitar".
   A escolha fica salva neste navegador; "Preferências de cookies" no rodapé reabre o aviso. */
(function () {
  'use strict';
  var GA_ID = 'G-G59YY2J6KM';                         // ex.: 'G-XXXXXXXXXX' — vazio = Analytics desligado e aviso escondido
  var KEY = 'finddo-cookies-v1';
  if (!/^G-[A-Z0-9]{4,}$/.test(GA_ID)) return;

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadGA() {
    if (window.__fdGA) return; window.__fdGA = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function banner() {
    if (document.getElementById('ckb')) return;
    var b = document.createElement('div');
    b.id = 'ckb'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Aviso de cookies');
    var p = document.createElement('p');
    p.textContent = 'Usamos cookies de estatística (Google Analytics) para entender como o site é usado e melhorar a FindDO. Você escolhe. ';
    var a = document.createElement('a'); a.href = '/privacidade/'; a.textContent = 'Saiba mais'; p.appendChild(a);
    var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'ok'; ok.textContent = 'Aceitar';
    var no = document.createElement('button'); no.type = 'button'; no.textContent = 'Recusar';
    var row = document.createElement('div'); row.appendChild(no); row.appendChild(ok);
    b.appendChild(p); b.appendChild(row);
    ok.addEventListener('click', function () { set('sim'); b.remove(); loadGA(); });
    no.addEventListener('click', function () { set('nao'); b.remove(); });
    document.body.appendChild(b);
  }

  var st = get();
  if (st === 'sim') loadGA(); else if (st !== 'nao') {
    if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
  }
  // link "Preferências de cookies" no rodapé
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('[data-cookies]');
    if (!l) return; e.preventDefault();
    try { localStorage.removeItem(KEY); } catch (er) {}
    banner();
  });
})();

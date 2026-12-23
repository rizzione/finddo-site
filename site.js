/* FindDO site: service finder + waiting list (Supabase, insert-only) */
(function () {
  // não deixar outro site exibir o FindDO dentro de um quadro (clickjacking)
  if (window.top !== window.self) { try { window.top.location.replace(window.location.href); } catch (e) { document.documentElement.style.display = 'none'; } return; }
  var SB = 'https://ojxmkynwvaendusfwvbw.supabase.co/rest/v1/waitlist';
  var KEY = 'sb_publishable_jk5vFTiGSpD97bvya1pdyA_eIjNrRqR';
  var $ = function (id) { return document.getElementById(id); };
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); };
  var wl = $('wl'), grid = $('ggrid');

  function setPapel(p) {
    if (!wl) return;
    var r = wl.querySelector('input[name=papel][value="' + p + '"]'); if (r) { r.checked = true; label(); }
  }
  function label() {
    var p = (wl.querySelector('input[name=papel]:checked') || {}).value;
    $('svl').textContent = p === 'profissional' ? 'Serviço que você oferece' : p === 'empresa' ? 'Serviço que sua empresa precisa' : 'Serviço que procura';
  }
  function toList(service, papel) {
    if (papel) setPapel(papel);
    if (service && wl) wl.servico.value = service;
    $('lista').scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () { wl && wl.nome.focus({ preventScroll: true }); }, 600);
  }

  // filter the service areas as the visitor types
  function filter(q) {
    var n = norm(q), any = false;
    grid.querySelectorAll('.grp').forEach(function (g) {
      var hit = false, gname = norm(g.dataset.g);
      g.querySelectorAll('button').forEach(function (b) {
        var m = n && (norm(b.dataset.s).indexOf(n) > -1 || gname.indexOf(n) > -1);
        b.classList.toggle('hit', !!m && norm(b.dataset.s).indexOf(n) > -1); if (m) hit = true;
      });
      g.hidden = !!n && !hit; if (hit || !n) any = true;
    });
    $('nores').hidden = !n || any; $('nq').textContent = q;
  }
  var q = $('q');
  if (q) {
    q.addEventListener('input', function () { filter(q.value); });
    $('find').addEventListener('submit', function (e) {
      e.preventDefault(); filter(q.value);
      var exact = grid.querySelector('button.hit');
      if (q.value.trim() && !exact) { toList(q.value.trim()); return; }
      $('servicos').scrollIntoView({ behavior: 'smooth' });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-s]');
    if (b && b.closest('.sugg')) { q.value = b.dataset.s; filter(q.value); $('servicos').scrollIntoView({ behavior: 'smooth' }); return; }
    if (b) { toList(b.dataset.s); return; }
    var a = e.target.closest('a[data-papel]'); if (a) { e.preventDefault(); toList('', a.dataset.papel); return; }
    if (e.target.id === 'nqa') { e.preventDefault(); toList(q.value.trim()); }
  });

  if (!wl) return;
  // links from area pages: /?s=Servico&p=profissional#lista
  try {
    var ps = new URLSearchParams(location.search);
    if (ps.get('p')) setPapel(ps.get('p'));
    if (ps.get('s')) wl.servico.value = ps.get('s').slice(0, 160);
  } catch (e) {}
  wl.addEventListener('change', function (e) { if (e.target.name === 'papel') label(); });
  wl.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('wlmsg'), f = wl, btn = f.querySelector('button[type=submit]');
    msg.className = 'msg';
    if (f.site.value) return;                      // bots fill hidden fields
    var nome = f.nome.value.trim(), contato = f.contato.value.trim(), cidade = f.cidade.value.trim();
    var ok = /\S+@\S+\.\S+/.test(contato) || contato.replace(/\D/g, '').length >= 10;
    if (nome.length < 2) { msg.textContent = 'Digite seu nome.'; f.nome.focus(); msg.classList.add('err'); return; }
    if (!ok) { msg.textContent = 'Digite um WhatsApp com DDD ou um e-mail válido.'; f.contato.focus(); msg.classList.add('err'); return; }
    if (!cidade) { msg.textContent = 'Digite sua cidade.'; f.cidade.focus(); msg.classList.add('err'); return; }
    if (!f.consent.checked) { msg.textContent = 'Marque a caixa de consentimento para entrar na lista.'; msg.classList.add('err'); return; }
    btn.disabled = true; btn.textContent = 'Enviando…';
    fetch(SB, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ papel: f.papel.value, nome: nome, contato: contato, cidade: cidade, servico: f.servico.value.trim() || null, consent: true, origem: 'site' })
    }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) {
        var code = (j && j.code) || '';
        if (code === '23505') { f.reset(); label(); msg.textContent = 'Você já está na lista com esse contato. Avisamos assim que a FindDO chegar à sua cidade.'; msg.classList.add('ok'); return 'done'; }
        if (code === '54000') { msg.textContent = 'Muita gente se cadastrando agora. Tente de novo em um minuto.'; msg.classList.add('err'); return 'done'; }
        if (code === '22023') { msg.textContent = 'Tire links e símbolos como < > do nome, da cidade ou do serviço e tente de novo.'; msg.classList.add('err'); return 'done'; }
        throw new Error(r.status);
      });
      return 'ok';
    }).then(function (st) {
      if (st === 'done') return;
      f.reset(); label();
      msg.textContent = 'Pronto, ' + nome.split(' ')[0] + '! Você está na lista. Avisamos assim que a FindDO chegar à sua cidade.'; msg.classList.add('ok');
    }).catch(function () {
      var body = 'Quero entrar na lista de espera da FindDO.\n\nSou: ' + f.papel.value + '\nNome: ' + nome + '\nContato: ' + contato + '\nCidade: ' + cidade + '\nServiço: ' + (f.servico.value.trim() || '-');
      var href = 'mailto:contato@finddo.com.br?subject=' + encodeURIComponent('Lista de espera FindDO') + '&body=' + encodeURIComponent(body);
      msg.textContent = 'Não conseguimos salvar agora. ';
      var a = document.createElement('a'); a.href = href; a.textContent = 'Enviar por e-mail'; msg.appendChild(a);
      msg.appendChild(document.createTextNode(' com seus dados já preenchidos.')); msg.classList.add('err');
    }).then(function () { btn.disabled = false; btn.textContent = 'Entrar na lista de espera'; });
  });
})();

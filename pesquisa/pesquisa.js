/* FindDO — pesquisa "Como você consegue e organiza seus atendimentos hoje?"
   Mesmas perguntas do Google Forms, uma por tela, com rascunho salvo no aparelho e envio para o Supabase. */
(function () {
  'use strict';
  var SB = 'https://ojxmkynwvaendusfwvbw.supabase.co/rest/v1/survey_responses';
  var KEY = 'sb_publishable_jk5vFTiGSpD97bvya1pdyA_eIjNrRqR';
  var STORE = 'finddo-pesquisa-v1';
  var AREAS = ['Saúde e Bem-estar', 'Beleza e Estética', 'Educação e Aulas', 'Consultoria e Negócios', 'Tecnologia e Design', 'Reparos e Serviços Gerais', 'Artes, Cultura e Entretenimento', 'Assistência Técnica', 'Serviços Domésticos', 'Eventos e Festas', 'Automotivo', 'Marketing e Comunicação', 'Logística e Transporte', 'Jurídico e Contábil', 'Engenharia e Projetos', 'Meio Ambiente e Sustentabilidade', 'Segurança do Trabalho e Treinamentos', 'Construção, Reformas e Manutenção'];
  var STEPS = ['Seu trabalho', 'Seu dia a dia', 'O aplicativo', 'Para terminar'];
  var FEATS = [['nota_divulgacao', 'Divulgação', 'Seu perfil aparece para novos clientes'], ['nota_agendamento', 'Agendamento automático', 'O cliente marca sozinho nos seus horários livres'], ['nota_pagamento', 'Pagamento integrado', 'O cliente paga pelo app e você recebe sem cobrar'], ['nota_aviso', 'Aviso de agendamento', 'Lembrete automático para o cliente não faltar']];
  var S = [
    { id: 'area', step: 0, title: 'Sua área', q: 'Qual é a sua área de atuação?', type: 'choice', opts: AREAS, other: true, search: true },
    { id: 'atendimento', step: 0, title: 'Seu atendimento', q: 'Como você atende seus clientes?', type: 'choice', opts: ['Presencial, em espaço próprio', 'Em domicílio', 'Online', 'Híbrido'] },
    { id: 'volume', step: 0, title: 'Seu volume', q: 'Quantos atendimentos você faz por semana?', type: 'choice', opts: ['Até 5', '6 a 15', '16 a 30', 'Mais de 30'], micro: 'Uma estimativa já ajuda.' },
    { id: 'tabela_precos', step: 0, title: 'Preços no perfil', q: 'Você acredita que uma tabela clara de preços e um catálogo de serviços no seu perfil ajudariam a atrair mais clientes e fechar negócios mais rápido?', type: 'choice', opts: ['Sim', 'Talvez (depende do tipo de serviço)', 'Não, prefiro fazer orçamentos personalizados'] },
    { id: 'canais', step: 1, title: 'Seus clientes', sub: 'Pode marcar mais de um.', q: 'Por quais canais você capta clientes hoje?', type: 'multi', other: true, opts: ['Indicação / boca a boca', 'Instagram e redes sociais', 'WhatsApp', 'Google / site próprio', 'Outros apps e marketplaces', 'Anúncios pagos'] },
    { id: 'desafios', step: 1, title: 'Seus desafios', sub: 'Escolha até 3.', q: 'Quais são seus maiores desafios?', type: 'multi', max: 3, opts: ['Captar novos clientes', 'Faltas e cancelamentos', 'Organizar a agenda', 'Receber pagamentos', 'Definir preços', 'Divulgar o trabalho', 'Tempo com mensagens'] },
    { id: 'notas', step: 2, title: 'O que ajudaria', sub: '1 = não ajudaria · 5 = ajudaria muito', q: 'Quanto cada funcionalidade ajudaria no seu dia a dia?', type: 'scale' },
    { id: 'usaria', step: 2, title: 'Sua opinião', q: 'Você usaria um aplicativo assim?', type: 'choice', opts: ['Com certeza usaria', 'Provavelmente usaria', 'Não tenho certeza', 'Provavelmente não usaria', 'Com certeza não usaria'] },
    { id: 'modelo_cobranca', step: 2, title: 'Como pagar pelo app', q: 'Qual modelo de cobrança você prefere?', type: 'choice', opts: ['Taxa por transação (uma porcentagem só quando você atende)', 'Mensalidade fixa (valor fixo por mês, sem taxa por atendimento)', 'Freemium (plano básico gratuito e recursos avançados pagos)'] },
    { id: 'nao_pode_faltar', step: 2, title: 'Sua ideia', sub: 'Opcional.', q: 'O que não pode faltar em um app como este?', type: 'textarea', req: false, max: 500, ph: 'Ex.: resposta rápida aos clientes, lembrete de horário…' },
    { id: 'beta', step: 3, title: 'Testes beta', q: 'Quer participar dos testes beta e usar o app antes de todo mundo?', type: 'choice', opts: ['Sim', 'Não'] },
    { id: 'contato', step: 3, title: 'Seus dados', sub: 'Quase lá.', q: 'Como falamos com você?', type: 'contact' }
  ];

  var st = { a: {}, i: 0, view: 'intro' };
  var root = document.getElementById('app');
  var $ = function (s) { return document.querySelector(s); };
  function h(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function has(a, v) { return Array.isArray(a) && a.indexOf(v) > -1; }
  function save() { try { localStorage.setItem(STORE, JSON.stringify({ a: st.a, i: st.i })); } catch (e) {} var el = $('#saved'); if (el) { el.classList.add('on'); clearTimeout(save.t); save.t = setTimeout(function () { el.classList.remove('on'); }, 1400); } }
  function load() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; } }
  function clearStore() { try { localStorage.removeItem(STORE); } catch (e) {} }
  var CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  function renderIntro() {
    var d = load();
    root.innerHTML = '<section class="screen intro" aria-labelledby="t"><p class="kicker">Pesquisa FindDO</p>' +
      '<h1 id="t">Como você consegue e organiza seus atendimentos hoje?</h1>' +
      '<p class="sub">Estamos criando um app para profissionais autônomos que reúne clientes, agenda e recebimentos num só lugar. Sua opinião vai definir o que ele faz.</p>' +
      '<p class="micro">São 12 perguntas rápidas e leva cerca de 3 minutos. Se precisar parar, suas respostas ficam salvas neste aparelho.</p>' +
      (d && d.i > 0 ? '<div class="resume"><p>Você já começou a responder.</p><button class="btn pri" data-act="resume">Continuar de onde parei</button><button class="btn link" data-act="restart">Começar de novo</button></div>' : '<button class="btn pri big" data-act="start">Começar</button>') +
      '</section>';
  }
  function chips(name, opts, val, multi) {
    return opts.map(function (o, i) { var on = multi ? has(val, o) : val === o; return '<button type="button" class="opt' + (on ? ' on' : '') + '" data-opt="' + h(o) + '" aria-pressed="' + on + '">' + (i < 9 ? '<kbd>' + (i + 1) + '</kbd>' : '') + '<span>' + h(o) + '</span><i>' + CHECK + '</i></button>'; }).join('');
  }
  function fieldHTML(s) {
    var v = st.a[s.id];
    if (s.type === 'choice') return '<div class="opts' + (s.opts.length > 6 ? ' grid' : '') + '">' + (s.search ? '<input class="inp search" id="flt" type="search" placeholder="Digite para filtrar" autocomplete="off">' : '') + chips(s.id, s.opts, v, false) + '</div>' + (s.other ? '<label class="other"><span>Outra</span><input type="text" maxlength="80" data-other value="' + h(v && s.opts.indexOf(v) < 0 ? v : '') + '" placeholder="Escreva sua área"></label>' : '');
    if (s.type === 'multi') { var vals = v || [], oth = vals.filter(function (x) { return s.opts.indexOf(x) < 0; }); return '<div class="opts">' + chips(s.id, s.opts, vals, true) + '</div>' + (s.other ? '<label class="other"><span>Outro</span><input type="text" maxlength="80" data-other value="' + h(oth.join(', ')) + '" placeholder="Escreva aqui"></label>' : ''); }
    if (s.type === 'textarea') return '<textarea class="inp" id="f" rows="5" maxlength="' + s.max + '" placeholder="' + h(s.ph) + '">' + h(v || '') + '</textarea><p class="count"><span id="cnt">' + (v || '').length + '</span>/' + s.max + '</p>';
    if (s.type === 'scale') { v = v || {}; return FEATS.map(function (f) { return '<div class="scale-row"><p class="scale-name">' + h(f[1]) + '<small>' + h(f[2]) + '</small></p><div class="scale" role="radiogroup" aria-label="' + h(f[1]) + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="dot' + (v[f[0]] === n ? ' on' : '') + '" data-scale="' + f[0] + '" data-n="' + n + '" role="radio" aria-checked="' + (v[f[0]] === n) + '">' + n + '</button>'; }).join('') + '</div></div>'; }).join('') + '<div class="scale-legend"><span>Não ajudaria</span><span>Ajudaria muito</span></div>'; }
    if (s.type === 'contact') { v = v || {}; return '<label class="fld"><span>Seu nome</span><input class="inp" id="cn" autocomplete="name" maxlength="120" value="' + h(v.nome || '') + '"></label><label class="fld"><span>Seu e-mail</span><input class="inp" id="ce" type="email" autocomplete="email" maxlength="160" value="' + h(v.email || '') + '" placeholder="voce@email.com"></label>' +
      '<label class="ck"><input type="checkbox" id="ok"' + (v.ok ? ' checked' : '') + '><span>Autorizo a FindDO a usar minhas respostas nesta pesquisa e a entrar em contato' + (st.a.beta === 'Sim' ? ' sobre os testes beta' : '') + ', conforme a <a href="/privacidade/" target="_blank" rel="noopener">Política de Privacidade</a>.</span></label>'; }
    return '';
  }
  function renderQ() {
    var s = S[st.i];
    var bar = STEPS.map(function (n, k) { var same = S.filter(function (x) { return x.step === k; }), w = k < s.step ? 100 : k === s.step ? Math.round(100 * same.indexOf(s) / same.length) : 0; return '<span class="seg"><i style="width:' + w + '%"></i></span>'; }).join('');
    root.innerHTML = '<section class="screen q-screen" aria-labelledby="t"><div class="topbar"><button class="back" data-act="prev">' + BACK + 'Voltar</button><span class="stepno">Pergunta ' + (st.i + 1) + ' de ' + S.length + '</span></div>' +
      '<div class="bar" role="progressbar" aria-valuemin="1" aria-valuemax="' + S.length + '" aria-valuenow="' + (st.i + 1) + '" aria-label="Progresso">' + bar + '</div>' +
      '<p class="kicker">' + h(STEPS[s.step]) + '</p><h1 id="t" class="title">' + h(s.q) + (s.req === false ? ' <em class="opt-tag">(opcional)</em>' : '') + '</h1>' + (s.sub ? '<p class="sub">' + h(s.sub) + '</p>' : '') +
      '<div class="field" id="field">' + fieldHTML(s) + '</div>' + (s.micro ? '<p class="micro">' + h(s.micro) + '</p>' : '') +
      '<p class="err" id="err" role="alert"></p><div class="foot"><span class="saved" id="saved">' + CHECK + ' Salvo</span><button class="btn pri" data-act="next">' + (st.i === S.length - 1 ? 'Revisar respostas' : 'Continuar') + ' <kbd class="enter">Enter ↵</kbd></button></div></section>';
    var f = $('#f, #cn'); if (f && window.matchMedia('(min-width:700px)').matches) f.focus();
  }
  function collect(s) {
    var a = st.a, o = document.querySelector('[data-other]');
    if (s.type === 'choice' && o && o.value.trim()) a[s.id] = o.value.trim();
    if (s.type === 'multi' && s.other) { var b = (a[s.id] || []).filter(function (x) { return s.opts.indexOf(x) > -1; }), t = o ? o.value.trim() : ''; a[s.id] = t ? b.concat(t.split(',').map(function (x) { return x.trim(); }).filter(Boolean)) : b; }
    if (s.type === 'textarea') a[s.id] = $('#f').value.trim();
    if (s.type === 'contact') a[s.id] = { nome: $('#cn').value.trim(), email: $('#ce').value.trim(), ok: $('#ok').checked };
  }
  function validate(s) {
    var v = st.a[s.id];
    if (s.type === 'choice' && !v) return 'Escolha uma opção para continuar.';
    if (s.type === 'multi' && !(v || []).length) return 'Escolha pelo menos uma opção.';
    if (s.type === 'scale') { for (var k = 0; k < FEATS.length; k++) if (!(v || {})[FEATS[k][0]]) return 'Dê uma nota de 1 a 5 para "' + FEATS[k][1] + '".'; }
    if (s.type === 'contact') { if (!v.nome || v.nome.length < 2) return 'Digite seu nome.'; if (!/^\S+@\S+\.\S+$/.test(v.email)) return 'Esse e-mail parece incompleto. Confira e tente de novo.'; if (!v.ok) return 'Para enviar, marque a autorização.'; }
    return '';
  }
  function next() { var s = S[st.i]; collect(s); var e = validate(s); if (e) return err(e); save(); if (st.i === S.length - 1) { st.view = 'review'; return render('fwd'); } st.i++; save(); render('fwd'); }
  function prev() { if (st.view === 'review') { st.view = 'q'; return render('back'); } try { collect(S[st.i]); } catch (e) {} if (st.i === 0) { st.view = 'intro'; return render('back'); } st.i--; save(); render('back'); }
  function err(m) { var el = $('#err'); el.textContent = m; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function fmt(s, v) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '—';
    if (s.type === 'multi') return v.join(', ');
    if (s.type === 'scale') return FEATS.map(function (f) { return f[1] + ': ' + (v[f[0]] || '—'); }).join(' · ');
    if (s.type === 'contact') return v.nome + ' · ' + v.email;
    return String(v);
  }
  function renderReview() {
    root.innerHTML = '<section class="screen review" aria-labelledby="t"><div class="topbar"><button class="back" data-act="prev">' + BACK + 'Voltar</button><span class="stepno">Revisão</span></div><h1 id="t" class="title">Confira suas respostas</h1><p class="sub">Toque em qualquer item para editar.</p>' +
      S.map(function (s, k) { return '<button class="rv-item" data-edit="' + k + '"><span class="rv-q">' + h(s.q) + '</span><span class="rv-a">' + h(fmt(s, st.a[s.id])) + '</span><span class="rv-e">Editar</span></button>'; }).join('') +
      '<input class="hp" id="site" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="err" id="err" role="alert"></p><div class="foot"><span></span><button class="btn pri" data-act="submit">Enviar respostas</button></div></section>';
  }
  function payload() {
    var a = st.a, n = a.notas || {}, c = a.contato || {};
    return { area: a.area, atendimento: a.atendimento, volume: a.volume, tabela_precos: a.tabela_precos, canais: a.canais || [], desafios: a.desafios || [],
      nota_divulgacao: n.nota_divulgacao, nota_agendamento: n.nota_agendamento, nota_pagamento: n.nota_pagamento, nota_aviso: n.nota_aviso,
      usaria: a.usaria, modelo_cobranca: a.modelo_cobranca, nao_pode_faltar: a.nao_pode_faltar || null, beta: a.beta === 'Sim',
      nome: c.nome, email: c.email, consent: !!c.ok, form_version: 1 };
  }
  function submit(btn) {
    if ($('#site').value) return;
    btn.disabled = true; btn.textContent = 'Enviando…';
    fetch(SB, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(payload()) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); clearStore(); st.view = 'done'; render(); })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Tentar de novo';
        var txt = 'Pesquisa FindDO\n\n' + S.map(function (s) { return s.q + '\n' + fmt(s, st.a[s.id]); }).join('\n\n');
        $('#err').innerHTML = 'Não conseguimos enviar agora. Suas respostas continuam salvas. Tente de novo em instantes ou <a href="mailto:contato@finddo.com.br?subject=' + encodeURIComponent('Pesquisa FindDO') + '&body=' + encodeURIComponent(txt.slice(0, 1800)) + '">envie por e-mail</a>.';
      });
  }
  function renderDone() {
    var n = ((st.a.contato || {}).nome || '').split(' ')[0], url = location.origin + location.pathname;
    root.innerHTML = '<section class="screen done" aria-labelledby="t"><div class="tick">' + CHECK + '</div><h1 id="t" class="title">Obrigado' + (n ? ', ' + h(n) : '') + '!</h1>' +
      '<p class="sub">Suas respostas foram enviadas.' + (st.a.beta === 'Sim' ? ' Vamos chamar você para os testes beta por e-mail.' : '') + '</p>' +
      '<p class="sub">Conhece outros profissionais autônomos? Indique a pesquisa:</p>' +
      '<div class="share"><a class="btn pri" href="https://wa.me/?text=' + encodeURIComponent('Responde essa pesquisa rápida para profissionais autônomos (3 min): ' + url) + '" target="_blank" rel="noopener">Compartilhar no WhatsApp</a><button class="btn sec" data-act="copy">Copiar link</button></div><p class="micro" id="copied" aria-live="polite"></p></section>';
  }
  function render(dir) {
    if (st.view === 'intro') renderIntro(); else if (st.view === 'review') renderReview(); else if (st.view === 'done') renderDone(); else renderQ();
    var sc = $('.screen'); if (sc && dir) sc.classList.add(dir === 'back' ? 'in-back' : 'in-fwd'); window.scrollTo(0, 0);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || !root.contains(t)) return;
    var act = t.dataset.act;
    if (act === 'start') { st.view = 'q'; st.i = 0; return render('fwd'); }
    if (act === 'resume') { var d = load(); st.a = d.a || {}; st.i = d.i || 0; st.view = 'q'; return render('fwd'); }
    if (act === 'restart') { clearStore(); st = { a: {}, i: 0, view: 'q' }; return render('fwd'); }
    if (act === 'next') return next();
    if (act === 'prev') return prev();
    if (act === 'submit') return submit(t);
    if (act === 'copy') { var u = location.origin + location.pathname; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { $('#copied').textContent = 'Link copiado: ' + u; }, function () { $('#copied').textContent = u; }); return; }
    if (t.dataset.edit) { st.i = +t.dataset.edit; st.view = 'q'; return render('back'); }
    var s = S[st.i];
    if (t.dataset.scale) { var nv = st.a.notas || {}; nv[t.dataset.scale] = +t.dataset.n; st.a.notas = nv; t.parentNode.querySelectorAll('.dot').forEach(function (b) { b.classList.toggle('on', b === t); b.setAttribute('aria-checked', b === t); }); save(); return; }
    if (t.dataset.opt != null) {
      var o = t.dataset.opt;
      if (s.type === 'choice') { st.a[s.id] = o; var oi = document.querySelector('[data-other]'); if (oi) oi.value = ''; t.parentNode.querySelectorAll('.opt').forEach(function (b) { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); }); save(); setTimeout(next, 280); return; }
      var v = st.a[s.id] || [];
      if (has(v, o)) v = v.filter(function (x) { return x !== o; });
      else { if (s.max && v.filter(function (x) { return s.opts.indexOf(x) > -1; }).length >= s.max) return err('Escolha no máximo ' + s.max + '. Desmarque uma para trocar.'); v = v.concat(o); }
      st.a[s.id] = v; t.classList.toggle('on'); t.setAttribute('aria-pressed', t.classList.contains('on')); $('#err').textContent = ''; save();
    }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'flt') { var n = t.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); document.querySelectorAll('#field .opt').forEach(function (b) { b.hidden = n && b.dataset.opt.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(n) < 0; }); }
    if (t.id === 'f') { var c = $('#cnt'); if (c) c.textContent = t.value.length; }
    if (t.dataset.other != null && S[st.i].type === 'choice' && t.value) document.querySelectorAll('#field .opt.on').forEach(function (b) { b.classList.remove('on'); });
  });
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (st.view === 'intro' && e.key === 'Enter') { var b = $('[data-act=start],[data-act=resume]'); if (b) b.click(); return; }
    if (st.view !== 'q' && st.view !== 'review') return;
    if (e.key === 'Enter' && !e.shiftKey && tag !== 'textarea' && tag !== 'button' && tag !== 'a') { e.preventDefault(); if (st.view === 'review') submit($('[data-act=submit]')); else next(); return; }
    if (st.view === 'q' && tag !== 'input' && tag !== 'textarea' && /^[1-9]$/.test(e.key)) { var bt = document.querySelectorAll('#field .opts > .opt')[+e.key - 1]; if (bt) bt.click(); }
  });
  render();
})();

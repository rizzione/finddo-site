/* Pesquisa de acesso antecipado (clientes e profissionais).
   Uma pergunta por tela, 9 perguntas por jornada. Resposta anônima vai para survey_responses;
   a lista de espera opcional no final vai para waitlist. */
(function () {
  'use strict';
  var API = 'https://ojxmkynwvaendusfwvbw.supabase.co/rest/v1/';
  var KEY = 'sb_publishable_jk5vFTiGSpD97bvya1pdyA_eIjNrRqR';
  var URL_PESQUISA = 'https://finddo.com.br/convite/';

  var AREAS = ['Casa e reparos', 'Construção e reforma', 'Beleza e bem-estar', 'Limpeza', 'Assistência técnica', 'Consultoria e negócios', 'Tecnologia e design', 'Aulas', 'Eventos', 'Autos', 'Pets', 'Mudanças e fretes', 'Outro'];
  var NADA = 'Nada me impediria';

  var PRO = [
    { id: 'area', ch: 'Seu trabalho', type: 'single', cols: 2, t: 'Qual é a sua <em>área</em> de atuação?', o: AREAS },
    { id: 'cidade', type: 'text', t: 'Em qual cidade você atende?', ph: 'Ex.: Belo Horizonte, MG' },
    { id: 'canais', type: 'multi', t: 'Como você consegue clientes hoje?', s: 'Marque todas que valem para você.', o: ['Indicação, boca a boca', 'WhatsApp (status e grupos)', 'Instagram ou Facebook', 'Google', 'Apps e sites de serviços', 'Outro'] },
    { id: 'dificuldades', type: 'multi', max: 3, t: 'O que mais <em>atrapalha</em> o seu trabalho?', s: 'Escolha até 3.', o: ['Agenda com horários vazios', 'Muito tempo fazendo orçamento', 'Cliente pede orçamento e some', 'Faltas e cancelamentos', 'Atraso ou calote no pagamento', 'Cliente que pechincha', 'Divulgar meu trabalho', 'Pagar anúncio que não vira serviço'] },
    { id: 'x', ch: 'O que vem aí', type: 'reveal', t: 'Agora imagine uma ferramenta que reúne <em>tudo num só lugar.</em>', f: ['Seu perfil com fotos, avaliações e preços, visto por clientes da sua região.', 'O cliente escolhe você e marca direto na sua agenda.', 'Você só atende pedido já pago. O dinheiro é garantido.', 'Sem orçamento um a um: com preço tabelado, o cliente contrata na hora.'] },
    { id: 'usaria', type: 'single', t: 'Você usaria um app assim para <em>receber pedidos e pagamentos</em>?', o: ['Sim, com certeza', 'Provavelmente sim', 'Talvez', 'Provavelmente não', 'Não'] },
    { id: 'tabela', type: 'single', t: 'Você colocaria <em>preço fixo</em> nos seus serviços, para o cliente contratar sem pedir orçamento?', o: ['Sim, em quase todos', 'Na maioria, com orçamento só em casos especiais', 'Só se o app me ajudasse a montar a tabela', 'Não, prefiro fazer orçamento'] },
    { id: 'taxa', ch: 'Quanto custa', type: 'single', t: 'O cadastro é grátis e você paga uma taxa <em>só quando recebe</em> um pedido. Qual taxa seria justa?', o: ['Até 5%', '5% a 10%', '10% a 15%', '15% a 20%', 'Prefiro uma mensalidade fixa', 'Não pagaria nada'] },
    { id: 'chance', ch: 'Quase lá', type: 'scale', t: 'De 0 a 10, qual a chance de você se cadastrar no <em>primeiro mês</em>?' },
    { id: 'barreiras', type: 'multi', t: 'O que poderia fazer você <em>não usar</em>?', s: 'Marque todas que valem para você.', o: ['O valor da taxa', 'Medo de não chegar cliente', 'Preço fixo não serve para o meu serviço', 'Não confio em app segurando meu dinheiro', 'Dificuldade com tecnologia', 'Prefiro falar direto com o cliente', NADA] }
  ];

  var CLI = [
    { id: 'cidade', ch: 'Sobre você', type: 'text', t: 'Em qual cidade você mora?', ph: 'Ex.: Vitória, ES' },
    { id: 'frequencia', type: 'single', t: 'Com que frequência você <em>contrata</em> algum serviço?', s: 'Diarista, eletricista, manicure, técnico, aulas…', o: ['Toda semana', 'Todo mês', 'A cada 2 ou 3 meses', 'Poucas vezes por ano'] },
    { id: 'como_encontra', type: 'single', t: 'Como você encontrou o <em>último</em> profissional que contratou?', o: ['Indicação de conhecidos', 'Grupo de WhatsApp ou do condomínio', 'Google', 'Instagram', 'App ou site de serviços', 'Já conhecia'] },
    { id: 'dificuldades', type: 'multi', max: 3, t: 'O que mais <em>dá trabalho</em> na hora de contratar?', s: 'Escolha até 3.', o: ['Saber em quem confiar', 'Esperar orçamento', 'Não saber se o preço é justo', 'Profissional que atrasa ou não aparece', 'Encaixar na minha rotina', 'Negociar pelo WhatsApp', 'Receber um desconhecido em casa', 'Nenhuma garantia se ficar ruim'] },
    { id: 'x', ch: 'O que vem aí', type: 'reveal', t: 'Agora imagine resolver tudo <em>num só app.</em>', f: ['Profissionais avaliados da sua região, todos num lugar.', 'Você vê o preço final antes de contratar, sem pedir orçamento.', 'Escolhe quem vai atender e marca o horário em poucos toques.', 'Paga pelo app, e o profissional só recebe depois do serviço feito.'] },
    { id: 'interesse', type: 'single', t: 'Um app para <em>escolher, ver o preço, agendar e pagar</em> seria útil para você?', o: ['Muito útil', 'Útil', 'Tanto faz', 'Pouco útil', 'Nada útil'] },
    { id: 'preco', type: 'single', t: 'Você prefere contratar com o <em>preço já definido</em> ou pedir orçamento?', o: ['Preço já definido', 'Depende do serviço', 'Pedir orçamento e negociar'] },
    { id: 'pagamento', type: 'single', t: 'Você pagaria pelo app <em>antes</em>, se o profissional só recebesse depois do serviço feito?', o: ['Sim', 'Sim, mas só no cartão', 'Prefiro pagar depois do serviço', 'Não'] },
    { id: 'servicos', ch: 'Quase lá', type: 'multi', max: 3, cols: 2, t: 'Quais serviços você contrataria <em>primeiro</em> por essa ferramenta?', s: 'Escolha até 3.', o: ['Limpeza e diarista', 'Elétrica e hidráulica', 'Montagem de móveis', 'Pintura e reformas', 'Beleza em casa', 'Assistência técnica', 'Aulas particulares', 'Serviços para pets', 'Eventos', 'Autos', 'Mudanças e fretes', 'Consultoria'] },
    { id: 'chance', type: 'scale', t: 'De 0 a 10, qual a chance de você usar essa ferramenta nos <em>próximos 3 meses</em>?' }
  ];

  var app = document.getElementById('app'), prog = document.getElementById('prog'), fill = document.getElementById('fill'), count = document.getElementById('count');
  var qs = new URLSearchParams(location.search);
  var REF = (qs.get('ref') || '').slice(0, 20), ORIGEM = (qs.get('utm_source') || qs.get('origem') || 'link-independente').slice(0, 40);
  var RID = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  var st = { perfil: null, a: {}, o: {}, i: 0, sent: false };
  var L = 'ABCDEFGHIJKLMN';
  var CK = '<svg class="ck" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
  var ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var GOLD = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#FFC928"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#0D4F68" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function list() { return st.perfil === 'pro' ? PRO : CLI; }
  function questions() { return list().filter(function (q) { return q.type !== 'reveal'; }); }
  function cur() { return list()[st.i]; }
  function track(ev) { try { if (window.gtag) gtag('event', ev); } catch (e) {} }

  /* ---------- intro ---------- */
  function intro() {
    document.body.classList.add('intro-on');
    prog.hidden = true; count.textContent = '';
    var chk = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
    app.innerHTML =
      '<section class="hero"><div class="wrap screen">' +
        '<p class="tag"><i></i>Convite · pesquisa fechada</p>' +
        '<h1>Contratar e prestar serviços vai ficar <em>muito mais simples.</em></h1>' +
        '<p>Estamos construindo algo novo para quem precisa de um serviço e para quem vive de fazer bem feito. Antes de revelar o que é, queremos ouvir você.</p>' +
        '<ul class="chips"><li>' + chk + '2 minutos</li><li>' + chk + '9 perguntas</li><li>' + chk + 'Revelado no final</li></ul>' +
      '</div></section>' +
      '<section class="pick wrap screen"><h2>Para começar, você está mais para…</h2><div class="cards">' +
        card('pro', 'Quem presta serviços', 'Sou profissional ou tenho um negócio de serviços.', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>') +
        card('cli', 'Quem contrata serviços', 'Preciso de diarista, eletricista, manicure, técnico…', '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>') +
      '</div><p class="trust">Se você faz os dois, escolha o que mais pesa no seu dia a dia.</p></section>';
  }
  function card(v, t, d, path) {
    return '<button class="pcard" data-perfil="' + v + '"><span class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg></span><span><b>' + t + '</b><span>' + d + '</span></span><span class="go">' + ARROW + '</span></button>';
  }

  /* ---------- question ---------- */
  function render(dir) {
    document.body.classList.remove('intro-on');
    var q = cur(), Q = questions(), n = Q.indexOf(q);
    prog.hidden = false;
    var done = q.type === 'reveal' ? Q.indexOf(list()[st.i + 1]) : n;
    fill.style.width = Math.max(4, Math.round(done / Q.length * 100)) + '%';
    count.textContent = q.type === 'reveal' ? '' : (n + 1) + ' de ' + Q.length;
    var ch = ''; for (var j = 0; j <= st.i; j++) if (list()[j].ch) ch = list()[j].ch;
    var body;
    if (q.type === 'reveal') {
      body = '<div class="reveal"><div><p class="chap" style="color:var(--amber)">' + h(ch) + '</p><h2>' + q.t + '</h2></div><ul>' +
        q.f.map(function (x) { return '<li>' + GOLD + '<span>' + h(x) + '</span></li>'; }).join('') +
        '</ul>' + (q.img ? '<figure><img src="' + q.img + '" alt="Tela do app" width="390" height="844"></figure>' : '') + '</div>';
    } else {
      body = '<p class="chap">' + h(ch) + '</p><h2 id="qt">' + q.t + '</h2>' + (q.s ? '<p class="sub">' + h(q.s) + '</p>' : '') + field(q);
    }
    app.innerHTML = '<div class="wrap q ' + (dir < 0 ? 'back-anim' : 'screen') + '">' + body +
      '<div class="foot"><button class="btn ghost" id="back" type="button">Voltar</button><span class="sp"></span><kbd>Enter ↵</kbd><button class="btn pri" id="next" type="button">Continuar</button></div></div>';
    update();
    window.scrollTo(0, 0);
    var inp = app.querySelector('.big');
    if (inp && matchMedia('(min-width:700px)').matches) inp.focus();
  }
  function field(q) {
    var v = st.a[q.id];
    if (q.type === 'text') return '<input class="inp big" id="txt" autocomplete="address-level2" aria-labelledby="qt" placeholder="' + h(q.ph) + '" value="' + h(v || '') + '">';
    if (q.type === 'scale') {
      var b = ''; for (var k = 0; k <= 10; k++) b += '<button class="opt' + (v === k ? ' on' : '') + '" data-v="' + k + '" type="button">' + k + '</button>';
      return '<div class="scale" role="group" aria-labelledby="qt">' + b + '</div><div class="ends"><span>Nenhuma chance</span><span>Com certeza</span></div>';
    }
    var sel = q.type === 'multi' ? (v || []) : [v];
    var html = '<div class="opts' + (q.cols ? ' c2' : '') + '" role="group" aria-labelledby="qt">' + q.o.map(function (o, i) {
      return '<button class="opt' + (sel.indexOf(o) > -1 ? ' on' : '') + '" data-v="' + h(o) + '" type="button" aria-pressed="' + (sel.indexOf(o) > -1) + '"><span class="k">' + L[i] + '</span><span class="t">' + h(o) + '</span>' + CK + '</button>';
    }).join('') + '</div>';
    if (q.o.indexOf('Outro') > -1) html += '<input class="inp other" id="other" placeholder="Qual?" value="' + h(st.o[q.id] || '') + '"' + (sel.indexOf('Outro') > -1 ? '' : ' hidden') + '>';
    if (q.max) html += '<p class="limit" id="limit"></p>';
    return html;
  }
  function valid(q) {
    var v = st.a[q.id];
    if (q.type === 'reveal') return true;
    if (q.type === 'text') return !!(v || '').trim();
    if (q.type === 'scale') return typeof v === 'number';
    if (q.type === 'single') return v != null && (v !== 'Outro' || !!(st.o[q.id] || '').trim());
    return Array.isArray(v) && v.length > 0 && (v.indexOf('Outro') < 0 || !!(st.o[q.id] || '').trim());
  }
  function isLast() { return st.i === list().length - 1; }
  function update() {
    var q = cur(), nx = document.getElementById('next');
    nx.disabled = !valid(q);
    nx.innerHTML = isLast() ? 'Enviar respostas' : q.type === 'reveal' ? 'Continuar ' + ARROW : 'Continuar';
    if (q.max) {
      var n = (st.a[q.id] || []).length, lim = document.getElementById('limit');
      lim.textContent = n ? n + ' de ' + q.max + ' escolhidas' : '';
      app.querySelectorAll('.opt').forEach(function (b) { b.classList.toggle('off', n >= q.max && !b.classList.contains('on')); });
    }
  }
  function next() {
    if (!valid(cur())) return;
    if (isLast()) return finish();
    st.i++; render(1);
  }
  function back() { if (st.i > 0) { st.i--; render(-1); } else intro(); }

  function pick(b) {
    var q = cur(), v = b.getAttribute('data-v');
    if (q.type === 'multi') {
      var a = (st.a[q.id] || []).slice(), k = a.indexOf(v);
      if (k > -1) a.splice(k, 1);
      else {
        if (v === NADA) a = []; else { var z = a.indexOf(NADA); if (z > -1) a.splice(z, 1); }
        if (q.max && a.length >= q.max) return;
        a.push(v);
      }
      st.a[q.id] = a;
      app.querySelectorAll('.opt').forEach(function (x) { var on = a.indexOf(x.getAttribute('data-v')) > -1; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      var oi = document.getElementById('other');
      if (oi) { oi.hidden = a.indexOf('Outro') < 0; if (!oi.hidden && v === 'Outro') oi.focus(); }
      update(); return;
    }
    var val = q.type === 'scale' ? Number(v) : v;
    st.a[q.id] = val;
    app.querySelectorAll('.opt').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    var o = document.getElementById('other');
    if (o) { o.hidden = val !== 'Outro'; if (!o.hidden) { o.focus(); update(); return; } }
    update();
    if (!isLast()) setTimeout(next, 280);
  }

  /* ---------- finish ---------- */
  function answers() {
    var out = {};
    questions().forEach(function (q) {
      var v = st.a[q.id], o = (st.o[q.id] || '').trim().slice(0, 120);
      if (Array.isArray(v)) v = v.map(function (x) { return x === 'Outro' && o ? 'Outro: ' + o : x; });
      else if (v === 'Outro' && o) v = 'Outro: ' + o;
      else if (typeof v === 'string') v = v.trim().slice(0, 120);
      out[q.id] = v;
    });
    return out;
  }
  function post(table, data) {
    return fetch(API + table, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); });
  }
  function sendSurvey() {
    var m = document.getElementById('smsg');
    if (st.sent) return;
    if (m) { m.className = 'msg'; m.textContent = 'Salvando suas respostas…'; }
    post('survey_responses', { perfil: st.perfil, answers: answers(), rid: RID, ref: REF || null, origem: ORIGEM || null, form_version: 2 })
      .then(function () { st.sent = true; track('pesquisa_enviada'); if (m) m.textContent = ''; })
      .catch(function () { if (m) { m.className = 'msg bad'; m.innerHTML = 'Não conseguimos salvar. <button class="btn sec" id="retry" type="button" style="min-height:40px;padding:6px 14px;margin-left:6px">Tentar de novo</button>'; } });
  }
  function finish() {
    var pro = st.perfil === 'pro';
    prog.hidden = false; fill.style.width = '100%'; count.textContent = 'Pronto';
    app.innerHTML = '<div class="wrap end screen">' +
      '<p class="eyebrow">Obrigado! Agora, a revelação:</p><div class="logo"><img src="/icon.png" alt="" width="60" height="60"><span>Find<b>DO</b></span></div><p class="slogan">Encontre. Contrate. Resolva.</p>' +
      '<p class="lead">' + (pro ? 'O app que leva clientes até você, com preço tabelado, agenda organizada e pagamento garantido.' : 'O app para contratar serviços com preço claro, profissionais avaliados e pagamento protegido.') + '</p>' +
      '<span class="launch">Lançamento em janeiro de 2027</span>' +
      '<p class="msg" id="smsg"></p>' +
      '<div class="card" id="wlbox"><form id="wl" novalidate>' +
        '<h3>Quer entrar antes de todo mundo?</h3><p class="s">Deixe seu contato e avisamos você primeiro. É opcional.</p>' +
        '<input class="inp" name="nome" autocomplete="name" placeholder="Seu nome" maxlength="120">' +
        '<input class="inp" name="contato" autocomplete="tel" inputmode="email" placeholder="WhatsApp com DDD ou e-mail" maxlength="160">' +
        '<input class="hp" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<label class="cb"><input type="checkbox" name="beta"><span>' + (pro ? 'Quero ser <b>Beta Tester</b> e usar o app antes, com ajuda para montar meu perfil.' : 'Quero testar a versão beta antes do lançamento.') + '</span></label>' +
        '<label class="cb"><input type="checkbox" name="ok"><span>Aceito receber contato da FindDO sobre o lançamento, conforme a <a href="https://finddo.com.br/privacidade/" target="_blank" rel="noopener">Política de Privacidade</a>.</span></label>' +
        '<button class="btn pri" id="wlgo" type="submit" disabled>Entrar na lista de espera</button><p class="msg" id="wlmsg"></p>' +
      '</form></div>' +
      '<div class="card"><h3>Conhece alguém que vive essa rotina?</h3><p class="s">Mande a pesquisa para ' + (pro ? 'colegas de profissão.' : 'amigos e família.') + ' Cada resposta ajuda.</p>' +
        '<div class="share"><a class="btn wa" id="wa" target="_blank" rel="noopener">WhatsApp</a><button class="btn sec" id="copy" type="button">Copiar link</button></div><p class="msg" id="cpmsg"></p></div>' +
      '<a class="home" href="https://finddo.com.br/" target="_blank" rel="noopener">Conhecer o site da FindDO</a></div>';
    document.getElementById('wa').href = 'https://wa.me/?text=' + encodeURIComponent(inviteText());
    window.scrollTo(0, 0);
    sendSurvey();
  }
  function inviteUrl() { return URL_PESQUISA + '?ref=' + RID; }
  function inviteText() { return 'Recebi um convite para uma pesquisa fechada sobre algo novo para quem contrata e presta serviços. São 2 minutos, e quem responde conhece o projeto antes de todo mundo: ' + inviteUrl(); }
  function isMail(c) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c); }
  function wlValid(f) { var c = f.contato.value.trim(); return f.nome.value.trim().length >= 2 && (isMail(c) || c.replace(/\D/g, '').length >= 10) && f.ok.checked; }
  function wlSubmit(e) {
    e.preventDefault();
    var f = e.target, m = document.getElementById('wlmsg');
    if (!wlValid(f) || f.site.value) return;
    var btn = document.getElementById('wlgo'); btn.disabled = true; m.className = 'msg'; m.textContent = 'Enviando…';
    var nome = f.nome.value.trim(), contato = f.contato.value.trim();
    post('waitlist', { papel: st.perfil === 'pro' ? 'profissional' : 'cliente', nome: nome, contato: contato, cidade: (st.a.cidade || '').trim().slice(0, 80) || null, servico: (st.perfil === 'pro' ? String(answers().area || '') : (st.a.servicos || []).join(', ')).slice(0, 160) || null, consent: true, origem: f.beta.checked ? 'pesquisa-beta' : 'pesquisa' })
      .then(function () {
        track('lista_espera_pesquisa');
        document.getElementById('wlbox').innerHTML = '<div class="ok"><div class="tick">' + CK.replace('class="ck" ', '') + '</div><h3>Você está na lista, ' + h(nome.split(' ')[0]) + '!</h3><p class="s" style="margin-bottom:0">Vamos avisar você em ' + h(contato) + ' antes do lançamento.</p></div>';
      })
      .catch(function () { btn.disabled = false; m.className = 'msg bad'; m.innerHTML = 'Não conseguimos enviar agora. Tente de novo ou escreva para <a href="mailto:contato@finddo.com.br">contato@finddo.com.br</a>.'; });
  }
  function copy() {
    var m = document.getElementById('cpmsg');
    var done = function () { m.textContent = 'Link copiado.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(inviteUrl()).then(done, function () { m.textContent = inviteUrl(); });
    else m.textContent = inviteUrl();
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var p = e.target.closest('[data-perfil]');
    if (p) { var nv = p.getAttribute('data-perfil'); if (st.perfil !== nv) { st.a = {}; st.o = {}; } st.perfil = nv; st.i = 0; track('pesquisa_inicio_' + nv); render(1); return; }
    if (e.target.closest('#next')) return next();
    if (e.target.closest('#back')) return back();
    if (e.target.closest('#retry')) return sendSurvey();
    if (e.target.closest('#copy')) return copy();
    var b = e.target.closest('.q .opt[data-v]');
    if (b) pick(b);
  });
  app.addEventListener('input', function (e) {
    var t = e.target, f = t.form;
    if (f && f.id === 'wl') { document.getElementById('wlgo').disabled = !wlValid(f); return; }
    if (t.id === 'txt') st.a[cur().id] = t.value;
    if (t.id === 'other') st.o[cur().id] = t.value;
    if (st.perfil && document.getElementById('next')) update();
  });
  app.addEventListener('change', function (e) { var f = e.target.form; if (f && f.id === 'wl') document.getElementById('wlgo').disabled = !wlValid(f); });
  app.addEventListener('submit', function (e) { if (e.target.id === 'wl') wlSubmit(e); });
  document.addEventListener('keydown', function (e) {
    if (!document.getElementById('next')) return;
    var t = e.target;
    if (e.key === 'Enter') { if (t.tagName === 'BUTTON' && t.id !== 'next') return; e.preventDefault(); next(); return; }
    if (t.matches('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    var q = cur(); if (q.type !== 'single' && q.type !== 'multi') return;
    var i = L.indexOf(e.key.toUpperCase()), bs = app.querySelectorAll('.opts .opt');
    if (i > -1 && bs[i]) pick(bs[i]);
  });

  intro();
})();

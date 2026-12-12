/* FindDO — cadastro interativo (Clientes e Fornecedores).
   Uma pergunta por tela, regras condicionais, rascunho salvo no navegador, revisão e envio para o Supabase. */
(function () {
  'use strict';
  var SB = 'https://ojxmkynwvaendusfwvbw.supabase.co/rest/v1/onboarding_submissions';
  var KEY = 'sb_publishable_jk5vFTiGSpD97bvya1pdyA_eIjNrRqR';
  var STORE = 'finddo-cadastro-v1';
  var VERSION = 1;

  /* ---------- dados ---------- */
  var AREAS = {
    'Saúde e Bem-estar': ['Fisioterapia', 'Nutrição', 'Psicologia', 'Enfermagem domiciliar', 'Cuidador de idosos', 'Massoterapia'],
    'Beleza e Estética': ['Cabeleireiro', 'Manicure e pedicure', 'Maquiagem', 'Design de sobrancelhas', 'Barbeiro', 'Estética facial e corporal'],
    'Educação e Aulas': ['Reforço escolar', 'Idiomas', 'Música', 'Informática', 'Preparatório para concursos', 'Treinamentos corporativos'],
    'Consultoria e Negócios': ['Consultoria empresarial', 'Finanças', 'Recursos humanos', 'Processos e qualidade', 'Vendas', 'Gestão de projetos'],
    'Tecnologia e Design': ['Sites e lojas virtuais', 'Aplicativos e sistemas', 'Design gráfico', 'Suporte de TI', 'Redes e servidores', 'Edição de vídeo'],
    'Reparos e Serviços Gerais': ['Eletricista', 'Encanador', 'Pintor', 'Montador de móveis', 'Marido de aluguel', 'Chaveiro'],
    'Artes, Cultura e Entretenimento': ['Fotografia', 'Música ao vivo', 'Artes plásticas', 'Teatro e animação', 'Produção cultural'],
    'Assistência Técnica': ['Eletrodomésticos', 'Ar-condicionado', 'Celulares', 'Computadores e notebooks', 'Refrigeração comercial'],
    'Serviços Domésticos': ['Diarista', 'Passadoria', 'Cozinheira', 'Babá', 'Jardinagem', 'Piscineiro'],
    'Eventos e Festas': ['Buffet', 'Decoração', 'DJ e som', 'Fotografia de eventos', 'Garçom e bartender', 'Cerimonial'],
    'Automotivo': ['Mecânica', 'Elétrica automotiva', 'Lavagem e estética automotiva', 'Funilaria e pintura', 'Guincho'],
    'Marketing e Comunicação': ['Marketing digital', 'Social media', 'Tráfego pago', 'Assessoria de imprensa', 'Produção de conteúdo'],
    'Logística e Transporte': ['Fretes', 'Mudanças', 'Entregas', 'Motoboy', 'Armazenagem'],
    'Jurídico e Contábil': ['Advocacia', 'Contabilidade', 'Abertura de empresa e MEI', 'Imposto de renda', 'Departamento pessoal'],
    'Engenharia e Projetos': ['Engenharia civil', 'Engenharia elétrica', 'Arquitetura', 'Laudos e vistorias', 'Projetos e regularização'],
    'Meio Ambiente e Sustentabilidade': ['Licenciamento ambiental', 'Gestão de resíduos', 'Energia solar', 'Consultoria ESG'],
    'Segurança do Trabalho e Treinamentos': ['PGR e PCMSO', 'Treinamentos NR', 'Técnico de segurança', 'Laudos de insalubridade', 'Brigada de incêndio'],
    'Construção, Reformas e Manutenção': ['Pedreiro', 'Reformas', 'Gesso e drywall', 'Pisos e revestimentos', 'Telhados', 'Manutenção predial']
  };
  var AREA_NAMES = Object.keys(AREAS);
  var REG_AREAS = ['Engenharia e Projetos', 'Jurídico e Contábil', 'Saúde e Bem-estar'];
  var UFS = ['ES', 'MG', 'RJ', 'SP', 'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'GO', 'MA', 'MT', 'MS', 'PA', 'PB', 'PR', 'PE', 'PI', 'RN', 'RS', 'RO', 'RR', 'SC', 'SE', 'TO'];
  var STEPS = {
    c: ['Sua empresa', 'O que você precisa', 'Como vocês contratam', 'Contato'],
    f: ['Sua empresa', 'O que você faz', 'Estrutura', 'Comercial', 'Contato']
  };

  function has(arr, v) { return Array.isArray(arr) && arr.indexOf(v) > -1; }
  function any(arr, list) { return Array.isArray(arr) && arr.some(function (x) { return list.indexOf(x) > -1; }); }
  var isPF = function (a) { return a.tipo === 'Pessoa física' || a.tipo === 'Autônomo (CPF)'; };

  /* ---------- telas ---------- */
  var S = [
    // comuns
    { id: 'tipo', j: 'c', step: 0, title: 'Empresa ou pessoa?', sub: 'Isso ajuda a indicar fornecedores que emitem a nota certa.', q: 'Você contrata como…', type: 'choice', opts: ['Empresa (CNPJ)', 'Pessoa física'] },
    { id: 'tipo', j: 'f', step: 0, title: 'Como você trabalha', q: 'Você atende como…', type: 'choice', opts: ['Empresa (CNPJ)', 'MEI', 'Autônomo (CPF)'] },
    { id: 'cnpj', j: 'cf', step: 0, title: 'Seu CNPJ', sub: 'Preenchemos o resto para você.', q: 'Qual o CNPJ?', type: 'cnpj', micro: 'Buscamos a razão social e o endereço na Receita Federal.', show: function (a) { return !isPF(a); } },
    { id: 'nome', j: 'c', step: 0, title: 'Vamos nos conhecer', q: 'Qual o nome da sua empresa?', type: 'text', max: 120, ph: 'Ex.: Silva Engenharia', micro: 'Se você contrata como pessoa física, escreva seu nome.' },
    { id: 'nome', j: 'f', step: 0, title: 'Que bom ter você aqui', sub: 'Vamos montar seu perfil de fornecedor.', q: 'Qual o nome da sua empresa ou o seu nome profissional?', type: 'text', max: 120, micro: 'É o nome que os clientes vão ver.' },
    { id: 'local', j: 'c', step: 0, title: 'Onde você está?', sub: 'Começamos pelo Sudeste.', q: 'Em qual cidade você precisa dos serviços?', type: 'city' },
    { id: 'local', j: 'f', step: 0, title: 'Sua base', q: 'Em qual cidade fica a sua base?', type: 'city' },
    // cliente
    { id: 'c_segmento', j: 'c', step: 0, title: 'Seu segmento', q: 'Em qual segmento sua empresa atua?', type: 'choice', other: true, opts: ['Indústria', 'Comércio e varejo', 'Serviços', 'Condomínio e administração predial', 'Saúde', 'Educação', 'Hotelaria e alimentação', 'Construção', 'Tecnologia', 'Residência (uso pessoal)'] },
    { id: 'c_unidades', j: 'c', step: 0, title: 'Sobre o condomínio', q: 'Quantas unidades tem o condomínio?', type: 'choice', opts: ['Até 20', '21 a 100', '101 a 300', 'Mais de 300'], show: function (a) { return a.c_segmento === 'Condomínio e administração predial'; } },
    { id: 'porte', j: 'c', step: 0, title: 'Tamanho da equipe', q: 'Quantas pessoas trabalham na sua empresa?', type: 'choice', opts: ['Só eu', '2 a 9', '10 a 49', '50 a 249', '250 ou mais'], show: function (a) { return !isPF(a); } },
    { id: 'c_areas', j: 'c', step: 1, title: 'O que você procura', sub: 'Pode escolher até 3.', q: 'Que tipo de fornecedor você procura?', type: 'multi', opts: AREA_NAMES, max: 3, other: true, search: true },
    { id: 'c_servicos', j: 'c', step: 1, title: 'Mais específico', sub: 'Marque o que se aplica.', q: 'Quais serviços você precisa?', type: 'areaServices', from: 'c_areas', req: false, show: function (a) { return (a.c_areas || []).some(function (x) { return AREAS[x]; }); } },
    { id: 'c_registro', j: 'c', step: 1, title: 'Registro profissional', q: 'Você precisa de profissional com registro no conselho (CREA, CAU, OAB, CRC ou conselho de saúde)?', type: 'choice', opts: ['Sim', 'Não', 'Não sei'], show: function (a) { return any(a.c_areas, REG_AREAS); } },
    { id: 'c_necessidade', j: 'c', step: 1, title: 'Conte para a gente', sub: 'Quanto mais claro, melhores as propostas.', q: 'O que você precisa resolver?', type: 'textarea', max: 600, ph: 'Ex.: manutenção mensal do ar-condicionado de 12 salas.' },
    { id: 'c_desafios', j: 'c', step: 1, title: 'O que atrapalha hoje', sub: 'Pode marcar mais de um.', q: 'Hoje, o que mais dificulta contratar?', type: 'multi', other: true, opts: ['Demora para receber orçamento', 'Preço imprevisível', 'Falta de confiança no profissional', 'O profissional não aparece', 'Poucas opções na região', 'Dificuldade com nota fiscal'] },
    { id: 'c_canais', j: 'c', step: 2, title: 'Como vocês contratam', sub: 'Pode marcar mais de um.', q: 'Como vocês encontram fornecedores hoje?', type: 'multi', other: true, opts: ['Indicação', 'Google', 'WhatsApp e grupos', 'Outras plataformas', 'Fornecedor fixo', 'Cotação formal'] },
    { id: 'c_decisor', j: 'c', step: 2, title: 'Quem decide', q: 'Quem aprova a contratação?', type: 'choice', other: true, opts: ['Eu mesmo', 'Sócios ou diretoria', 'Compras ou financeiro', 'Síndico ou conselho'] },
    { id: 'c_nf', j: 'c', step: 2, title: 'Nota fiscal', q: 'Vocês precisam de nota fiscal?', type: 'choice', opts: ['Sim', 'Não', 'Depende do serviço'] },
    { id: 'c_formato', j: 'c', step: 2, title: 'Formato', q: 'Como você prefere ser atendido?', type: 'choice', opts: ['No local do fornecedor', 'No meu endereço', 'Online', 'Tanto faz'] },
    { id: 'c_frequencia', j: 'c', step: 2, title: 'Frequência', q: 'Quantos serviços desse tipo vocês contratam por mês?', type: 'choice', opts: ['Até 5', '6 a 15', '16 a 30', 'Mais de 30'], micro: 'Uma estimativa já ajuda.' },
    { id: 'c_recorrente', j: 'c', step: 2, title: 'Contrato recorrente', q: 'Você tem interesse em um contrato recorrente com o mesmo fornecedor?', type: 'choice', opts: ['Sim', 'Talvez', 'Não'], show: function (a) { return a.c_frequencia && a.c_frequencia !== 'Até 5'; } },
    { id: 'c_preco', j: 'c', step: 2, title: 'Preço', q: 'Você prefere ver preço fechado ou pedir orçamento?', type: 'choice', opts: ['Preço fechado', 'Depende do serviço', 'Orçamento personalizado'] },
    { id: 'c_criterios', j: 'c', step: 2, title: 'O que pesa na decisão', sub: 'Toque nos 3 mais importantes, em ordem.', q: 'O que mais pesa na hora de escolher?', type: 'rank', max: 3, opts: ['Preço', 'Prazo', 'Avaliações', 'Certificações', 'Garantia', 'Proximidade', 'Nota fiscal', 'Atendimento'] },
    { id: 'c_orcamento', j: 'c', step: 2, title: 'Orçamento', sub: 'Opcional.', q: 'Quanto você pretende investir?', type: 'choice', req: false, opts: ['Até R$ 500', 'R$ 500 a 2.000', 'R$ 2.000 a 10.000', 'Acima de R$ 10.000', 'Ainda não sei'], micro: 'Só para indicar fornecedores do porte certo.' },
    { id: 'c_formal', j: 'c', step: 2, title: 'Contratação formal', q: 'Vocês precisam de contrato e cotação formal? Quantos locais seriam atendidos?', type: 'group', show: function (a) { return has(['50 a 249', '250 ou mais'], a.porte) || a.c_orcamento === 'Acima de R$ 10.000'; },
      parts: [{ key: 'contrato', label: 'Contrato e cotação formal', type: 'choice', opts: ['Sim', 'Não', 'Não sei'] }, { key: 'locais', label: 'Locais atendidos', type: 'choice', opts: ['1', '2 a 5', '6 a 20', 'Mais de 20'] }] },
    { id: 'c_urgencia', j: 'c', step: 2, title: 'Urgência', q: 'Para quando você precisa?', type: 'choice', opts: ['Hoje ou amanhã', 'Esta semana', 'Este mês', 'Só pesquisando'] },
    // fornecedor
    { id: 'f_area', j: 'f', step: 1, title: 'Seu segmento', q: 'Em qual área você atua?', type: 'choice', opts: AREA_NAMES, other: true, search: true, micro: 'Escolha a principal; você pode somar outras a seguir.' },
    { id: 'f_areas_extra', j: 'f', step: 1, title: 'Outras áreas', sub: 'Opcional, até 2.', q: 'Você atua também em outras áreas?', type: 'multi', req: false, max: 2, search: true, opts: AREA_NAMES, exclude: 'f_area' },
    { id: 'f_especialidades', j: 'f', step: 1, title: 'Suas especialidades', sub: 'Pode marcar várias.', q: 'No que você é especialista?', type: 'areaServices', from: ['f_area', 'f_areas_extra'], show: function (a) { return !!AREAS[a.f_area] || (a.f_areas_extra || []).length > 0; } },
    { id: 'f_servicos', j: 'f', step: 1, title: 'Seus serviços', sub: 'Escreva como você descreveria a um cliente.', q: 'Quais serviços você oferece?', type: 'textarea', max: 1200, ph: 'Um por linha. Ex.:\nInstalação de split até 12.000 BTUs\nLimpeza e higienização de ar-condicionado', micro: 'Um serviço por linha, até 15.' },
    { id: 'porte', j: 'f', step: 1, title: 'Sua equipe', q: 'Quantas pessoas trabalham com você?', type: 'choice', opts: ['Só eu', '2 a 9', '10 a 49', '50 ou mais'], show: function (a) { return !isPF(a); } },
    { id: 'f_experiencia', j: 'f', step: 1, title: 'Sua experiência', q: 'Há quanto tempo você atua na área?', type: 'choice', opts: ['Menos de 1 ano', '1 a 3 anos', '3 a 10 anos', 'Mais de 10 anos'] },
    { id: 'f_certificacoes', j: 'f', step: 2, title: 'Certificações', sub: 'Isso aumenta a confiança dos clientes.', q: 'Você tem registros ou certificações?', type: 'multi', other: true, opts: ['CREA', 'CAU', 'CRC', 'OAB', 'Conselho de saúde', 'NR-10', 'NR-35', 'ISO 9001', 'Alvará de funcionamento', 'Seguro de responsabilidade civil', 'Nenhum'], micro: 'Os documentos serão pedidos depois, no app.' },
    { id: 'f_registro', j: 'f', step: 2, title: 'Seu registro', q: 'Qual o número do seu registro no conselho e a UF?', type: 'text', max: 60, ph: 'Ex.: CREA-ES 123456', show: function (a) { return REG_AREAS.indexOf(a.f_area) > -1 || any(a.f_areas_extra, REG_AREAS); }, micro: 'Obrigatório para engenharia, arquitetura, jurídico, contábil e saúde.' },
    { id: 'f_estrutura', j: 'f', step: 2, title: 'Sua estrutura', q: 'Com o que você conta para atender?', type: 'multi', opts: ['Veículo próprio', 'Equipamentos próprios', 'Equipe técnica', 'Escritório ou loja', 'Plantão 24h', 'Nenhum destes'] },
    { id: 'f_formato', j: 'f', step: 2, title: 'Como você atende', q: 'Onde você atende seus clientes?', type: 'choice', opts: ['No meu espaço', 'Na casa ou empresa do cliente', 'Online', 'Híbrido'] },
    { id: 'f_brasil', j: 'f', step: 2, title: 'Atendimento online', q: 'Você atende clientes do Brasil inteiro?', type: 'choice', opts: ['Sim', 'Só alguns estados'], show: function (a) { return a.f_formato === 'Online'; } },
    { id: 'f_regioes', j: 'f', step: 2, title: 'Onde você atende', q: 'Quais cidades você atende e até que distância?', type: 'regions', show: function (a) { return a.f_formato !== 'Online' || a.f_brasil === 'Só alguns estados'; } },
    { id: 'f_capacidade', j: 'f', step: 2, title: 'Sua capacidade', q: 'Quantos atendimentos você faz por semana?', type: 'choice', opts: ['Até 5', '6 a 15', '16 a 30', 'Mais de 30'], micro: 'Uma estimativa já ajuda.' },
    { id: 'f_equipes', j: 'f', step: 2, title: 'Equipes em campo', q: 'Quantas equipes ou técnicos você tem em campo?', type: 'choice', opts: ['2 a 5', '6 a 15', 'Mais de 15'], show: function (a) { return a.f_capacidade === 'Mais de 30'; } },
    { id: 'f_disponibilidade', j: 'f', step: 2, title: 'Sua disponibilidade', q: 'Em quais dias e horários você atende?', type: 'group',
      parts: [{ key: 'dias', label: 'Dias', type: 'multi', opts: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] }, { key: 'turnos', label: 'Turnos', type: 'multi', opts: ['Manhã', 'Tarde', 'Noite'] }, { key: 'urgencias', label: 'Aceita urgências?', type: 'choice', opts: ['Sim', 'Não'] }] },
    { id: 'f_tabela', j: 'f', step: 3, title: 'Seus preços', q: 'Você gostaria de mostrar uma tabela de preços no seu perfil?', type: 'choice', opts: ['Sim', 'Talvez, depende do serviço', 'Não, prefiro fazer orçamento'], micro: 'Perfis com preço recebem mais pedidos.' },
    { id: 'f_precos', j: 'f', step: 3, title: 'Seus preços', sub: 'Opcional. Você pode completar depois.', q: 'Quer adiantar o preço de até 3 serviços?', type: 'textarea', req: false, max: 400, ph: 'Ex.:\nLimpeza de split — R$ 180\nInstalação de split 9.000 BTUs — R$ 450', show: function (a) { return a.f_tabela === 'Sim'; } },
    { id: 'f_ticket', j: 'f', step: 3, title: 'Ticket médio', sub: 'Opcional.', q: 'Quanto custa, em média, um serviço seu?', type: 'choice', req: false, opts: ['Até R$ 200', 'R$ 200 a 500', 'R$ 500 a 2.000', 'Acima de R$ 2.000'] },
    { id: 'f_pagamento', j: 'f', step: 3, title: 'Pagamento e nota', q: 'Como você recebe e emite nota?', type: 'group',
      parts: [{ key: 'formas', label: 'Formas de pagamento', type: 'multi', opts: ['Pix', 'Cartão', 'Boleto', 'Dinheiro'] }, { key: 'nota', label: 'Nota fiscal', type: 'choice', opts: ['NFS-e (serviço)', 'NF-e (produto)', 'Não emito'] }] },
    { id: 'f_contratos', j: 'f', step: 3, title: 'Contratos com empresas', q: 'Você atende contratos com empresas (contrato mensal, prazos de atendimento)?', type: 'choice', opts: ['Sim, já atendo', 'Quero começar', 'Não'], show: function (a) { return has(['10 a 49', '50 ou mais'], a.porte); } },
    { id: 'f_diferenciais', j: 'f', step: 3, title: 'Seus diferenciais', sub: 'O que faz um cliente escolher você?', q: 'Quais são seus diferenciais?', type: 'group',
      parts: [{ key: 'chips', label: 'Marque os que se aplicam', type: 'multi', opts: ['Garantia', 'Rapidez', 'Atendimento 24h', 'Preço justo', 'Experiência', 'Boas avaliações'] }, { key: 'texto', label: 'Conte com suas palavras (opcional)', type: 'textarea', max: 300, req: false }] },
    { id: 'f_clientes', j: 'f', step: 3, title: 'Seus clientes', q: 'Para quem você já trabalhou?', type: 'group',
      parts: [{ key: 'tipos', label: 'Tipos de cliente', type: 'multi', opts: ['Residencial', 'Empresas', 'Condomínios', 'Indústria', 'Setor público'] }, { key: 'links', label: 'Portfólio, Instagram ou site (opcional)', type: 'text', max: 200, req: false, ph: '@seuperfil ou seusite.com.br' }] },
    { id: 'f_dia', j: 'f', step: 3, title: 'Seu dia a dia', q: 'Como você consegue e organiza seus atendimentos hoje?', type: 'group',
      parts: [{ key: 'consegue', label: 'Consigo clientes por', type: 'multi', other: true, opts: ['Indicação', 'Instagram', 'Google', 'WhatsApp', 'Outras plataformas'] }, { key: 'organiza', label: 'Organizo minha agenda em', type: 'multi', other: true, opts: ['Caderno', 'WhatsApp', 'Planilha', 'App de agenda'] }] },
    // contato (comum)
    { id: 'contato', j: 'cf', step: 'last', title: 'Como falamos com você', sub: 'Quase lá.', q: 'Seus dados de contato', type: 'contact', micro: 'Não compartilhamos seus dados sem a sua autorização.' },
    { id: 'consent', j: 'cf', step: 'last', title: 'Sua autorização', q: 'Podemos entrar em contato sobre o seu cadastro?', type: 'consent', cta: 'Revisar respostas' }
  ];

  /* ---------- estado ---------- */
  var st = { j: null, a: {}, i: 0, view: 'intro' };
  function save() { try { localStorage.setItem(STORE, JSON.stringify({ j: st.j, a: st.a, i: st.i, t: Date.now() })); } catch (e) {} flashSaved(); }
  function load() { try { var d = JSON.parse(localStorage.getItem(STORE) || 'null'); return d && d.j ? d : null; } catch (e) { return null; } }
  function clearStore() { try { localStorage.removeItem(STORE); } catch (e) {} }

  function flow() {
    return S.filter(function (s) { return s.j.indexOf(st.j) > -1 && (!s.show || s.show(st.a)); });
  }
  function stepIndex(s) { var n = STEPS[st.j].length; return s.step === 'last' ? n - 1 : s.step; }

  /* ---------- util ---------- */
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  function h(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var root = document.getElementById('app');
  var savedT;
  function flashSaved() { var el = $('#saved'); if (!el) return; el.classList.add('on'); clearTimeout(savedT); savedT = setTimeout(function () { el.classList.remove('on'); }, 1500); }
  var CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  /* ---------- telas fixas ---------- */
  function renderIntro() {
    var d = load();
    root.innerHTML = '<section class="screen intro" aria-labelledby="t">' +
      '<p class="kicker">Cadastro FindDO</p><h1 id="t">Bem-vindo à FindDO</h1>' +
      '<p class="sub">Vamos encontrar os parceiros ideais para você. São perguntas rápidas, uma de cada vez.</p>' +
      '<p class="micro">Leva cerca de 4 a 6 minutos. Suas respostas ficam salvas neste aparelho se você precisar parar.</p>' +
      (d ? '<div class="resume"><p>Você tem um cadastro em andamento.</p><button class="btn pri" data-act="resume">Continuar de onde parei</button><button class="btn link" data-act="restart">Começar de novo</button></div>'
        : '<button class="btn pri big" data-act="start">Começar</button>') +
      '</section>';
  }
  function renderChoose() {
    root.innerHTML = '<section class="screen" aria-labelledby="t"><button class="back" data-act="intro">' + BACK + 'Voltar</button>' +
      '<h1 id="t" class="q">O que você quer fazer na FindDO?</h1><p class="sub">Escolha o caminho certo para você.</p>' +
      '<div class="journeys">' +
      '<button class="jcard" data-journey="c"><b>Quero contratar serviços</b><span>Encontrar fornecedores para minha empresa ou para mim.</span></button>' +
      '<button class="jcard" data-journey="f"><b>Quero oferecer serviços</b><span>Receber pedidos de clientes perto de mim.</span></button>' +
      '</div><p class="micro">Dá para fazer os dois depois.</p></section>';
  }

  /* ---------- tela de pergunta ---------- */
  function optionKeyHint(i) { return i < 9 ? '<kbd>' + (i + 1) + '</kbd>' : ''; }
  function chips(name, opts, val, multi, extraCls) {
    return opts.map(function (o, i) {
      var on = multi ? has(val, o) : val === o;
      return '<button type="button" class="opt ' + (extraCls || '') + (on ? ' on' : '') + '" data-opt="' + h(o) + '" data-name="' + h(name) + '" aria-pressed="' + on + '">' + optionKeyHint(i) + '<span>' + h(o) + '</span><i>' + CHECK + '</i></button>';
    }).join('');
  }
  function otherInput(name, val) {
    return '<label class="other"><span>Outro</span><input type="text" maxlength="80" data-other="' + h(name) + '" value="' + h(val || '') + '" placeholder="Escreva aqui"></label>';
  }

  function fieldHTML(s) {
    var a = st.a, v = a[s.id];
    switch (s.type) {
      case 'text':
        return '<input class="inp" id="f" type="text" maxlength="' + (s.max || 120) + '" value="' + h(v || '') + '" placeholder="' + h(s.ph || '') + '" autocomplete="off">';
      case 'textarea':
        return '<textarea class="inp" id="f" rows="5" maxlength="' + (s.max || 600) + '" placeholder="' + h(s.ph || '') + '">' + h(v || '') + '</textarea><p class="count"><span id="cnt">' + (v || '').length + '</span>/' + (s.max || 600) + '</p>';
      case 'cnpj':
        return '<input class="inp" id="f" type="text" inputmode="numeric" maxlength="18" value="' + h(v || '') + '" placeholder="00.000.000/0000-00"><p class="hint" id="cnpjinfo"></p>';
      case 'city':
        v = v || {};
        return '<div class="two"><label class="fld"><span>Estado</span><select class="inp" id="uf"><option value="">UF</option>' + UFS.map(function (u) { return '<option' + (v.uf === u ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select></label>' +
          '<label class="fld grow"><span>Cidade</span><input class="inp" id="city" list="cities" value="' + h(v.city || '') + '" placeholder="Ex.: Vitória" autocomplete="off"><datalist id="cities"></datalist></label></div>';
      case 'regions':
        v = v || { cidades: [], raio: 25 };
        return '<div class="tags" id="tags">' + (v.cidades || []).map(function (c) { return '<span class="tag">' + h(c) + '<button type="button" data-rm="' + h(c) + '" aria-label="Remover ' + h(c) + '">×</button></span>'; }).join('') + '</div>' +
          '<div class="addrow"><input class="inp" id="newcity" placeholder="Digite uma cidade e toque em Adicionar" list="cities"><datalist id="cities"></datalist><button type="button" class="btn sec" data-act="addcity">Adicionar</button></div>' +
          '<label class="fld"><span>Distância máxima a partir da sua base: <b id="rv">' + (v.raio || 25) + ' km</b></span><input type="range" id="raio" min="5" max="150" step="5" value="' + (v.raio || 25) + '"></label>';
      case 'choice':
        return '<div class="opts' + (s.opts.length > 6 ? ' grid' : '') + '">' + searchBox(s) + chips(s.id, s.opts, v, false) + '</div>' + (s.other ? otherInput(s.id, v && s.opts.indexOf(v) < 0 ? v : '') : '');
      case 'multi':
        var opts = s.exclude ? s.opts.filter(function (o) { return o !== a[s.exclude]; }) : s.opts;
        var vals = v || [], others = vals.filter(function (x) { return opts.indexOf(x) < 0; });
        return '<div class="opts' + (opts.length > 6 ? ' grid' : '') + '">' + searchBox(s) + chips(s.id, opts, vals, true) + '</div>' + (s.other ? otherInput(s.id, others.join(', ')) : '');
      case 'rank':
        var r = v || [];
        return '<div class="opts">' + s.opts.map(function (o) { var n = r.indexOf(o); return '<button type="button" class="opt rank' + (n > -1 ? ' on' : '') + '" data-rank="' + h(o) + '" aria-pressed="' + (n > -1) + '"><kbd>' + (n > -1 ? n + 1 : '') + '</kbd><span>' + h(o) + '</span></button>'; }).join('') + '</div>';
      case 'areaServices':
        var from = [].concat(s.from).reduce(function (acc, k) { return acc.concat(a[k] || []); }, []).filter(function (x) { return AREAS[x]; });
        var sv = v || {};
        return from.map(function (ar) { return '<div class="area"><p class="area-name">' + h(ar) + '</p><div class="opts grid">' + chips(s.id + '::' + ar, AREAS[ar], sv[ar] || [], true) + '</div></div>'; }).join('');
      case 'group':
        v = v || {};
        return s.parts.map(function (p) {
          var pv = v[p.key];
          var inner = p.type === 'choice' ? '<div class="opts row">' + chips(s.id + '.' + p.key, p.opts, pv, false) + '</div>'
            : p.type === 'multi' ? '<div class="opts row">' + chips(s.id + '.' + p.key, p.opts, (pv || []).filter(function (x) { return p.opts.indexOf(x) > -1; }), true) + '</div>' + (p.other ? otherInput(s.id + '.' + p.key, (pv || []).filter(function (x) { return p.opts.indexOf(x) < 0; }).join(', ')) : '')
            : p.type === 'textarea' ? '<textarea class="inp" rows="3" maxlength="' + (p.max || 300) + '" data-part="' + p.key + '">' + h(pv || '') + '</textarea>'
            : '<input class="inp" type="text" maxlength="' + (p.max || 120) + '" data-part="' + p.key + '" value="' + h(pv || '') + '" placeholder="' + h(p.ph || '') + '">';
          return '<div class="part"><p class="part-label">' + h(p.label) + (p.req === false ? '' : '') + '</p>' + inner + '</div>';
        }).join('');
      case 'contact':
        v = v || {};
        return '<label class="fld"><span>Seu nome</span><input class="inp" id="cn" autocomplete="name" maxlength="120" value="' + h(v.nome || '') + '"></label>' +
          (st.j === 'c' && !isPF(a) ? '<label class="fld"><span>Seu cargo</span><input class="inp" id="cc" maxlength="80" value="' + h(v.cargo || '') + '" placeholder="Ex.: Gerente de compras"></label>' : '') +
          '<label class="fld"><span>E-mail</span><input class="inp" id="ce" type="email" autocomplete="email" maxlength="160" value="' + h(v.email || '') + '" placeholder="voce@empresa.com.br"></label>' +
          '<label class="fld"><span>WhatsApp com DDD</span><input class="inp" id="cw" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="' + h(v.whatsapp || '') + '" placeholder="(27) 99999-9999"></label>';
      case 'consent':
        v = v || {};
        return '<label class="ck"><input type="checkbox" id="ok"' + (v.ok ? ' checked' : '') + '><span>Autorizo a FindDO a usar meus dados para analisar este cadastro e entrar em contato comigo, conforme a <a href="/privacidade/" target="_blank" rel="noopener">Política de Privacidade</a>.</span></label>' +
          (st.j === 'f' ? '<label class="ck"><input type="checkbox" id="terms"' + (v.terms ? ' checked' : '') + '><span>Li e aceito os <a href="/termos/" target="_blank" rel="noopener">Termos de Uso</a>.</span></label>' : '') +
          '<div class="part"><p class="part-label">Como prefere ser contatado?</p><div class="opts row">' + chips('consent.canal', ['WhatsApp', 'E-mail', 'Ligação'], v.canal, false) + '</div></div>';
    }
    return '';
  }
  function searchBox(s) { return s.search ? '<input class="inp search" id="flt" type="search" placeholder="Digite para filtrar" autocomplete="off">' : ''; }

  function renderQ() {
    var F = flow(); if (st.i >= F.length) st.i = F.length - 1; if (st.i < 0) st.i = 0;
    var s = F[st.i], steps = STEPS[st.j], si = stepIndex(s);
    var autoAdvance = s.type === 'choice';
    var bar = steps.map(function (n, k) { return '<span class="seg' + (k < si ? ' done' : k === si ? ' cur' : '') + '"><i style="width:' + (k < si ? 100 : k === si ? Math.round(100 * posInStep(F, s) ) : 0) + '%"></i></span>'; }).join('');
    root.innerHTML = '<section class="screen q-screen" aria-labelledby="t">' +
      '<div class="topbar"><button class="back" data-act="prev">' + BACK + 'Voltar</button><span class="stepno">Etapa ' + (si + 1) + ' de ' + steps.length + '</span></div>' +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + steps.length + '" aria-valuenow="' + (si + 1) + '" aria-label="Progresso">' + bar + '</div>' +
      '<p class="kicker">' + h(steps[si]) + '</p>' +
      '<h1 id="t" class="title">' + h(s.title) + '</h1>' + (s.sub ? '<p class="sub">' + h(s.sub) + '</p>' : '') +
      '<p class="q">' + h(s.q) + (s.req === false ? ' <em>(opcional)</em>' : '') + '</p>' +
      '<div class="field" id="field">' + fieldHTML(s) + '</div>' +
      (s.micro ? '<p class="micro">' + h(s.micro) + '</p>' : '') +
      '<p class="err" id="err" role="alert"></p>' +
      '<div class="foot"><span class="saved" id="saved">' + CHECK + ' Salvo</span><button class="btn pri" data-act="next">' + h(s.cta || (autoAdvance ? 'Continuar' : 'Continuar')) + ' <kbd class="enter">Enter ↵</kbd></button></div>' +
      '</section>';
    var f = $('#f') || $('#field input, #field textarea');
    if (f && window.matchMedia('(min-width: 700px)').matches) f.focus();
    if (s.type === 'city' || s.type === 'regions') loadCities();
  }
  function posInStep(F, s) {
    var same = F.filter(function (x) { return stepIndex(x) === stepIndex(s); });
    return (same.indexOf(s)) / Math.max(1, same.length);
  }

  /* ---------- leitura e validação ---------- */
  function readOther(name) { var el = document.querySelector('[data-other="' + name + '"]'); return el ? el.value.trim() : ''; }
  function collect(s) {
    var a = st.a;
    switch (s.type) {
      case 'text': case 'textarea': case 'cnpj': a[s.id] = $('#f').value.trim(); break;
      case 'city': a[s.id] = { uf: $('#uf').value, city: $('#city').value.trim() }; break;
      case 'regions': var r = a[s.id] || { cidades: [] }; r.raio = +$('#raio').value; a[s.id] = r; break;
      case 'choice': if (s.other) { var o = readOther(s.id); if (o) a[s.id] = o; } break;
      case 'multi': if (s.other) { var base = (a[s.id] || []).filter(function (x) { return s.opts.indexOf(x) > -1; }); var ot = readOther(s.id); a[s.id] = ot ? base.concat(ot.split(',').map(function (x) { return x.trim(); }).filter(Boolean)) : base; } break;
      case 'group':
        var g = a[s.id] || {};
        s.parts.forEach(function (p) {
          if (p.type === 'text' || p.type === 'textarea') { var el = document.querySelector('[data-part="' + p.key + '"]'); g[p.key] = el ? el.value.trim() : ''; }
          if (p.type === 'multi' && p.other) { var b = (g[p.key] || []).filter(function (x) { return p.opts.indexOf(x) > -1; }); var t = readOther(s.id + '.' + p.key); g[p.key] = t ? b.concat(t.split(',').map(function (x) { return x.trim(); }).filter(Boolean)) : b; }
        });
        a[s.id] = g; break;
      case 'contact': a[s.id] = { nome: $('#cn').value.trim(), cargo: $('#cc') ? $('#cc').value.trim() : '', email: $('#ce').value.trim(), whatsapp: $('#cw').value.trim() }; break;
      case 'consent': var c = a[s.id] || {}; c.ok = $('#ok').checked; c.terms = $('#terms') ? $('#terms').checked : true; a[s.id] = c; break;
    }
  }
  function cnpjValid(c) {
    c = (c || '').replace(/\D/g, ''); if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false;
    var calc = function (n) { var w = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2], s = 0; for (var i = 0; i < n; i++) s += +c[i] * w[i]; var r = s % 11; return r < 2 ? 0 : 11 - r; };
    return calc(12) === +c[12] && calc(13) === +c[13];
  }
  function validate(s) {
    var v = st.a[s.id], req = s.req !== false;
    switch (s.type) {
      case 'text': if (req && (!v || v.length < 2)) return 'Escreva pelo menos 2 letras para continuar.'; break;
      case 'textarea': if (req && (!v || v.length < 5)) return 'Conte um pouco mais, em poucas palavras.'; break;
      case 'cnpj': if (!cnpjValid(v)) return 'Esse CNPJ não parece válido. Confira os 14 números e tente de novo.'; break;
      case 'city': if (!v || !v.uf) return 'Escolha o estado.'; if (!v.city || v.city.length < 2) return 'Escreva a cidade.'; break;
      case 'regions': if (!v || !(v.cidades || []).length) return 'Adicione pelo menos uma cidade.'; break;
      case 'choice': if (req && !v) return 'Escolha uma opção para continuar.'; break;
      case 'multi': if (req && !(v || []).length) return 'Escolha pelo menos uma opção.'; break;
      case 'rank': if ((v || []).length < s.max) return 'Toque em ' + s.max + ' opções, da mais importante para a menos.'; break;
      case 'areaServices': break;
      case 'group':
        for (var k = 0; k < s.parts.length; k++) { var p = s.parts[k], pv = (v || {})[p.key]; if (p.req === false || p.type === 'text' || p.type === 'textarea') continue; if (p.type === 'choice' && !pv) return 'Responda "' + p.label + '".'; if (p.type === 'multi' && !(pv || []).length) return 'Marque pelo menos uma opção em "' + p.label + '".'; }
        break;
      case 'contact':
        if (!v.nome || v.nome.length < 2) return 'Digite seu nome.';
        if (!/^\S+@\S+\.\S+$/.test(v.email)) return 'Esse e-mail parece incompleto. Confira e tente de novo.';
        if (v.whatsapp.replace(/\D/g, '').length < 10) return 'Digite o WhatsApp com DDD, por exemplo (27) 99999-9999.';
        break;
      case 'consent': if (!v.ok) return 'Para enviar, marque a autorização de contato.'; if (!v.terms) return 'Para enviar como fornecedor, aceite os Termos de Uso.'; break;
    }
    return '';
  }

  /* ---------- navegação ---------- */
  function next() {
    var F = flow(), s = F[st.i]; collect(s);
    var e = validate(s); if (e) { showErr(e); return; }
    save();
    var F2 = flow(), idx = F2.indexOf(s);
    if (idx === F2.length - 1) { st.view = 'review'; render(); return; }
    st.i = idx + 1; save(); render('fwd');
  }
  function prev() {
    if (st.view === 'review') { st.view = 'q'; st.i = flow().length - 1; render('back'); return; }
    var F = flow(), s = F[st.i]; try { collect(s); } catch (e) {}
    if (st.i === 0) { st.view = 'choose'; render('back'); return; }
    st.i--; save(); render('back');
  }
  function showErr(m) { var el = $('#err'); el.textContent = m; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  /* ---------- revisão, envio e sucesso ---------- */
  function fmt(s, v) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '—';
    switch (s.type) {
      case 'city': return v.city + ' – ' + v.uf;
      case 'regions': return (v.cidades || []).join(', ') + ' · até ' + v.raio + ' km';
      case 'multi': case 'rank': return v.join(', ');
      case 'areaServices': return Object.keys(v).map(function (k) { return v[k].length ? k + ': ' + v[k].join(', ') : ''; }).filter(Boolean).join(' · ') || '—';
      case 'group': return s.parts.map(function (p) { var pv = v[p.key]; if (!pv || (Array.isArray(pv) && !pv.length)) return ''; return p.label + ': ' + (Array.isArray(pv) ? pv.join(', ') : pv); }).filter(Boolean).join(' · ') || '—';
      case 'contact': return [v.nome, v.cargo, v.email, v.whatsapp].filter(Boolean).join(' · ');
      case 'consent': return (v.ok ? 'Autorizado' : 'Não autorizado') + (v.canal ? ' · contato por ' + v.canal : '');
    }
    return String(v);
  }
  function renderReview() {
    var F = flow(), steps = STEPS[st.j], html = '';
    steps.forEach(function (name, k) {
      var items = F.filter(function (s) { return stepIndex(s) === k; });
      html += '<div class="rv-group"><p class="kicker">' + h(name) + '</p>' + items.map(function (s) {
        return '<button class="rv-item" data-edit="' + F.indexOf(s) + '"><span class="rv-q">' + h(s.q) + '</span><span class="rv-a">' + h(fmt(s, st.a[s.id])) + '</span><span class="rv-e">Editar</span></button>';
      }).join('') + '</div>';
    });
    root.innerHTML = '<section class="screen review" aria-labelledby="t"><div class="topbar"><button class="back" data-act="prev">' + BACK + 'Voltar</button><span class="stepno">Revisão</span></div>' +
      '<h1 id="t" class="title">Confira suas respostas</h1><p class="sub">Toque em qualquer item para editar.</p>' + html +
      '<input class="hp" id="site" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="err" id="err" role="alert"></p><div class="foot"><span></span><button class="btn pri" data-act="submit">Enviar cadastro</button></div></section>';
  }
  function payload() {
    var a = st.a, F = flow(), c = a.contato || {}, loc = a.local || {};
    return {
      journey: st.j === 'c' ? 'cliente' : 'fornecedor',
      company_name: a.nome || null,
      person_type: a.tipo || null,
      cnpj: isPF(a) ? null : (a.cnpj || '').replace(/\D/g, '') || null,
      city: loc.city || null, uf: loc.uf || null,
      segment: st.j === 'c' ? (a.c_segmento || null) : (a.f_area || null),
      size: a.porte || (isPF(a) ? 'Só eu' : null),
      urgency: a.c_urgencia || null,
      contact_name: c.nome || null, email: c.email || null, whatsapp: c.whatsapp || null,
      consent: !!(a.consent && a.consent.ok), consent_version: 'privacidade-2026-12-04',
      form_version: VERSION,
      answers: F.map(function (s) { return { id: s.id, etapa: STEPS[st.j][stepIndex(s)], pergunta: s.q, resposta: fmt(s, a[s.id]), valor: a[s.id] == null ? null : a[s.id] }; })
    };
  }
  function submit(btn) {
    if ($('#site') && $('#site').value) return;
    btn.disabled = true; btn.textContent = 'Enviando…';
    fetch(SB, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(payload()) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); clearStore(); st.view = 'done'; render(); })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Tentar de novo';
        var p = payload(), txt = 'Cadastro FindDO (' + p.journey + ')\n\n' + p.answers.map(function (x) { return x.pergunta + '\n' + x.resposta; }).join('\n\n');
        $('#err').innerHTML = 'Não conseguimos enviar agora. Suas respostas continuam salvas. Tente de novo em instantes ou <a href="mailto:contato@finddo.com.br?subject=' + encodeURIComponent('Cadastro FindDO') + '&body=' + encodeURIComponent(txt.slice(0, 1800)) + '">envie por e-mail</a>.';
      });
  }
  function renderDone() {
    var n = ((st.a.contato || {}).nome || '').split(' ')[0];
    var urgent = st.a.c_urgencia === 'Hoje ou amanhã';
    root.innerHTML = '<section class="screen done" aria-labelledby="t"><div class="tick">' + CHECK + '</div>' +
      '<h1 id="t" class="title">' + (n ? 'Tudo certo, ' + h(n) + '!' : 'Tudo certo!') + '</h1>' +
      '<p class="sub">' + (st.j === 'c' ? 'Recebemos seu cadastro. Nossa equipe responde em até 2 dias úteis' + (urgent ? ', e pedidos para hoje ou amanhã têm prioridade.' : '.') : 'Seu cadastro de fornecedor foi enviado. Vamos analisar seus dados e responder em até 3 dias úteis.') + '</p>' +
      '<a class="btn pri" href="/">Conhecer a FindDO</a></section>';
  }

  /* ---------- render ---------- */
  function render(dir) {
    if (st.view === 'intro') renderIntro();
    else if (st.view === 'choose') renderChoose();
    else if (st.view === 'review') renderReview();
    else if (st.view === 'done') renderDone();
    else renderQ();
    var sc = $('.screen'); if (sc && dir) sc.classList.add(dir === 'back' ? 'in-back' : 'in-fwd');
    window.scrollTo(0, 0);
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t || !root.contains(t)) return;
    var act = t.dataset.act;
    if (act === 'start') { st.view = 'choose'; render('fwd'); return; }
    if (act === 'resume') { var d = load(); st.j = d.j; st.a = d.a || {}; st.i = d.i || 0; st.view = 'q'; render('fwd'); return; }
    if (act === 'restart') { clearStore(); st = { j: null, a: {}, i: 0, view: 'choose' }; render('fwd'); return; }
    if (act === 'intro') { st.view = 'intro'; render('back'); return; }
    if (t.dataset.journey) { if (st.j !== t.dataset.journey) { st.a = {}; st.i = 0; } st.j = t.dataset.journey; st.view = 'q'; save(); render('fwd'); return; }
    if (act === 'next') { next(); return; }
    if (act === 'prev') { prev(); return; }
    if (act === 'submit') { submit(t); return; }
    if (t.dataset.edit) { st.i = +t.dataset.edit; st.view = 'q'; render('back'); return; }
    if (act === 'addcity') { addCity(); return; }
    if (t.dataset.rm) { var r = st.a.f_regioes; r.cidades = r.cidades.filter(function (c) { return c !== t.dataset.rm; }); t.parentNode.remove(); save(); return; }
    if (t.dataset.rank) { var s = flow()[st.i], rv = st.a[s.id] || [], o = t.dataset.rank, k = rv.indexOf(o); if (k > -1) rv.splice(k, 1); else if (rv.length < s.max) rv.push(o); st.a[s.id] = rv; save(); $('#field').innerHTML = fieldHTML(s); return; }
    if (t.dataset.opt != null) { pick(t); }
  });
  function pick(t) {
    var F = flow(), s = F[st.i], name = t.dataset.name, o = t.dataset.opt, a = st.a;
    if (name.indexOf('::') > -1) { // serviços por área
      var parts = name.split('::'), m = a[parts[0]] || {}, arr = m[parts[1]] || [];
      arr = has(arr, o) ? arr.filter(function (x) { return x !== o; }) : arr.concat(o); m[parts[1]] = arr; a[parts[0]] = m;
      t.classList.toggle('on'); t.setAttribute('aria-pressed', t.classList.contains('on')); save(); return;
    }
    if (name.indexOf('.') > -1) { // grupo
      var gp = name.split('.'), gs = gp[0] === 'consent' ? { parts: [{ key: 'canal', type: 'choice' }] } : s, part = gs.parts.filter(function (p) { return p.key === gp[1]; })[0], g = a[gp[0]] || {};
      if (part.type === 'choice') { g[gp[1]] = o; t.parentNode.querySelectorAll('.opt').forEach(function (b) { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); }); }
      else { var cur = g[gp[1]] || []; g[gp[1]] = has(cur, o) ? cur.filter(function (x) { return x !== o; }) : cur.concat(o); t.classList.toggle('on'); t.setAttribute('aria-pressed', t.classList.contains('on')); }
      a[gp[0]] = g; save(); return;
    }
    if (s.type === 'choice') {
      a[s.id] = o; var oth = document.querySelector('[data-other="' + s.id + '"]'); if (oth) oth.value = '';
      t.parentNode.querySelectorAll('.opt').forEach(function (b) { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); });
      save(); setTimeout(next, 280); return;
    }
    if (s.type === 'multi') {
      var v = a[s.id] || [];
      if (o === 'Nenhum' || o === 'Nenhum destes') v = has(v, o) ? [] : [o];
      else { v = v.filter(function (x) { return x !== 'Nenhum' && x !== 'Nenhum destes'; }); if (has(v, o)) v = v.filter(function (x) { return x !== o; }); else { if (s.max && v.filter(function (x) { return s.opts.indexOf(x) > -1; }).length >= s.max) { showErr('Você pode escolher até ' + s.max + '.'); return; } v = v.concat(o); } }
      a[s.id] = v; save(); var keep = ($('#flt') || {}).value; $('#field').innerHTML = fieldHTML(s); if (keep) { $('#flt').value = keep; filterOpts(keep); }
    }
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'flt') { filterOpts(t.value); return; }
    if (t.id === 'cnt' || (t.id === 'f' && t.tagName === 'TEXTAREA')) { var c = $('#cnt'); if (c) c.textContent = t.value.length; }
    if (t.id === 'raio') { $('#rv').textContent = t.value + ' km'; }
    if (t.id === 'cw') { var d = t.value.replace(/\D/g, '').slice(0, 11); t.value = d.length > 6 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4) : d.length > 2 ? '(' + d.slice(0, 2) + ') ' + d.slice(2) : d; }
    if (t.id === 'f' && flow()[st.i] && flow()[st.i].type === 'cnpj') {
      var n = t.value.replace(/\D/g, '').slice(0, 14);
      t.value = n.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
      if (n.length === 14) lookupCnpj(n);
    }
    if (t.dataset.other != null && flow()[st.i] && flow()[st.i].type === 'choice' && t.value) { document.querySelectorAll('.opt.on').forEach(function (b) { b.classList.remove('on'); }); }
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'uf') loadCities(); });
  document.addEventListener('keydown', function (e) {
    if (st.view !== 'q' && st.view !== 'review') { if (e.key === 'Enter' && st.view === 'intro') { var b = $('[data-act="start"],[data-act="resume"]'); if (b) b.click(); } return; }
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === 'Enter' && !e.shiftKey && tag !== 'textarea' && tag !== 'button' && tag !== 'a') {
      if (e.target.id === 'newcity') { e.preventDefault(); addCity(); return; }
      e.preventDefault(); if (st.view === 'review') { var sb = $('[data-act="submit"]'); if (sb) submit(sb); } else next(); return;
    }
    if (st.view === 'q' && tag !== 'input' && tag !== 'textarea' && tag !== 'select' && /^[1-9]$/.test(e.key)) {
      var s = flow()[st.i]; if (s.type !== 'choice' && s.type !== 'multi') return;
      var btns = document.querySelectorAll('#field > .opts > .opt'); var bt = btns[+e.key - 1]; if (bt) bt.click();
    }
  });
  function filterOpts(q) {
    var n = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    document.querySelectorAll('#field .opt').forEach(function (b) { b.hidden = n && b.dataset.opt.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(n) < 0; });
  }
  function addCity() {
    var el = $('#newcity'), v = el.value.trim(); if (!v) return;
    var r = st.a.f_regioes || { cidades: [], raio: 25 }; r.raio = +$('#raio').value;
    if (!has(r.cidades, v)) r.cidades.push(v);
    st.a.f_regioes = r; save(); $('#field').innerHTML = fieldHTML(flow()[st.i]); loadCities(); $('#newcity').focus();
  }

  /* ---------- serviços externos (gratuitos) ---------- */
  var cityCache = {};
  function loadCities() {
    var uf = ($('#uf') && $('#uf').value) || ((st.a.local || {}).uf) || '';
    var dl = $('#cities'); if (!dl || !uf) return;
    var fill = function (list) { dl.innerHTML = list.map(function (n) { return '<option value="' + h(n) + '">'; }).join(''); };
    if (cityCache[uf]) return fill(cityCache[uf]);
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados/' + uf + '/municipios').then(function (r) { return r.json(); })
      .then(function (d) { cityCache[uf] = d.map(function (m) { return m.nome; }); fill(cityCache[uf]); }).catch(function () {});
  }
  function lookupCnpj(n) {
    var info = $('#cnpjinfo'); if (!cnpjValid(n)) { info.textContent = 'Confira os números: esse CNPJ não é válido.'; info.className = 'hint bad'; return; }
    info.textContent = 'Buscando na Receita…'; info.className = 'hint';
    fetch('https://brasilapi.com.br/api/cnpj/v1/' + n).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var nome = d.nome_fantasia || d.razao_social || '';
      if (nome && !st.a.nome) st.a.nome = titleCase(nome);
      if (d.municipio && d.uf && !(st.a.local && st.a.local.city)) st.a.local = { uf: d.uf, city: titleCase(d.municipio) };
      st.a.cnpj_dados = { razao_social: d.razao_social, cnae: d.cnae_fiscal_descricao, situacao: d.descricao_situacao_cadastral };
      info.innerHTML = CHECK + ' ' + h(d.razao_social || 'CNPJ encontrado') + (d.municipio ? ' · ' + h(titleCase(d.municipio)) + ' – ' + h(d.uf) : '');
      info.className = 'hint good'; save();
    }).catch(function () { info.textContent = 'Não encontramos os dados agora, mas você pode continuar.'; info.className = 'hint'; });
  }
  function titleCase(s) { return String(s).toLowerCase().replace(/(^|\s|-)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, function (w) { return w.toLowerCase(); }); }

  // ?j=c ou ?j=f abre direto numa jornada (para links diferentes por público)
  try { var qj = new URLSearchParams(location.search).get('j'); if ((qj === 'c' || qj === 'f') && !load()) { st.j = qj; st.view = 'q'; } } catch (e) {}
  render();
})();

/* Desperta — assistente da mobilização @despertaczo.
   Respostas prontas e aprovadas. Sem coleta de dados, sem chamadas de rede. */
(function () {
  'use strict';

  var ACOES = {
    assinar: { texto: '✍️ Assinar agora', href: '/' },
    relatar: { texto: '💬 Relatar meu atendimento', href: '/relatos' },
    instagram: { texto: 'Instagram @despertaczo', href: 'https://instagram.com/despertaczo', externa: true }
  };

  var BOAS_VINDAS = 'Olá! Eu sou a Desperta, assistente da mobilização @despertaczo. 💚\n\nPosso te explicar o abaixo-assinado, como relatar seu atendimento no HCC e quais são os canais oficiais.\n\nSó um aviso importante: eu não sou um canal oficial do HCC nem da Prefeitura. Sou da mobilização cidadã de Carazinho.';

  /* Cada intenção: palavras-chave (sem acento), resposta e botões de ação. */
  var INTENCOES = [
    {
      id: 'emergencia',
      chaves: ['emergencia', 'urgente', 'passando mal', 'infarto', 'desmai', 'sangrando', 'acidente', 'socorro', 'samu'],
      resposta: 'Se é uma emergência de saúde, ligue agora para o SAMU: 192. 🚑\n\nNão espere por aqui: eu sou só uma assistente de informações da mobilização e não consigo acionar atendimento.',
      acoes: []
    },
    {
      id: 'quantas',
      chaves: ['quantas assinaturas', 'quantos assinaram', 'numero de assinaturas', 'meta', 'faltam', 'contador'],
      resposta: 'O número atualizado de assinaturas fica no contador da página inicial, porque ele muda conforme as pessoas assinam. ✍️\n\nNossa meta é chegar a 500 assinaturas. Se você ainda não assinou, a sua conta muito!',
      acoes: ['assinar']
    },
    {
      id: 'anonimato',
      chaves: ['anonimo', 'anonima', 'anonimato', 'nome aparece', 'meu nome', 'identificado', 'aprovado', 'aprovacao', 'publicado', 'publica'],
      resposta: 'O anonimato é o padrão: você não precisa se identificar para relatar.\n\nNenhum relato aparece na página pública antes de ser aprovado pela mobilização. E mesmo aprovado, ele é mostrado sem nome e sem telefone, só com a experiência contada.\n\nSe você optar por deixar nome e telefone para contato, esses dados ficam privados e nunca são publicados.',
      acoes: ['relatar']
    },
    {
      id: 'privacidade',
      chaves: ['privacidade', 'dados', 'seguro', 'seguranca', 'prontuario', 'exame', 'informacao pessoal'],
      resposta: 'Sua privacidade é levada a sério. 🔒\n\nAo relatar, não inclua nome de pacientes, número de prontuário, exames ou dados médicos que identifiquem alguém. Conte só a sua experiência.\n\nNome e telefone de contato, quando a pessoa decide deixar, ficam privados: nunca aparecem na página pública.',
      acoes: ['relatar']
    },
    {
      id: 'assinar',
      chaves: ['assinar', 'assinatura', 'abaixo-assinado', 'abaixo assinado', 'apoiar', 'participar'],
      resposta: 'Assinar é rapidinho: na página inicial, toque em “Quero assinar” e preencha seus dados. ✍️\n\nCada assinatura mostra que Carazinho quer transparência, participação popular e prestação de contas na gestão do HCC.',
      acoes: ['assinar']
    },
    {
      id: 'relatar',
      chaves: ['relatar', 'relato', 'depoimento', 'contar', 'atendimento', 'experiencia', 'reclamacao', 'reclamar'],
      resposta: 'Você pode contar como foi seu atendimento no HCC na nossa página de relatos. 💬\n\nO relato pode ser anônimo, e ele só aparece publicamente depois de ser aprovado, sempre sem nome e sem telefone.\n\nSua experiência ajuda a cidade a entender o que precisa melhorar e o que precisa ser apurado.',
      acoes: ['relatar', 'assinar']
    },
    {
      id: 'direitos',
      chaves: ['direito', 'direitos', 'paciente', 'sus', 'lei'],
      resposta: 'Quem usa o SUS tem direitos garantidos, como atendimento digno e respeitoso, informação clara sobre o próprio tratamento, sigilo das informações de saúde e acesso ao prontuário.\n\nSe algo não foi respeitado, você pode registrar nos canais oficiais, como a Ouvidoria do SUS, pelo telefone 136. E também pode relatar sua experiência aqui na mobilização, de forma anônima.',
      acoes: ['relatar']
    },
    {
      id: 'canais-oficiais',
      chaves: ['ouvidoria', 'canal oficial', 'canais oficiais', 'prefeitura', 'secretaria', 'denuncia', 'denunciar', '136', 'oficial'],
      resposta: 'Os canais oficiais são estes:\n\n📞 Ouvidoria do SUS: 136 (reclamações, denúncias e informações sobre serviços de saúde)\n🚑 SAMU: 192 (emergências)\n\nA nossa mobilização não substitui esses canais. Aqui, a gente reúne assinaturas e relatos para cobrar transparência e prestação de contas.',
      acoes: ['relatar', 'assinar']
    },
    {
      id: 'mobilizacao',
      chaves: ['mobilizacao', 'o que e', 'objetivo', 'proposta', 'defende', 'querem', 'hcc', 'hospital', 'gestao', 'transparencia'],
      resposta: 'A mobilização @despertaczo é um movimento cidadão de Carazinho por um HCC melhor. 💚\n\nDefendemos três coisas: transparência, participação popular e prestação de contas na gestão do hospital.\n\nNão é contra pessoas: é a favor de que a população saiba como o hospital é gerido e possa participar das decisões. O abaixo-assinado e os relatos de atendimento são as nossas ferramentas para isso.',
      acoes: ['assinar', 'relatar']
    },
    {
      id: 'quem-organiza',
      chaves: ['quem organiza', 'quem e voce', 'quem criou', 'responsavel', 'despertaczo', 'instagram', 'contato', 'falar com'],
      resposta: 'Quem organiza é a mobilização cidadã @despertaczo, de Carazinho. Eu sou a Desperta, a assistente virtual dela aqui no site. 💚\n\nPara falar diretamente com a mobilização, o melhor caminho é o Instagram @despertaczo.',
      acoes: ['instagram']
    },
    {
      id: 'saudacao',
      chaves: ['ola', 'oi', 'bom dia', 'boa tarde', 'boa noite', 'eai', 'opa'],
      resposta: 'Olá! Que bom te ver por aqui. 💚\n\nPosso te explicar o abaixo-assinado, como relatar seu atendimento no HCC ou quais são os canais oficiais. É só tocar em uma das opções ou escrever sua dúvida.',
      acoes: []
    },
    {
      id: 'agradecimento',
      chaves: ['obrigado', 'obrigada', 'valeu', 'agradeco', 'tchau', 'ate mais'],
      resposta: 'Eu que agradeço! 💚\n\nSe ainda não assinou, sua assinatura faz diferença para Carazinho. E compartilhe com quem também quer um HCC melhor.',
      acoes: ['assinar']
    }

  ];

  var FALLBACK = {
    resposta: 'Essa eu ainda não sei responder, e prefiro ser honesta a inventar. 🙏\n\nPosso te ajudar com o abaixo-assinado, os relatos de atendimento, direitos do paciente e canais oficiais: é só tocar em uma das opções abaixo.\n\nSe a sua dúvida for outra, fala direto com a mobilização no Instagram @despertaczo.',
    acoes: ['instagram', 'assinar', 'relatar']
  };

  var PERGUNTAS_FREQUENTES = [
    ['Mobilização', 'O que é a mobilização?'],
    ['Assinar', 'Como assino o abaixo-assinado?'],
    ['Relatar', 'Como relato meu atendimento?'],
    ['Anônimo?', 'Meu relato é anônimo?'],
    ['Canais oficiais', 'Quais são os canais oficiais?']
  ];

  function normalizar(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function responder(pergunta) {
    var texto = ' ' + normalizar(pergunta) + ' ';
    for (var i = 0; i < INTENCOES.length; i++) {
      var intencao = INTENCOES[i];
      for (var j = 0; j < intencao.chaves.length; j++) {
        var chave = intencao.chaves[j];
        var achou = chave.length <= 3 ? texto.indexOf(' ' + chave + ' ') !== -1 : texto.indexOf(chave) !== -1;
        if (achou) return intencao;
      }
    }
    return FALLBACK;
  }

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }

  var botao = el('button', 'desperta-botao', '💬 Falar com a Desperta');
  botao.type = 'button';
  botao.setAttribute('aria-haspopup', 'dialog');
  botao.setAttribute('aria-expanded', 'false');

  var painel = el('section', 'desperta-painel');
  painel.hidden = true;
  painel.setAttribute('role', 'dialog');
  painel.setAttribute('aria-modal', 'false');
  painel.setAttribute('aria-label', 'Chat com a Desperta, assistente da mobilização');

  var topo = el('div', 'desperta-topo');
  var tituloBox = el('div');
  tituloBox.appendChild(el('h2', '', 'Desperta 💚'));
  tituloBox.appendChild(el('p', '', 'Assistente da mobilização @despertaczo. Não é canal oficial do HCC nem da Prefeitura.'));
  var fechar = el('button', 'desperta-fechar', '×');
  fechar.type = 'button';
  fechar.setAttribute('aria-label', 'Fechar chat');
  topo.appendChild(tituloBox);
  topo.appendChild(fechar);

  var mensagens = el('div', 'desperta-mensagens');
  mensagens.setAttribute('aria-live', 'polite');

  var chips = el('div', 'desperta-chips');
  chips.setAttribute('aria-label', 'Perguntas frequentes');

  var form = el('form', 'desperta-form');
  var input = el('input', 'desperta-input');
  input.type = 'text';
  input.placeholder = 'Escreva sua dúvida…';
  input.setAttribute('aria-label', 'Escreva sua dúvida para a Desperta');
  input.autocomplete = 'off';
  var enviar = el('button', 'desperta-enviar', 'Enviar');
  enviar.type = 'submit';
  form.appendChild(input);
  form.appendChild(enviar);

  painel.appendChild(topo);
  painel.appendChild(mensagens);
  painel.appendChild(chips);
  painel.appendChild(form);
  document.body.appendChild(botao);
  document.body.appendChild(painel);

  function rolar() { mensagens.scrollTop = mensagens.scrollHeight; }

  function adicionarMensagem(texto, quem) {
    mensagens.appendChild(el('div', 'desperta-msg ' + quem, texto));
    rolar();
  }

  function adicionarAcoes(ids) {
    if (!ids || !ids.length) return;
    var box = el('div', 'desperta-acoes');
    ids.forEach(function (id, indice) {
      var acao = ACOES[id];
      var link = el('a', 'desperta-acao' + (indice > 0 ? ' secundaria' : ''), acao.texto);
      link.href = acao.href;
      if (acao.externa) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      box.appendChild(link);
    });
    mensagens.appendChild(box);
    rolar();
  }

  function perguntar(pergunta) {
    adicionarMensagem(pergunta, 'user');
    var r = responder(pergunta);
    setTimeout(function () {
      adicionarMensagem(r.resposta, 'bot');
      adicionarAcoes(r.acoes);
    }, 350);
  }

  PERGUNTAS_FREQUENTES.forEach(function (item) {
    var pergunta = item[1];
    var chip = el('button', 'desperta-chip', item[0]);
    chip.type = 'button';
    chip.addEventListener('click', function () { perguntar(pergunta); });
    chips.appendChild(chip);
  });

  form.addEventListener('submit', function (evento) {
    evento.preventDefault();
    var pergunta = input.value.trim();
    if (!pergunta) return;
    input.value = '';
    perguntar(pergunta);
  });

  var iniciado = false;
  function abrir() {
    painel.hidden = false;
    botao.hidden = true;
    botao.setAttribute('aria-expanded', 'true');
    if (!iniciado) {
      iniciado = true;
      adicionarMensagem(BOAS_VINDAS, 'bot');
      adicionarAcoes(['assinar', 'relatar']);
    }
    input.focus();
  }

  function fecharPainel() {
    painel.hidden = true;
    botao.hidden = false;
    botao.setAttribute('aria-expanded', 'false');
    botao.focus();
  }

  botao.addEventListener('click', abrir);
  fechar.addEventListener('click', fecharPainel);
  document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape' && !painel.hidden) fecharPainel();
  });
})();

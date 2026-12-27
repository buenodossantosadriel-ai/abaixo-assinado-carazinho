// Base exclusivamente pública, revisada a partir do manifesto e das fontes
// que já aparecem no site. Não inclui dados dos formulários nem relatos.
const manifesto = { label: 'Texto do abaixo-assinado', href: '/#proposta' };
const balanco25 = { label: 'HCC — Balanço 2025 (PDF)', href: 'https://www.hcc.org.br/site/dados/balanco/balanco2025.pdf' };
const balanco24 = { label: 'HCC — Balanço 2024 (PDF)', href: 'https://www.hcc.org.br/site/dados/balanco/balanco2024.pdf#page=3' };
const ouvsus = { label: 'Ministério da Saúde — OuvSUS', href: 'https://www.gov.br/saude/pt-br/canais-de-atendimento/ouvsus' };
const samu = { label: 'Ministério da Saúde — SAMU 192', href: 'https://www.gov.br/saude/pt-br/campanhas-da-saude/2025/samu-192/samu-192/' };

export const KNOWLEDGE = Object.freeze([
  {
    id: 'objetivo', title: 'Objetivo e organização da campanha',
    search: 'mobilização campanha abaixo-assinado proposta objetivo o que querem defendem organizador organização quem criou responsáveis desperta carazinho hcc',
    text: 'A mobilização Povo de Carazinho pela Saúde Pública, vinculada ao perfil @despertaczo, defende transparência e participação popular na gestão do HCC, atendimento digno pelo SUS e recuperação do Antigo Hospital Operário. Solicita estudo independente e prestação de contas, sem atribuir irregularidades ou crimes a pessoas ou à instituição. É uma mobilização cidadã; não é canal oficial do HCC nem da Prefeitura.',
    sources: [manifesto, { label: 'Instagram da mobilização', href: 'https://instagram.com/despertaczo' }]
  },
  {
    id: 'gestao', title: 'Proposta para gestão do SUS, patrimônio e convênios',
    search: 'gestão separar divisão administração hospital privatização expulsar tirar hcc sede imóvel dono propriedade patrimônio cnpj particular particulares convênios planos organização social os contrato chamamento prefeitura',
    text: 'A campanha não pede a retirada do HCC de sua sede nem a transferência do patrimônio. Propõe um estudo técnico, jurídico e financeiro independente para verificar se é viável separar a gestão dos serviços do SUS dos atendimentos particulares e de convênios, que permaneceriam sob gestão do HCC. Somente se a viabilidade for demonstrada e os requisitos legais forem cumpridos, seria avaliada a seleção pública de uma Organização Social sem fins lucrativos. A titularidade do imóvel precisa ser comprovada documentalmente; o CNPJ, sozinho, não é prova de propriedade.',
    sources: [manifesto]
  },
  {
    id: 'lei', title: 'Legislação e prazo do eventual contrato',
    search: 'lei legislação 8345 8.345 2018 9637 9.637 1998 quatro anos 4 anos duração prazo contrato mandato diretoria gestão organização social qualificação seleção',
    text: 'O manifesto cita a Lei Municipal nº 8.345/2018 e a Lei Federal nº 9.637/1998. Explica que a legislação municipal admite a qualificação de entidades sem fins lucrativos como Organizações Sociais, desde que atendidos os requisitos legais. A campanha propõe prazo inicial de até quatro anos para eventual contrato de gestão, condicionado ao estudo e pareceres. Não afirma que a lei fixa automaticamente quatro anos para o contrato: o período citado na lei refere-se ao mandato de integrantes do Conselho de Administração da OS.',
    sources: [manifesto]
  },
  {
    id: 'conselho', title: 'Conselho gestor misto e fiscalização',
    search: 'conselho gestor misto colegiado moradores escuta ouvir fiscal fiscalização comunidade participação popular metas qualidade controle acompanhamento tempo espera leitos centro cirúrgico',
    text: 'A campanha propõe um Conselho Gestor Misto com representantes do Município, da eventual entidade responsável pelo SUS, do HCC, do Conselho Municipal de Saúde e da comunidade. O conselho acompanharia receitas, despesas, qualidade dos atendimentos e utilização de leitos e centro cirúrgico, respeitando as competências legais de cada órgão.',
    sources: [manifesto]
  },
  {
    id: 'operario', title: 'Antigo Hospital Operário',
    search: 'hospital operário operario recuperação prédio abandonado reabilitação consultas exames especialidades unidade estrutura patrimônio reforma',
    text: 'A campanha pede ao Município levantamento jurídico, patrimonial e estrutural do prédio do antigo Hospital Operário, esclarecimento sobre a propriedade, avaliação de custos de recuperação e estudo para possível uso em serviços públicos de saúde. Consultas, exames e reabilitação são possibilidades a avaliar, não serviços já previstos ou implantados.',
    sources: [manifesto]
  },
  {
    id: 'upa', title: 'Precedentes da UPA e contratos públicos',
    search: 'upa 24 horas contratação emergencial chamamento edital 008 2026 precedente 2018 2019 mah atma gandhi silvio scopel pncp',
    text: 'O manifesto registra que Carazinho realizou processos de seleção de entidades para a UPA em 2018 e 2019. Cita o Contrato nº 1/2026, emergencial, com vigência prevista de 3/8/2026 a 3/2/2027 e valor de R$ 5.252.828,28, além do procedimento CHP nº 008/2026. A situação atual do novo procedimento deve ser conferida no PNCP; precedentes da UPA não comprovam que o mesmo modelo seja viável para o HCC.',
    sources: [manifesto, { label: 'Atas do Conselho de Saúde, 2018', href: 'https://camaracrz.rs.gov.br/system/filemanager/files/pedidos_anexos_96_105_1531489460.pdf#page=3' }, { label: 'PNCP — Contrato 1/2026', href: 'https://pncp.gov.br/app/contratos/87613535000116/2026/177' }, { label: 'PNCP — CHP 008/2026', href: 'https://pncp.gov.br/app/editais/87613535000116/2026/604' }]
  },
  {
    id: 'recursos', title: 'Repasses públicos relatados em 2026',
    search: 'repasses dinheiro público verba receitas pagamentos prefeitura milhões 2026 outubro 54 milhões 55 milhões impostos federal estadual emendas valores recebido',
    text: 'Segundo a notícia de 30/10/2026 reproduzida no manifesto, o Município informou repasse de R$ 1.419.883,71 e total municipal ao hospital de R$ 54.056.752,84 em 2026 até aquela data, incluindo pagamentos e restos a pagar de 2025. Na mesma data, entrevista com o presidente do HCC informou aproximadamente R$ 55 milhões de recursos públicos e R$ 75 milhões de custos SUS no período. São registros de uma data específica; não devem ser somados nem tratados como total atual ou auditado pela campanha.',
    sources: [manifesto, { label: 'Notícia do repasse — 30/10/2026', href: 'https://ocorrespondente.net/noticias/ver/6512/prefeitura-realiza-novo-repasse-de-r-14-milhao-ao-hcc-e-total-ultrapassa-r-54-milhoes-em-2026' }, { label: 'Entrevista do HCC — 30/10/2026', href: 'https://ocorrespondente.net/noticias/ver/6514/camara-de-vereadores-anuncia-compromisso-para-ampliar-uti-do-hospital-de-clinicas-de-carazinho' }]
  },
  {
    id: 'custos', title: 'Balanços 2024 e 2025 e custos do SUS',
    search: 'balanço 2024 2025 custo custos mensais despesas receita gasto quanto custa 77 84 54 milhões média custeio hospital',
    text: 'O manifesto cita despesas e custos operacionais de R$ 77.364.829,26 em 2024 (média aproximada de R$ 6,45 milhões mensais naquele exercício). Para 2025, cita R$ 84.679.754,31 de despesas e custos operacionais totais e R$ 54.673.522,59 de receitas relacionadas ao SUS, conforme o balanço publicado. Esses números não revelam, sozinhos, quanto custa atender cada modalidade (SUS, convênios e particulares), nem comprovam custo mensal fixo em 2026. Consulte os PDFs originais e suas notas explicativas.',
    sources: [manifesto, balanco24, balanco25]
  },
  {
    id: 'deficit', title: 'Déficit SUS mencionado pelo HCC',
    search: 'déficit deficit prejuízo falta dinheiro rombo mensal 1 3 4 5 milhões setembro novembro atendimento 80 por cento 80,56 plano operativo',
    text: 'A campanha reproduz declarações do HCC em datas diferentes: cerca de R$ 1,3 milhão de déficit mensal no SUS em setembro de 2026; R$ 1,4 milhão em novembro, com acumulado de R$ 15,4 milhões mencionado em 27/11; e estimativa mensal de R$ 1,5 milhão em 30/11. Não se somam esses valores. O Plano Operativo Anual de 2026 cita o indicador de atendimento SUS de 80,56%; programação financeira não comprova pagamento efetivo.',
    sources: [manifesto, { label: 'HCC — declaração de 21/09/2026', href: 'https://www.hcc.org.br/site/noticia_detalhes.php?i=1708' }, { label: 'POA 2026, Aditivo 304/2025', href: 'https://www.hcc.org.br/site/dados/balanco/1702022aditivo304.pdf#page=6' }, { label: 'Notícia de 27/11/2026', href: 'https://ocorrespondente.net/noticias/ver/6697/hcc-vai-receber-r-825-mil-do-estado-para-ajudar-a-cobrir-deficit' }]
  },
  {
    id: 'rateio', title: 'Separação contábil e transparência dos custos',
    search: 'rateio contabilidade centro custo distribuir despesas compartilhadas energia água alimentação limpeza funcionários salários encargos medicamentos gases manutenção receitas separação convênios sus particular transparência auditoria prestação contas',
    text: 'O manifesto pede demonstrativos mensais e anuais de receitas e despesas por modalidade de atendimento, incluindo custos de energia, água, alimentação, limpeza, manutenção, equipes, serviços médicos, medicamentos e materiais. Quando houver custos compartilhados, pede rateio técnico, proporcional, documentado e auditável, com memória de cálculo. Não afirma que haja desvio ou que o HCC deixe de manter controles internos: pede que critérios e números sejam apresentados publicamente.',
    sources: [manifesto, balanco25]
  },
  {
    id: 'governanca', title: 'Estatuto, representatividade e participação',
    search: 'estatuto conselho associados diretoria eleição mandato assembleia comunitária voto governança representação representatividade artigo 5 7 13 14 19 20',
    text: 'Segundo o manifesto, o Estatuto Social aprovado em 6/12/2023 prevê categorias de associados, representação comunitária e critérios de voto; a Assembleia Geral elege e pode destituir os órgãos de administração. O artigo 19 prevê Assembleias Comunitárias abertas à cidadania. A campanha pede esclarecimentos sobre composição, critérios de participação, convocação das assembleias, atas, eleições e prestação de contas, sem pressupor irregularidades.',
    sources: [manifesto]
  },
  {
    id: 'assinar', title: 'Como assinar e meta da mobilização',
    search: 'assinar assinatura abaixo-assinado assinado assinaturas quantas quantos contador meta 500 participar apoio apoiadores quero assinar',
    text: 'Na página inicial, toque em “Quero assinar” e preencha o formulário com nome, telefone com DDD e bairro, além do consentimento solicitado. A meta inicial é de 500 assinaturas. O número atualizado aparece no contador da página; a IA não consulta nem recebe a lista de signatários e não confirma se alguém assinou.',
    sources: [{ label: 'Abrir formulário de assinatura', href: '/#assinar' }]
  },
  {
    id: 'privacidade', title: 'Privacidade de assinaturas e relatos',
    search: 'privacidade anonimato anônimo nome telefone bairro lista público publicação consentimento documento prontuário exame dados pessoais exclui excluir assinatura',
    text: 'O formulário de assinatura informa que o nome é publicado com consentimento, mas o telefone não é exibido publicamente. Conforme a documentação do site, o telefone da assinatura é convertido em um identificador protegido para impedir duplicidades; o bairro não é exibido publicamente. Na página de relatos, a identificação é opcional e relatos publicados passam por aprovação e são exibidos sem nome e sem telefone. Não inclua dados de saúde identificáveis, documentos ou contatos neste chat.',
    sources: [{ label: 'Formulário e aviso de privacidade', href: '/#assinar' }, { label: 'Página de relatos e aviso de privacidade', href: '/relatos' }]
  },
  {
    id: 'relatos', title: 'Relatos e reclamações sobre atendimento',
    search: 'relatar relato experiência atendimento depoimento reclamar reclamação denúncia denunciar ocorrido anônimo paciente atendimento digno respeito demora',
    text: 'A mobilização oferece uma página de relatos para registrar experiências de atendimento, com possibilidade de anonimato. Relatos são publicados após aprovação, sem identificação pública. Não informe nomes de pacientes, prontuários, exames ou dados que identifiquem pessoas. Relatos individuais não comprovam por si sós crime, negligência ou irregularidade. Para uma manifestação oficial, use também a Ouvidoria do SUS (136).',
    sources: [{ label: 'Relatar uma experiência', href: '/relatos' }, ouvsus]
  },
  {
    id: 'direitos', title: 'Direitos de pacientes e canais oficiais',
    search: 'direitos usuário paciente sus atendimento digno respeito discriminação sigilo ouvidoria canal oficial 136 denúncia ministério saúde acesso prontuário informação',
    text: 'A campanha defende atendimento digno, respeitoso, humano e sem discriminação, assim como apuração de manifestações e divulgação de indicadores com proteção de dados. A Ouvidoria-Geral do SUS (136) é um canal oficial para informações, reclamações, sugestões e denúncias. Esta campanha e este chat não são serviços de saúde nem substituem a Ouvidoria.',
    sources: [manifesto, ouvsus, { label: 'Registrar manifestação na OuvSUS', href: 'https://www.gov.br/pt-br/servicos/cadastrar-manifestacao-na-ouvidoria-geral-do-sus-ouvsus' }]
  },
  {
    id: 'contato', title: 'Contato com mobilização e destinatários',
    search: 'contato instagram falar humano equipe responsável organizador destinatários prefeito câmara vereadores ministério público secretaria saúde protocolo',
    text: 'O texto da campanha é destinado ao Prefeito, à Câmara Municipal de Vereadores, à Secretaria Municipal de Saúde e ao Ministério Público de Carazinho. Para falar com os organizadores da mobilização, o canal informado é o Instagram @despertaczo. O chat não encaminha automaticamente mensagens a pessoas nem realiza protocolos.',
    sources: [manifesto, { label: 'Instagram @despertaczo', href: 'https://instagram.com/despertaczo' }]
  }
]);

export const EMERGENCY = { text: 'Se há risco imediato à saúde ou uma possível emergência, procure atendimento urgente ou ligue agora para o SAMU: 192. Este chat não avalia pacientes nem aciona ambulâncias.', sources: [samu] };
export const MEDICAL = { text: 'Não posso avaliar sintomas, recomendar medicamentos ou diagnosticar. Procure uma equipe de saúde. Em uma emergência, ligue para o SAMU: 192. Para reclamações ou informações sobre o SUS, a Ouvidoria atende pelo 136.', sources: [samu, ouvsus] };
export const PRIVATE = { text: 'Não envie CPF, telefone, endereço, nome de pacientes, prontuários, exames ou informações que identifiquem alguém aqui. O chat só consulta o texto público da campanha; não acessa assinaturas, relatos individuais ou registros médicos.', sources: [{ label: 'Página de relatos e aviso de privacidade', href: '/relatos' }] };
export const ALLEGATION = { text: 'A mobilização não afirma que exista desvio, crime ou irregularidade. Solicita esclarecimentos, documentos, apuração e transparência. Não identificamos nem acusamos pessoas ou grupos por suposições. Consulte os registros e encaminhe denúncias documentadas aos órgãos oficiais.', sources: [manifesto, ouvsus] };
export const MISSING = { text: 'Não encontrei informação suficiente na base pública da campanha para responder com segurança. Você pode reformular a pergunta ou consultar o manifesto e falar com a mobilização.', sources: [manifesto, {label:'Instagram @despertaczo',href:'https://instagram.com/despertaczo'}] };

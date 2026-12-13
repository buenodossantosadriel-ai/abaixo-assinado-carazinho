import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './style.css';
import hccCover from '../hcc.jpg';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const GOAL = 500;

function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0,2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`;
}
function App() {
  const [signers, setSigners] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState({type:'', text:''});
  const [showAll, setShowAll] = useState(false);

  async function loadSigners() {
    if (!supabase) { setLoading(false); return; }
    const { data, error } = await supabase.from('petition_signatures').select('id, full_name, created_at').order('created_at', {ascending:false});
    if (!error) setSigners(data || []);
    setLoading(false);
  }
  useEffect(() => {
    loadSigners();
    if (!supabase) return;
    const channel = supabase.channel('petition-signatures')
      .on('postgres_changes', {event:'*', schema:'public', table:'petition_signatures'}, loadSigners)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const progress = Math.min((signers.length / GOAL) * 100, 100);
  const visibleSigners = showAll ? signers : signers.slice(0, 8);
  const shareText = 'Eu apoio o abaixo-assinado Povo de Carazinho pela Saúde Pública: transparência e participação popular no HCC, atendimento digno pelo SUS e recuperação do Antigo Hospital Operário. Assine e compartilhe:';
  async function submit(e) {
    e.preventDefault();
    setNotice({type:'',text:''});
    const cleanPhone = phone.replace(/\D/g, '');
    if (name.trim().length < 3) return setNotice({type:'error',text:'Informe seu nome completo.'});
    if (cleanPhone.length < 10 || cleanPhone.length > 11) return setNotice({type:'error',text:'Informe um telefone válido com DDD.'});
    if (neighborhood.trim().length < 2 || neighborhood.trim().length > 80) return setNotice({type:'error',text:'Informe seu bairro.'});
    if (!consent) return setNotice({type:'error',text:'É necessário autorizar a publicação do seu nome na lista pública.'});
    if (!supabase) return setNotice({type:'error',text:'O sistema de assinaturas ainda está sendo configurado.'});
    setSending(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/submit-signature`, {
        method: 'POST',
        headers: {'Content-Type':'application/json', 'apikey':SUPABASE_KEY},
        body: JSON.stringify({full_name:name.trim(), phone:cleanPhone, neighborhood:neighborhood.trim(), consent:true, consent_version:'2026-12-06-v1', website:''})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Não foi possível registrar sua assinatura.');
      if (result.result === 'duplicate') {
        setNotice({type:'error',text:'Este telefone já foi utilizado para assinar. Obrigado pelo apoio!'});
      } else {
        setName(''); setPhone(''); setNeighborhood(''); setConsent(false);
        setNotice({type:'success',text:'Sua assinatura foi registrada. Obrigado por apoiar Carazinho!'});
        await loadSigners();
      }
    } catch (err) {
      setNotice({type:'error',text:err.message || 'Não foi possível registrar sua assinatura. Tente novamente.'});
    } finally { setSending(false); }
  }

  return <div className="site-shell">
    <header className="topbar"><a className="brand" href="#inicio"><span className="brand-mark">+</span><span>POVO DE CARAZINHO <b>PELA SAÚDE PÚBLICA</b></span></a><a className="nav-cta" href="#assinar">Assinar agora <span>↗</span></a></header>
    <main>
      <section className="hero-cover" id="inicio">
        <img className="hero-cover-image" src={hccCover} alt="Hospital de Carazinho" />
        <div className="hero-cover-shade"></div>
        <div className="hero-cover-content">
          <div className="petition-header">
            <h2>ABAIXO-ASSINADO — POVO DE CARAZINHO PELA SAÚDE PÚBLICA</h2>
            <p>Transparência e participação popular no HCC, atendimento digno pelo SUS e recuperação do Antigo Hospital Operário.</p>
            <strong>Carazinho, 2026</strong>
          </div>
          <div className="eyebrow"><span className="pulse"></span> MOBILIZAÇÃO CIDADÃ · CARAZINHO/RS</div>
          <h1>O hospital é de todos.<br/><em>A participação também.</em></h1>
          <p>Queremos transparência, responsabilidade e uma gestão hospitalar que escute a comunidade de Carazinho.</p>
          <div className="hero-actions"><a className="primary-btn" href="#assinar">✍️ Quero assinar <span>→</span></a><a className="primary-btn" href="/relatos" style={{background:'#fff',color:'#176c4b'}}>💬 Relatar meu atendimento <span>→</span></a><a className="cover-text-link" href="#proposta">Conheça a proposta ↓</a></div>
          <div className="trust-line"><span>✓</span> Seu telefone não será exibido publicamente.</div>
        </div>
        <div className="cover-label">CARAZINHO · RIO GRANDE DO SUL</div>
      </section>

      <section id="balanco-2025-destaque" style={{padding:'24px 20px',background:'#f3f7f5',textAlign:'center',borderBottom:'1px solid #dce7e1'}}>
        <p style={{margin:'0 0 12px',fontWeight:800,fontSize:'clamp(17px, 3vw, 22px)',color:'#173d2d'}}>TRANSPARÊNCIA: CONSULTE O BALANÇO 2025 DO HCC</p>
        <p style={{margin:'0 auto 16px',maxWidth:'680px',color:'#40534a'}}>Veja o documento oficial com as demonstrações contábeis e notas explicativas que embasam os questionamentos deste abaixo-assinado.</p>
        <a href="https://www.hcc.org.br/site/dados/balanco/balanco2025.pdf" target="_blank" rel="noopener noreferrer" style={{display:'inline-block',padding:'14px 24px',background:'#176b45',color:'#fff',fontWeight:800,textDecoration:'none',borderRadius:'10px',boxShadow:'0 4px 12px rgba(23,107,69,.18)'}}>📄 ABRIR / BAIXAR BALANÇO 2025 (PDF) ↗</a>
      </section>

      <section className="progress-section">
        <div className="progress-top"><div><span className="eyebrow dark">NOSSA PRIMEIRA CONQUISTA</span><h2>500 vozes por um hospital melhor.</h2></div><div className="counter"><strong>{signers.length}</strong><span>assinaturas</span></div></div>
        <div className="progress-track"><div className="progress-fill" style={{width:progress+'%'}}></div></div>
        <div className="progress-bottom"><span>{Math.max(0,GOAL-signers.length)} para alcançar a meta inicial</span><b>{Math.round(progress)}% da meta</b></div>
      </section>

      <section className="proposal section" id="proposta">
        <div className="section-kicker">01 — ABAIXO-ASSINADO E REIVINDICAÇÕES</div>
        <div className="manifesto-intro">
          <h2>POVO DE CARAZINHO PELA SAÚDE PÚBLICA</h2>
          <p>Reivindicamos <b>TRANSPARÊNCIA E PARTICIPAÇÃO POPULAR NO HCC, ATENDIMENTO DIGNO PELO SUS E RECUPERAÇÃO DO ANTIGO HOSPITAL OPERÁRIO</b>.</p>
          <p className="manifesto-emphasis">NÃO ESTAMOS PEDINDO PARA O HCC SAIR DO HOSPITAL.</p>
          <p>O Hospital de Clínicas de Carazinho é uma entidade privada filantrópica, sem fins lucrativos. Nossa proposta não pretende retirar a instituição de sua sede nem transferir seu patrimônio. O CNPJ identifica a entidade, mas não comprova, por si só, a titularidade do imóvel. Busca-se estudar exclusivamente a organização da gestão dos serviços vinculados ao SUS, respeitando os direitos patrimoniais e os contratos existentes.</p>
          <p>O que estamos pedindo é <b>JUSTIÇA com o dinheiro público:</b></p>
          <p>O SUS é do povo. O dinheiro da emergência, UTI, maternidade, leitos e cirurgias do SUS é público e vem dos impostos de todos nós.</p>
          <div className="history-context community-principle">
            <h3>O HCC É DO POVO E PARA O POVO!</h3>
            <p>O Hospital de Caridade de Carazinho é uma instituição de enorme importância para toda a comunidade. Sua relevância social exige transparência, responsabilidade e compromisso com a população.</p>
            <p>Defendemos que a comunidade tenha voz e participação efetiva nas decisões relacionadas ao hospital, especialmente na aplicação dos recursos públicos destinados ao atendimento pelo SUS. Queremos prestação de contas clara e acessível e atendimento digno, humano e respeitoso a todos os pacientes, independentemente de serem atendidos pelo SUS, por convênios ou de forma particular.</p>
            <p><b>O hospital não pode se distanciar da população que depende dele. O HCC deve estar a serviço do povo, com transparência, respeito e participação comunitária!</b></p>
            <p><b>O HCC não pode ser visto apenas como uma instituição administrada por uma diretoria. Ele precisa manter seu compromisso com a comunidade que depende dele.</b></p>
            <p><b>O HCC é do povo e para o povo. A população não está pedindo um favor. Está pedindo transparência, respeito e participação em uma instituição essencial para sua saúde.</b></p>
          </div>
        </div>
        <div className="proposal-items manifesto-items">
          <article><span className="item-icon">01</span><div><h3>ESTUDO INDEPENDENTE E CHAMAMENTO PÚBLICO PARA OS SERVIÇOS DO SUS</h3><p>Que a Prefeitura de Carazinho providencie estudo técnico, jurídico e financeiro independente para avaliar a possibilidade de separar a gestão dos serviços vinculados ao SUS da gestão dos atendimentos particulares e de convênios no Hospital de Caridade de Carazinho. Se o estudo comprovar a viabilidade jurídica, estrutural, financeira e operacional, que sejam adotados os procedimentos legais cabíveis para eventual seleção pública de uma Organização Social (OS) sem fins lucrativos, devidamente qualificada conforme a legislação aplicável, inclusive a Lei Municipal nº 8.345/2018 e a Lei Federal nº 9.637/1998. A proposta não presume que a divisão ou a transferência da gestão já esteja autorizada: sua implementação dependerá de pareceres, contratos, licenças, proteção dos trabalhadores e garantia de continuidade dos atendimentos.</p></div></article>
          <article><span className="item-icon">02</span><div><h3>GESTÃO DE 4 ANOS, COM METAS E TROCA SE NÃO FOR BEM</h3><p>Propomos que eventual contrato de gestão tenha prazo inicial de até quatro anos, se esse período for considerado juridicamente adequado após estudo técnico e jurídico. Esse prazo é uma proposta da comunidade, não uma duração automaticamente determinada pela Lei Municipal nº 8.345/2018. O contrato deverá prever metas claras de tempo de espera, atendimento, leitos, transparência e avaliação periódica. A renovação ou substituição deverá seguir os requisitos legais e o desempenho apurado.</p></div></article>
          <article><span className="item-icon">03</span><div><h3>PARTICULAR E CONVÊNIOS CONTINUAM COM O HCC</h3><p>A proposta é que os atendimentos de planos de saúde e particulares continuem sob gestão do HCC, com separação administrativa, financeira e contábil em relação aos recursos e serviços do SUS, desde que isso seja juridicamente e operacionalmente viável. Ninguém perde o que é seu.</p></div></article>
          <article><span className="item-icon">04</span><div><h3>CONSELHO GESTOR COM O POVO</h3><p>Criação de um Conselho Gestor Misto, com representantes da Prefeitura, da entidade responsável pela gestão do SUS, do HCC, do Conselho Municipal de Saúde e da comunidade — incluindo organizações da sociedade civil e usuários — para acompanhar periodicamente receitas, despesas, atendimento e critérios transparentes de utilização de leitos e centro cirúrgico, respeitadas as competências legais de cada órgão.</p></div></article>
          <article><span className="item-icon">05</span><div><h3>TRANSPARÊNCIA TOTAL</h3><p>Publicação mensal, em meio eletrônico, das receitas públicas destinadas aos serviços do SUS, das receitas dos atendimentos particulares e convênios e das despesas correspondentes, observadas as regras de sigilo e proteção de dados.</p></div></article>
        </div>
        <div className="history-context old-hospital-context">
          <h3>RECUPERAÇÃO DO ANTIGO HOSPITAL OPERÁRIO E AMPLIAÇÃO DA ESTRUTURA DE SAÚDE PÚBLICA</h3>
          <p>Solicitamos que o Poder Público Municipal realize um levantamento completo da situação jurídica, patrimonial e estrutural do prédio do antigo Hospital Operário de Carazinho, atualmente em estado de abandono e deterioração, para avaliar sua recuperação e possível destinação à prestação de serviços públicos de saúde.</p>
          <p>Defendemos que esse espaço, que faz parte da história da saúde de Carazinho, possa voltar a servir à população, contribuindo para ampliar o acesso a consultas, exames, atendimentos especializados, serviços de reabilitação ou outras atividades de saúde que sejam identificadas como necessárias ao município.</p>
          <p><b>Para isso, solicitamos:</b></p>
          <ul>
            <li>Esclarecimento oficial sobre a propriedade do imóvel e sua atual situação jurídica e administrativa;</li>
            <li>Avaliação técnica das condições estruturais do prédio e dos custos necessários à sua recuperação;</li>
            <li>Estudo de viabilidade para transformar o espaço em uma unidade de atendimento ou centro público de serviços de saúde;</li>
            <li>Busca de recursos financeiros junto ao Governo Federal, ao Ministério da Saúde, ao Governo do Estado e ao Município, inclusive por programas e investimentos do SUS, desde que atendidos os requisitos legais;</li>
            <li>Apresentação pública do projeto, dos custos estimados, das fontes de recursos e da futura forma de administração da unidade.</li>
          </ul>
          <p>Não podemos aceitar que uma estrutura historicamente ligada à saúde da população continue se deteriorando sem que sejam avaliadas alternativas para devolvê-la à comunidade.</p>
          <p><b>O patrimônio e os espaços públicos devem estar a serviço das necessidades da população, especialmente quando se trata de saúde.</b></p>
        </div>
        <div className="law-context">
          <h3>UMA LEGISLAÇÃO QUE CARAZINHO JÁ POSSUI</h3>
          <p>Carazinho já possui a <b>Lei Municipal nº 8.345, de 18 de abril de 2018</b>, originada do Projeto de Lei <b>PL 019/18</b>, de autoria do <b>Poder Executivo Municipal</b>, durante a administração do então prefeito <b>Milton Schmitz</b>.</p>
          <p>Essa legislação permite ao Poder Executivo qualificar entidades privadas sem fins lucrativos como Organizações Sociais (OS) nas áreas previstas, inclusive saúde, desde que cumpridos os requisitos legais. Entre eles, a entidade deve comprovar que desenvolve a atividade correspondente há mais de cinco anos. A lei também prevê processo seletivo quando houver mais de uma entidade qualificada apta ao serviço, além de comissão de acompanhamento, fiscalização e avaliação, prestação de contas e divulgação dos resultados. Os quatro anos previstos na lei referem-se ao mandato de integrantes do Conselho de Administração da OS, e não estabelecem automaticamente a duração do contrato de gestão.</p>
          <p>Por isso, esta mobilização pede, como primeira providência, a realização de um <b>estudo independente, técnico, jurídico e financeiro</b>, com divulgação pública de suas conclusões, para comparar alternativas de organização e verificar se é possível separar a gestão dos serviços do SUS da gestão dos atendimentos particulares e de convênios. O estudo deverá examinar, entre outros pontos, o contrato vigente com o Município, a titularidade e o uso do patrimônio, a estrutura física, os equipamentos, os trabalhadores, as licenças sanitárias, as responsabilidades assistenciais, a divisão de custos comuns, as fontes de financiamento e a continuidade do atendimento aos pacientes. <b>Somente se a viabilidade for demonstrada</b> deverá ser avaliada a realização de chamamento público para eventual contratação de uma Organização Social qualificada, conforme a legislação aplicável e com metas, fiscalização e prestação de contas. Caso a separação não seja juridicamente ou operacionalmente possível, o Município deverá apresentar alternativas concretas para ampliar a transparência, a fiscalização e a qualidade dos serviços SUS no HCC.</p>
        </div>
        <div className="history-context">
          <h3>CARAZINHO JÁ SELECIONOU ENTIDADES PARA A GESTÃO DE SERVIÇOS DE SAÚDE</h3>
          <p>Os registros públicos do Conselho Municipal de Saúde mostram que Carazinho já discutiu e realizou processos de seleção de entidades para administrar serviços públicos de saúde.</p>
          <p><b>Em 2018:</b> as Atas nº 236/2018 e 237/2018 do Conselho Municipal de Saúde registram a discussão do edital para a gestão da UPA Armindo Francisco Capitânio. Na reunião de fevereiro, foi informado ao Conselho que a entidade vencedora do processo havia sido o <b>Hospital Sílvio Scopel, de Cerro Branco/RS</b>.</p>
          <p><b>Em 2019:</b> o município publicou o Chamamento Público nº 002/2019 para selecionar uma Organização Social para a gestão e operacionalização da UPA 24 horas. A publicação do resultado provisório apontou como vencedora o <b>Hospital Psiquiátrico Espírita Mahatma Gandhi</b>.</p>
          <p>Esses precedentes não significam que o mesmo formato possa ser aplicado automaticamente ao HCC. Eles demonstram, porém, que a seleção pública de entidades para serviços de saúde já foi utilizada em Carazinho. Por isso, pedimos que o Município estude, com transparência e pareceres técnicos e jurídicos, a possibilidade de aplicar instrumentos legais adequados aos serviços do SUS no Hospital de Caridade.</p>
          <h3>SITUAÇÃO ATUAL DA UPA DE CARAZINHO</h3>
          <p>Conforme registro do Portal Nacional de Contratações Públicas (PNCP), o Município contratou emergencialmente o <b>Hospital Psiquiátrico Espírita Mahatma Gandhi</b> para a gestão, operacionalização e execução dos serviços da UPA 24h Armindo Francisco Capitânio. O Contrato nº 1/2026 tem vigência prevista de <b>3 de agosto de 2026 a 3 de fevereiro de 2027</b>, no valor de R$ 5.252.828,28.</p>
          <p>Também está em andamento o procedimento identificado como <b>CHP nº 008/2026</b>, divulgado como chamamento público e estruturado como credenciamento, destinado à seleção/credenciamento de Organização Social para administrar a UPA. Segundo o edital divulgado, o recebimento e a abertura das propostas estão previstos para <b>21 de dezembro de 2026, às 9h</b>. Portanto, na data desta atualização, a contratação emergencial continua sendo a referência vigente e a futura gestão ainda depende da conclusão do processo de seleção.</p>
          <p>Esse exemplo reforça que o Município já utiliza instrumentos de contratação e seleção de entidades para a gestão de serviços públicos de saúde. A comunidade pede que sejam apresentados estudos sobre a viabilidade de um modelo juridicamente adequado também para os serviços do SUS no HCC, sem confundir a gestão da UPA com a gestão e a propriedade do Hospital de Caridade.</p>
          <div className="history-sources"><b>DOCUMENTOS PARA CONSULTA</b><a href="https://camaracrz.rs.gov.br/system/filemanager/files/pedidos_anexos_96_105_1531489460.pdf#page=3" target="_blank" rel="noreferrer">Atas nº 236/2018 e 237/2018 do Conselho Municipal de Saúde ↗</a><a href="https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=12%2F04%2F2019&jornal=530&pagina=211#page=1" target="_blank" rel="noreferrer">Publicação no Diário Oficial da União — Chamamento Público nº 002/2019 ↗</a><a href="https://pncp.gov.br/app/contratos/87613535000116/2026/177" target="_blank" rel="noreferrer">PNCP — Contrato nº 1/2026 da UPA ↗</a><a href="https://pncp.gov.br/app/editais/87613535000116/2026/604" target="_blank" rel="noreferrer">PNCP — Chamamento Público CHP nº 008/2026 ↗</a></div>
        </div>
        <div className="president-appeal">
          <h3>UM PEDIDO AO PRESIDENTE DA CÂMARA</h3>
          <p>Em 20 de outubro de 2026, a Câmara divulgou a aprovação do PL nº 125/2026, que autorizou créditos suplementares, incluindo <b>R$ 500 mil provenientes de recursos da própria Câmara</b>, destinados ao pagamento da segunda parcela do 13º salário dos funcionários do HCC. A autorização orçamentária e a destinação anunciada não comprovam, isoladamente, que o dinheiro já tenha sido efetivamente transferido ou pago. A publicação oficial também registra a atuação do presidente da Câmara, <b>Adriel Lopes Machado</b>, na tramitação das matérias. Para evitar confusão, não somamos estimativas de obras, equipamentos ou autorizações orçamentárias como se fossem repasses efetivamente pagos ao hospital.</p>
          <p>Agora, solicitamos formalmente que o Presidente da Câmara Municipal receba e protocole este abaixo-assinado, determine seu encaminhamento às comissões e órgãos competentes, promova a apuração dos fatos e dos documentos aqui indicados e dê ciência ao Poder Executivo, à Secretaria Municipal de Saúde e ao Ministério Público. Pedimos ainda que a Câmara acompanhe a realização do estudo técnico, jurídico e financeiro e promova debate público sobre a possibilidade de seleção pública para a gestão dos serviços do SUS, caso a viabilidade seja comprovada.</p>
          <p>O apoio institucional já demonstrado pode agora contribuir para uma discussão pública, documentada e responsável sobre a organização dos serviços do SUS.</p>
        </div>
        <div className="history-context financial-context">
          <h3>OS RECURSOS PÚBLICOS, O CUSTO DO HOSPITAL E A PRESTAÇÃO DE CONTAS</h3>
          <p><b>30 de outubro de 2026:</b> a Prefeitura informou um repasse de <b>R$ 1.419.883,71</b> ao HCC. Com essa transferência, o total repassado pelo Município ao hospital em 2026 chegou a <b>R$ 54.056.752,84</b>. A própria notícia esclarece que esse total inclui pagamentos efetuados em 2026 e restos a pagar referentes a 2025.</p>
          <p><b>30 de outubro de 2026:</b> em entrevista publicada nessa data, o presidente do HCC informou que a instituição recebeu aproximadamente <b>R$ 55 milhões em recursos públicos em 2026</b>. Segundo ele, cerca de um terço corresponde a recursos próprios do Município e o restante inclui verbas federais, estaduais e emendas parlamentares transferidas por meio da Prefeitura. Na mesma entrevista, informou que os custos dos atendimentos pelo SUS no período chegaram a aproximadamente <b>R$ 75 milhões</b> e que parte da diferença é coberta com receitas de convênios e atendimentos particulares.</p>
          <p><b>Quanto custa manter o hospital?</b> O balanço contábil de 2024, já divulgado pelo HCC, registra despesas e custos operacionais de <b>R$ 77.364.829,26</b>, média de aproximadamente <b>R$ 6,45 milhões por mês naquele exercício</b>. Esse dado histórico não comprova um custo mensal fixo de R$ 7 milhões em 2026. O HCC também disponibiliza o Balanço 2025 em sua página de demonstrações contábeis; por isso, solicitamos que os dados mais recentes sejam considerados na atualização da análise financeira. Não atribuímos valores ao exercício de 2025 sem conferir as demonstrações completas. Em 30 de outubro de 2026, o presidente do HCC informou custo de aproximadamente R$ 75 milhões para os atendimentos SUS no período, mas esse número não deve ser confundido com o custo total do hospital inteiro.</p>
          <p><b>O próprio HCC informou déficit mensal no atendimento SUS:</b> aproximadamente R$ 1,3 milhão em 18 e 21 de setembro de 2026. Em 27 de novembro, a gerente institucional mencionou déficit mensal de R$ 1,4 milhão e acumulado de R$ 15,4 milhões em 2026. Em 30 de novembro, o presidente mencionou déficit mensal estimado em R$ 1,5 milhão. São declarações feitas em datas diferentes, não valores que devam ser somados.</p>
          <p>O Plano Operativo Anual de 2026, anexado ao Contrato nº 170/2022, informa o indicador <b>“Atendimento SUS: 80,56%”</b> e prevê uma programação financeira anual de diferentes componentes. Essa programação é uma estimativa contratual e não comprova, por si só, que todos os valores tenham sido efetivamente pagos.</p>
          <p><b>Por isso, a população exige a publicação de uma prestação de contas clara:</b> quanto entrou de recursos municipais próprios, estaduais, federais e emendas; quanto veio de convênios e atendimentos particulares; quais despesas pertencem ao SUS e quais pertencem aos demais atendimentos; e como os custos comuns são distribuídos entre essas modalidades.</p>
          <p><b>Não estamos afirmando que houve desvio ou irregularidade.</b> Estamos pedindo transparência, separação contábil, contrato com metas, fiscalização e acesso público aos dados. O dinheiro público destinado à saúde precisa ter sua aplicação demonstrada à população.</p>
          <div className="history-sources"><b>DOCUMENTOS E NOTÍCIAS PARA CONFERÊNCIA</b><a href="https://ocorrespondente.net/noticias/ver/6512/prefeitura-realiza-novo-repasse-de-r-14-milhao-ao-hcc-e-total-ultrapassa-r-54-milhoes-em-2026" target="_blank" rel="noreferrer">30/10/2026 — Prefeitura: repasse de R$ 1.419.883,71 e total municipal de R$ 54.056.752,84 ↗</a><a href="https://ocorrespondente.net/noticias/ver/6514/camara-de-vereadores-anuncia-compromisso-para-ampliar-uti-do-hospital-de-clinicas-de-carazinho" target="_blank" rel="noreferrer">30/10/2026 — Entrevista com o presidente do HCC: cerca de R$ 55 milhões em recursos públicos e R$ 75 milhões em custos dos atendimentos SUS no período ↗</a><a href="https://www.hcc.org.br/site/dados/balanco/balanco2024.pdf#page=3" target="_blank" rel="noreferrer">Balanço contábil do HCC — exercício de 2024 ↗</a><a href="https://www.hcc.org.br/site/dados/balanco/balanco2025.pdf" target="_blank" rel="noreferrer">Balanço contábil do HCC — exercício de 2025, publicado pelo HCC ↗</a><a href="https://www.hcc.org.br/site/balanco" target="_blank" rel="noreferrer">Página oficial de demonstrações contábeis do HCC ↗</a><a href="https://www.hcc.org.br/site/dados/balanco/1702022aditivo304.pdf#page=6" target="_blank" rel="noreferrer">Contrato nº 170/2022 — Aditivo nº 304/2025 e Plano Operativo Anual 2026 ↗</a><a href="https://www.hcc.org.br/site/noticia_detalhes.php?i=1708" target="_blank" rel="noreferrer">21/09/2026 — HCC informa déficit mensal de aproximadamente R$ 1,3 milhão no SUS ↗</a><a href="https://www.hcc.org.br/site/noticia_detalhes?i=1707" target="_blank" rel="noreferrer">18/09/2026 — HCC e Prefeitura discutem déficit do SUS ↗</a><a href="https://ocorrespondente.net/noticias/ver/6697/hcc-vai-receber-r-825-mil-do-estado-para-ajudar-a-cobrir-deficit" target="_blank" rel="noreferrer">27/11/2026 — Repasse estadual de R$ 825.831,86 anunciado para dezembro (não incluído como recebido antes de dezembro) ↗</a></div>
        </div>
        <div className="history-context cost-allocation-context">
          <h3>DETALHAMENTO DOS CUSTOS: QUANTO É GASTO COM SUS, CONVÊNIOS E PARTICULARES?</h3>
          <p><b>CONSULTE O DOCUMENTO ORIGINAL:</b> Para que cada cidadão possa conferir os números e analisar os demonstrativos, disponibilizamos o <a href="https://www.hcc.org.br/site/dados/balanco/balanco2025.pdf" target="_blank" rel="noopener noreferrer">Balanço 2025 do HCC, com notas explicativas (PDF)</a>, publicado na página oficial de demonstrações contábeis do próprio hospital.</p>
          <p>O balanço de 2025 apresenta <b>R$ 84.679.754,31 em despesas e custos operacionais totais</b>, mas os demonstrativos disponibilizados não permitem identificar, por modalidade de atendimento, quanto desse valor corresponde aos pacientes do SUS, quanto aos convênios e quanto aos particulares. Também registra <b>R$ 54.673.522,59 em receitas relacionadas ao SUS</b>. Esses números, isoladamente, não mostram quanto custa efetivamente atender cada grupo.</p>
          <p>O hospital possui uma estrutura utilizada, em diferentes proporções, por pacientes do SUS, de convênios e particulares. Por isso, queremos saber como são distribuídos os custos de funcionamento dessa estrutura e quais critérios são utilizados para fazer essa divisão.</p>
          <p><b>Solicitamos a apresentação de demonstrativo anual e mensal, com o valor total de cada despesa e sua divisão entre SUS, convênios e particulares, incluindo, no mínimo:</b></p>
          <ul>
            <li>Energia elétrica, água e esgoto;</li>
            <li>Alimentação de pacientes e funcionários;</li>
            <li>Limpeza, higienização, lavanderia e coleta de resíduos;</li>
            <li>Manutenção predial, instalações e equipamentos;</li>
            <li>Funcionários, salários, encargos, plantões e equipes terceirizadas;</li>
            <li>Serviços médicos e demais serviços de terceiros;</li>
            <li>Medicamentos, materiais hospitalares e materiais cirúrgicos;</li>
            <li>Gases medicinais, segurança, administração e demais despesas gerais.</li>
          </ul>
          <p>Para cada categoria, a prestação de contas deverá informar o valor total, a parcela atribuída ao SUS, a parcela atribuída aos convênios e a parcela atribuída aos particulares. Quando uma despesa atender a mais de uma modalidade, deverá ser apresentado o critério técnico utilizado para o rateio, acompanhado de memória de cálculo e documentação que permita sua conferência.</p>
          <p><b>Também solicitamos esclarecimentos objetivos:</b></p>
          <ul>
            <li>O HCC mantém contabilidade de custos por centro de custo e por modalidade de atendimento?</li>
            <li>Qual metodologia é utilizada para dividir despesas compartilhadas, como energia, limpeza, alimentação, manutenção e administração?</li>
            <li>Quem é responsável por elaborar, revisar e fiscalizar esses rateios?</li>
            <li>Os custos são apurados mensalmente e comparados com as receitas de cada modalidade?</li>
            <li>Os demonstrativos e os critérios de rateio podem ser publicados para consulta da população e dos órgãos de fiscalização?</li>
          </ul>
          <p><b>DEFENDEMOS UMA GESTÃO PRÓPRIA E INDEPENDENTE PARA OS SERVIÇOS DO SUS</b>, caso estudo técnico, jurídico, financeiro e operacional confirme sua viabilidade e sejam cumpridas todas as exigências legais. A gestão dos atendimentos particulares e de convênios poderá permanecer com o HCC, enquanto os serviços do SUS deverão ter responsabilidades, controles, receitas e despesas identificáveis e prestação de contas próprias.</p>
          <p>Os recursos públicos vinculados ao SUS devem ser utilizados exclusivamente nas finalidades para as quais foram destinados e em benefício dos usuários do SUS. Quando houver despesas compartilhadas, como energia, alimentação, limpeza, manutenção ou serviços administrativos, deve existir rateio técnico, proporcional, documentado e auditável. Não se pretende impedir o pagamento de custos legítimos compartilhados, mas exigir que a parcela atribuída ao SUS seja comprovada e que não sejam transferidos indevidamente custos de uma modalidade para outra.</p>
          <p>Queremos saber quanto custa manter o atendimento do SUS, quanto custa atender convênios e particulares e como cada modalidade participa das despesas gerais do hospital. <b>Não basta apresentar apenas o total que entra e o total que sai: é necessário demonstrar como os custos são distribuídos.</b></p>
          <p>Essa solicitação não afirma que exista desvio ou irregularidade, nem presume que o hospital não faça controles internos. Exige que os critérios e os números sejam apresentados de forma clara, verificável e acessível à população.</p>
        </div>
        <div className="history-context dignity-context">
          <h3>PRESTAÇÃO DE CONTAS E ATENDIMENTO DIGNO: O POVO MERECE RESPEITO!</h3>
          <p>Não queremos apenas transparência sobre o dinheiro público destinado ao HCC. Queremos também que cada cidadão receba atendimento digno, respeitoso e humanizado.</p>
          <p>Moradores de Carazinho e da região relatam insatisfação com situações vividas por pacientes do SUS, incluindo queixas relacionadas ao acolhimento, ao respeito, à demora e às dificuldades enfrentadas durante o atendimento.</p>
          <p>Esses relatos merecem ser ouvidos, registrados e apurados pelos órgãos responsáveis. Não estamos afirmando que todas as situações relatadas já foram comprovadas, nem generalizando a conduta dos profissionais que trabalham no hospital. Reconhecemos a importância desses trabalhadores e defendemos que tenham condições adequadas para exercer suas funções.</p>
          <p>Uma coisa, porém, precisa ficar clara: quem depende do SUS tem direito a atendimento digno, respeitoso e sem discriminação. A condição econômica do paciente não pode determinar a qualidade do cuidado que recebe. <b>Atendimento humanizado não é favor: é um direito de quem utiliza o SUS.</b></p>
          <p><b>Por isso, pedimos:</b></p>
          <ul>
            <li>Canal acessível para reclamações, sugestões e denúncias dos pacientes;</li>
            <li>Registro, apuração e resposta às manifestações dos usuários;</li>
            <li>Fiscalização dos serviços prestados por meio dos contratos do SUS;</li>
            <li>Divulgação de indicadores de qualidade, tempo de espera e satisfação dos pacientes, respeitado o sigilo;</li>
            <li>Identificação e correção de falhas no atendimento;</li>
            <li>Prestação de contas dos recursos públicos destinados à saúde;</li>
            <li>Garantia de tratamento digno, respeitoso e igualitário a todos.</li>
          </ul>
          <p>Quem desejar relatar uma experiência deve, sempre que possível, anotar a data, o local, o que aconteceu e se havia testemunhas. Os relatos devem ser encaminhados aos canais competentes para apuração. Não publique nomes de pacientes, prontuários, exames ou informações médicas que identifiquem pessoas. Também não estamos atribuindo crime, negligência ou irregularidade a qualquer pessoa ou instituição sem apuração.</p>
          <p>Queremos um hospital que cuide das pessoas e uma gestão que preste contas à população. Não somos contra o HCC. Somos a favor dos pacientes, dos trabalhadores da saúde e de um SUS que funcione com qualidade e dignidade.</p>
          <p><b>DINHEIRO PÚBLICO EXIGE TRANSPARÊNCIA. SAÚDE PÚBLICA EXIGE RESPEITO.</b></p>
          <div className="history-sources"><b>DIREITOS DOS USUÁRIOS E CANAIS OFICIAIS DE MANIFESTAÇÃO</b><a href="https://www.gov.br/saude/pt-br/canais-de-atendimento/ouvsus" target="_blank" rel="noreferrer">Ministério da Saúde — Ouvidoria-Geral do SUS ↗</a><a href="https://www.gov.br/pt-br/servicos/cadastrar-manifestacao-na-ouvidoria-geral-do-sus-ouvsus" target="_blank" rel="noreferrer">Registrar reclamação ou denúncia na OuvSUS/Fala.BR ↗</a><a href="https://www.gov.br/saude/pt-br/assuntos/noticias/2026/outubro/discriminacao-politica-no-atendimento-em-saude-pode-ser-denunciada-pelo-136-da-ouvidoria-do-sus/" target="_blank" rel="noreferrer">Ministério da Saúde — orientações sobre manifestações pelo telefone 136 ↗</a></div>
        </div>
        <div className="history-context governance-context">
          <h3>TRANSPARÊNCIA INSTITUCIONAL, REPRESENTATIVIDADE COMUNITÁRIA E GOVERNANÇA DO HCC</h3>
          <p>O Estatuto Social do Hospital de Clínicas de Carazinho, aprovado em Assembleia Geral em 6 de dezembro de 2023, define o HCC como associação civil sem fins lucrativos, de utilidade pública, filantrópica e beneficente. O documento estabelece regras para a composição do quadro associativo, a participação da comunidade e a escolha e fiscalização dos órgãos de administração.</p>
          <p><b>O que o próprio Estatuto estabelece:</b></p>
          <ul>
            <li><b>Artigo 5º:</b> prevê as categorias de associados fundadores, benfeitores, beneméritos e comunitários. Entre os representantes comunitários, inclui representantes dos Poderes Executivo e Legislativo municipais, sindicatos, associações, entidades beneficentes, associações comunitárias e clubes de serviço de Carazinho.</li>
            <li><b>Artigo 5º, §1º:</b> determina que determinadas entidades comunitárias informem anualmente à Diretoria os nomes de seus representantes e respectivos suplentes.</li>
            <li><b>Artigo 7º:</b> estabelece condições para que associados no gozo de seus direitos possam votar e ser votados.</li>
            <li><b>Artigos 13º e 14º:</b> definem a Assembleia Geral como órgão soberano da associação e atribuem a ela, entre outras competências, eleger e destituir membros da Diretoria Executiva, do Conselho Consultivo e do Conselho Fiscal, além de apreciar balanços e relatórios.</li>
            <li><b>Artigo 19º:</b> prevê a realização de Assembleias Comunitárias para troca de informações, sugestões e questionamentos, com participação livre da cidadania.</li>
            <li><b>Artigo 20º:</b> prevê que Assembleia Geral Extraordinária também possa ser convocada por requerimento de 20% dos associados com direito a voto.</li>
          </ul>
          <p><b>Diante dessas disposições, solicitamos à Câmara Municipal que requeira ao HCC e aos órgãos competentes esclarecimentos e documentos sobre:</b></p>
          <ul>
            <li>O número atual de associados em cada categoria e o total de associados com direito a voto;</li>
            <li>Os critérios de admissão, permanência, suspensão e exclusão de associados;</li>
            <li>Quais entidades comunitárias estão atualmente representadas e como indicam seus representantes e suplentes;</li>
            <li>Como são convocadas e divulgadas as Assembleias Comunitárias previstas no artigo 19º e como a população pode participar;</li>
            <li>As atas das últimas Assembleias Gerais e Comunitárias, eleições e posses, com resguardo de dados pessoais protegidos por lei;</li>
            <li>Os procedimentos adotados para eleição, fiscalização e eventual destituição dos órgãos de administração, conforme o Estatuto;</li>
            <li>Como são apresentados aos associados os balanços, relatórios de atividades, resultados e prestações de contas.</li>
          </ul>
          <p>Também solicitamos que seja avaliada a ampliação dos mecanismos de participação social, transparência e acompanhamento comunitário da gestão, especialmente quanto à aplicação dos recursos públicos destinados aos serviços do SUS e à qualidade do atendimento prestado à população.</p>
          <p><b>Não estamos afirmando que exista irregularidade na composição ou na administração do HCC.</b> Estamos pedindo que as regras do próprio Estatuto sejam esclarecidas e que a comunidade conheça, de forma objetiva e documentada, como funciona sua representação e participação nas decisões de uma instituição de grande relevância para a saúde de Carazinho.</p>
          <p><b>Uma instituição que presta serviços essenciais à população e recebe recursos públicos deve manter transparência compatível com suas responsabilidades e com as obrigações legais relacionadas a esses recursos.</b></p>
          <div className="history-sources"><b>DOCUMENTO DE REFERÊNCIA</b><span>Estatuto Social do Hospital de Clínicas de Carazinho — alteração e consolidação aprovadas em 06/12/2023, especialmente artigos 1º, 5º, 7º, 13º, 14º, 19º e 20º.</span></div>
        </div>
        <div className="manifesto-closing">
          <p>Não é ódio, não é briga política, não é contra nenhum grupo. É pelo direito do povo de Carazinho de ter um hospital com gestão com prazo, critérios públicos e fiscalização.</p>
          <h2>O PARTICULAR FICA COM O HCC.<br/><em>O SUS FICA COM O POVO.</em></h2>
          <b>Assine e compartilhe!</b>
        </div>
        <div className="recipients">
          <h3>DESTINATÁRIOS DESTE ABAIXO-ASSINADO</h3>
          <p>Prefeito de Carazinho · Câmara de Vereadores de Carazinho · Secretaria Municipal de Saúde · Ministério Público de Carazinho</p>
        </div>
      </section>

      <section className="context-band"><div className="context-symbol">“</div><div><h2>A comunidade quer ser ouvida.</h2><p>Moradores relatam preocupação com dificuldades financeiras, atendimento e episódios que consideram graves. Esses relatos precisam ser apurados pelos canais competentes, com responsabilidade e respeito ao direito de defesa. Nosso pedido é por transparência, fiscalização e melhoria contínua.</p></div></section>

      <section className="petition section" id="assinar">
        <div className="petition-intro"><div className="section-kicker">02 — FAÇA PARTE</div><h2>Sua assinatura fortalece essa voz.</h2><p>Leva menos de um minuto. Convide também seus familiares, amigos e vizinhos.</p><div className="privacy-note"><span>🔒</span><div><b>Privacidade respeitada</b><small>Pedimos nome, telefone e bairro para registrar a participação e evitar duplicidades. O telefone não é armazenado em texto nem exibido na lista pública. O bairro também não será exibido.</small></div></div></div>
        <form className="sign-form" onSubmit={submit}>
          <div className="form-heading"><span>ASSINE O ABAIXO-ASSINADO</span><b>É gratuito e aberto à comunidade.</b></div>
          <label>Nome completo<input value={name} onChange={e=>setName(e.target.value)} placeholder="Digite seu nome completo" maxLength="120" autoComplete="name" required /></label>
          <label>Telefone com DDD<input value={phone} onChange={e=>setPhone(formatPhone(e.target.value))} placeholder="(54) 99999-9999" inputMode="tel" autoComplete="tel" required /></label>
          <label>Bairro<input value={neighborhood} onChange={e=>setNeighborhood(e.target.value)} placeholder="Digite seu bairro" maxLength="80" autoComplete="address-level3" required /></label>
          <label className="consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>Autorizo a exibição do meu <b>nome completo</b> na lista pública de apoiadores. Li e concordo com o aviso de privacidade.</span></label>
          {notice.text && <div className={'notice '+notice.type} role="status">{notice.text}</div>}
          <button className="submit-btn" type="submit" disabled={sending}>{sending ? 'Registrando...' : 'Confirmar minha assinatura  →'}</button>
          <small className="form-foot">Seus dados são tratados somente para esta mobilização. O telefone não aparece publicamente.</small>
        </form>
      </section>

      <section className="signers-section section">
        <div className="signers-head"><div><div className="section-kicker">03 — QUEM JÁ APOIA</div><h2>Uma comunidade, uma causa.</h2></div><div className="signers-tools"><div className="signers-total">{signers.length} <span>pessoas</span></div><button className="print-button" onClick={()=>window.print()}>Imprimir abaixo-assinado ⎙</button></div></div>
        {loading ? <p className="muted">Carregando apoiadores...</p> : signers.length === 0 ? <div className="empty-state">Sua assinatura pode ser uma das primeiras. 💚</div> : <><div className="signer-grid">{visibleSigners.map((s,i)=><div className="signer" key={s.id}><span className="signer-check">✓</span><span>{s.full_name}</span><small>APOIADOR(A)</small></div>)}</div>{signers.length>8 && <button className="show-more" onClick={()=>setShowAll(!showAll)}>{showAll?'Mostrar menos':'Ver todos os apoiadores ↓'}</button>}</>}
      </section>

      <section className="share-banner"><div><span className="section-kicker">A MOBILIZAÇÃO PRECISA DE VOCÊ</span><h2>Compartilhe. Convide. Fortaleça.</h2><p>Quanto mais pessoas participarem, mais forte será o pedido por transparência e melhorias.</p></div><a href={'https://wa.me/?text='+encodeURIComponent(shareText+' '+(typeof window!=='undefined'?window.location.href:''))} target="_blank" rel="noreferrer" className="whatsapp-btn">Compartilhar no WhatsApp ↗</a></section>

      <section className="delivery-note"><div className="delivery-icon">✉</div><div><h3>Destinatários desta mobilização</h3><p>Este abaixo-assinado será encaminhado ao <b>Prefeito de Carazinho, à Câmara de Vereadores, à Secretaria Municipal de Saúde e ao Ministério Público de Carazinho</b>, para conhecimento, análise e providências dentro das respectivas competências legais.</p></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#inicio"><span className="brand-mark">+</span><span>POVO DE CARAZINHO <b>PELA SAÚDE PÚBLICA</b></span></a><p>Uma iniciativa de mobilização cidadã. A saúde é um direito de todos.</p><div className="footer-links"><a href="#proposta">A proposta</a><a href="#assinar">Assinar</a><a href="#privacidade" onClick={e=>{e.preventDefault();document.getElementById('privacy-modal').showModal()}}>Privacidade</a></div><dialog id="privacy-modal" className="privacy-modal"><button className="modal-close" onClick={()=>document.getElementById('privacy-modal').close()}>×</button><h2>Aviso de privacidade</h2><p>Este abaixo-assinado solicita nome completo, telefone com DDD e bairro. O telefone é transformado em um código criptográfico para ajudar a impedir assinaturas duplicadas; o número original não é guardado no banco de dados. O bairro é usado para registro da participação comunitária e não é exibido publicamente. A lista pública exibe somente o nome quando houver autorização expressa, validada também no servidor e registrada com data e versão do aviso de consentimento. O sistema não realiza confirmação de identidade por SMS; o telefone é utilizado apenas para gerar um código criptográfico que ajuda a impedir registros duplicados.</p><p>Os dados são utilizados para registrar e contabilizar o apoio a esta mobilização. Você pode solicitar correção ou exclusão dos seus dados ao responsável pela mobilização. Para que esse direito possa ser exercido de forma prática, o responsável deverá divulgar neste site um endereço de contato específico para receber essas solicitações antes de ampliar a divulgação da campanha. A publicação do nome depende do consentimento assinalado no formulário.</p><button className="submit-btn" onClick={()=>document.getElementById('privacy-modal').close()}>Fechar</button></dialog><div className="copyright">© {new Date().getFullYear()} · Carazinho, Rio Grande do Sul</div></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App />);

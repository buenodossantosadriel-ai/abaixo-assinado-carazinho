import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './style.css';
import ManifestoIntegral from './ManifestoIntegral.jsx';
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

const REPORT_RATINGS=[['muito_bom','Muito bom'],['bom','Bom'],['regular','Regular'],['ruim','Ruim'],['muito_ruim','Muito ruim']];
const REPORT_SECTORS=[['emergencia','Emergência'],['internacao','Internação'],['maternidade','Maternidade'],['cirurgia','Cirurgia'],['exames','Exames'],['ambulatorio','Ambulatório / consultas'],['uti','UTI'],['outro','Outro setor']];
const REPORT_PERIODS=[['ultimos_30_dias','Nos últimos 30 dias'],['ultimos_6_meses','Nos últimos 6 meses'],['ultimo_ano','No último ano'],['mais_de_1_ano','Há mais de 1 ano']];
const REPORT_WAITS=[['ate_1h','Até 1 hora'],['1_3h','De 1 a 3 horas'],['3_6h','De 3 a 6 horas'],['mais_6h','Mais de 6 horas'],['nao_se_aplica','Não se aplica']];
const reportLabel=(options,value)=>(options.find(([v])=>v===value)||[])[1]||value;

function PublicReports(){
  const [reports,setReports]=useState([]);
  const [loadingReports,setLoadingReports]=useState(true);
  const [sectorFilter,setSectorFilter]=useState('');
  useEffect(()=>{
    async function load(){
      if(!supabase){setLoadingReports(false);return;}
      const {data,error}=await supabase.from('care_reports_public').select('id, rating, sector, period, wait_time, themes, report, neighborhood, created_at').order('created_at',{ascending:false}).limit(60);
      if(!error)setReports(data||[]);
      setLoadingReports(false);
    }
    load();
  },[]);
  const visible=sectorFilter?reports.filter(r=>r.sector===sectorFilter):reports;
  return <section className="public-reports section" id="relatos-da-populacao">
    <div className="eyebrow"><span className="pulse"></span> RELATOS DA POPULAÇÃO</div>
    <h2>O que Carazinho está contando</h2>
    <p className="public-intro">Relatos aprovados pela mobilização, publicados sem nome e sem telefone. Experiências individuais não comprovam, sozinhas, falhas da instituição: elas mostram o que a população vive e o que precisa ser apurado.</p>
    <div className="choices filter-choices">
      <button type="button" className={sectorFilter===''?'choice selected':'choice'} onClick={()=>setSectorFilter('')}>Todos os setores</button>
      {REPORT_SECTORS.map(([v,label])=><button key={v} type="button" className={sectorFilter===v?'choice selected':'choice'} onClick={()=>setSectorFilter(v)}>{label}</button>)}
    </div>
    {loadingReports?<p className="muted">Carregando relatos...</p>:visible.length===0?<div className="empty-state">Ainda não há relatos aprovados para mostrar aqui. O seu pode ser o primeiro a ajudar Carazinho a enxergar o atendimento com os olhos da população. 💚</div>:<div className="report-grid">{visible.map(r=><article className="report-card" key={r.id}><div className="report-meta"><span className={'rating rating-'+r.rating}>{reportLabel(REPORT_RATINGS,r.rating)}</span><span>{reportLabel(REPORT_SECTORS,r.sector)}</span><span>{reportLabel(REPORT_PERIODS,r.period)}</span>{r.wait_time&&<span>Espera: {reportLabel(REPORT_WAITS,r.wait_time).toLowerCase()}</span>}{r.neighborhood&&<span>Bairro {r.neighborhood}</span>}</div><p>{r.report}</p>{r.themes&&r.themes.length>0&&<div className="report-themes">{r.themes.map(t=><span key={t}>{t}</span>)}</div>}</article>)}</div>}
    <p className="public-reports-cta"><a className="primary-btn" href="/relatos">💬 Relatar meu atendimento <span>→</span></a></p>
  </section>;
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

  useEffect(() => {
    let prior = null;
    const expandForPrint = () => {
      if (prior) return;
      prior = Array.from(document.querySelectorAll('details[data-print-expand]'), detail => [detail, detail.open]);
      prior.forEach(([detail]) => { detail.open = true; });
    };
    const restoreAfterPrint = () => {
      if (!prior) return;
      prior.forEach(([detail, open]) => { detail.open = open; });
      prior = null;
    };
    window.addEventListener('beforeprint', expandForPrint);
    window.addEventListener('afterprint', restoreAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', expandForPrint);
      window.removeEventListener('afterprint', restoreAfterPrint);
      restoreAfterPrint();
    };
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
          <div className="eyebrow"><span className="pulse"></span> ABAIXO-ASSINADO · CARAZINHO/RS · 2026</div>
          <h1>O hospital é de todos.<br/><em>A participação também.</em></h1>
          <p>Transparência no HCC, atendimento digno pelo SUS e recuperação do antigo Hospital Operário.</p>
          <div className="hero-actions"><a className="primary-btn" href="#assinar">✍️ Quero assinar <span>→</span></a><a className="primary-btn" href="/relatos" style={{background:'#fff',color:'#176c4b'}}>💬 Relatar meu atendimento <span>→</span></a><a className="cover-text-link" href="#proposta">Conheça a proposta ↓</a></div>
          <div className="trust-line"><span>✓</span> Seu telefone não será exibido publicamente.</div>
        </div>
        <div className="cover-label">CARAZINHO · RIO GRANDE DO SUL</div>
      </section>

      <section className="progress-section">
        <div className="progress-top"><div><span className="eyebrow dark">NOSSA PRIMEIRA CONQUISTA</span><h2>500 vozes por um hospital melhor.</h2></div><div className="counter"><strong>{signers.length}</strong><span>assinaturas</span></div></div>
        <div className="progress-track"><div className="progress-fill" style={{width:progress+'%'}}></div></div>
        <div className="progress-bottom"><span>{Math.max(0,GOAL-signers.length)} para alcançar a meta inicial</span><b>{Math.round(progress)}% da meta</b></div>
      </section>

      <section className="proposal section" id="proposta">
        <div className="section-kicker">01 — ABAIXO-ASSINADO E REIVINDICAÇÕES</div>
        <div className="proposal-summary">
          <h2>O que estamos pedindo?</h2>
          <p className="summary-lead">Queremos atendimento digno pelo SUS, transparência no HCC e participação da comunidade nas decisões de saúde.</p>
          <div className="summary-guarantee"><strong>O HCC não precisa sair do hospital.</strong><p>Não pedimos a transferência de sua sede ou patrimônio. Convênios e particulares permaneceriam com o HCC, se comprovada a viabilidade da separação.</p></div>
          <ol className="summary-proposals">
            <li><h3>Gestão do SUS com estudo independente</h3><p>Solicitamos estudo técnico, jurídico e financeiro. Se viável, seleção pública de Organização Social sem fins lucrativos, conforme as Leis Municipal nº 8.345/2018 e Federal nº 9.637/1998.</p></li>
            <li><h3>Até quatro anos, com metas e fiscalização</h3><p>Prazo inicial proposto, não automático por lei. Avaliação periódica e renovação ou substituição conforme desempenho e legislação, com proteção dos trabalhadores e continuidade dos atendimentos.</p></li>
            <li><h3>Transparência nas contas</h3><p>Publicação mensal de receitas, despesas e critérios auditáveis de divisão de custos entre SUS, convênios e particulares, respeitado o sigilo.</p></li>
            <li><h3>Participação e respeito ao paciente</h3><p>Conselho gestor misto com comunidade, Município, HCC, entidade gestora e Conselho Municipal de Saúde; apuração de relatos, indicadores de qualidade e atendimento digno a todos.</p></li>
            <li><h3>Recuperar o antigo Hospital Operário</h3><p>Estudar situação jurídica, estrutura, custos e financiamento para possível recuperação e ampliação dos serviços públicos de saúde.</p></li>
          </ol>
          <p className="summary-note"><strong>Se a separação não for viável,</strong> pedimos alternativas concretas para melhorar transparência, fiscalização e qualidade do SUS no HCC. Não presumimos desvios ou irregularidades.</p>
          <div className="summary-document" id="balanco-2025-destaque">
            <span><strong>Documentos oficiais</strong><small>Consulte as demonstrações do próprio hospital.</small></span>
            <a href="https://www.hcc.org.br/site/dados/balanco/balanco2025.pdf" target="_blank" rel="noopener noreferrer">Balanço 2025 (PDF) ↗</a>
          </div>
          <div className="summary-actions"><a className="primary-btn" href="#assinar">✍️ Quero assinar <span>→</span></a><a className="summary-secondary" href="/relatos">Relatar atendimento ↗</a></div>
          <details id="texto-integral" className="manifesto-integral" data-print-expand>
            <summary><span><strong>Leia o texto integral e os documentos</strong><small>Fundamentos legais, precedentes da UPA, contas, governança e pedidos detalhados.</small></span></summary>
            <ManifestoIntegral />
          </details>
          <p className="summary-ai">Ainda tem dúvidas? Use o assistente da campanha no canto da tela.</p>
        </div>
      </section>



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
      <PublicReports />
    </main>
    <footer><a className="brand footer-brand" href="#inicio"><span className="brand-mark">+</span><span>POVO DE CARAZINHO <b>PELA SAÚDE PÚBLICA</b></span></a><p>Uma iniciativa de mobilização cidadã. A saúde é um direito de todos.</p><div className="footer-links"><a href="#proposta">A proposta</a><a href="#assinar">Assinar</a><a href="#privacidade" onClick={e=>{e.preventDefault();document.getElementById('privacy-modal').showModal()}}>Privacidade</a></div><dialog id="privacy-modal" className="privacy-modal"><button className="modal-close" onClick={()=>document.getElementById('privacy-modal').close()}>×</button><h2>Aviso de privacidade</h2><p>Este abaixo-assinado solicita nome completo, telefone com DDD e bairro. O telefone é transformado em um código criptográfico para ajudar a impedir assinaturas duplicadas; o número original não é guardado no banco de dados. O bairro é usado para registro da participação comunitária e não é exibido publicamente. A lista pública exibe somente o nome quando houver autorização expressa, validada também no servidor e registrada com data e versão do aviso de consentimento. O sistema não realiza confirmação de identidade por SMS; o telefone é utilizado apenas para gerar um código criptográfico que ajuda a impedir registros duplicados.</p><p>Os dados são utilizados para registrar e contabilizar o apoio a esta mobilização. Você pode solicitar correção ou exclusão dos seus dados ao responsável pela mobilização. Para que esse direito possa ser exercido de forma prática, o responsável deverá divulgar neste site um endereço de contato específico para receber essas solicitações antes de ampliar a divulgação da campanha. A publicação do nome depende do consentimento assinalado no formulário.</p><button className="submit-btn" onClick={()=>document.getElementById('privacy-modal').close()}>Fechar</button></dialog><div className="copyright">© {new Date().getFullYear()} · Carazinho, Rio Grande do Sul</div></footer>
  </div>;
}
createRoot(document.getElementById('root')).render(<App />);

import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './relatos.css';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const RATINGS = [
  ['muito_bom', 'Muito bom'],
  ['bom', 'Bom'],
  ['regular', 'Regular'],
  ['ruim', 'Ruim'],
  ['muito_ruim', 'Muito ruim'],
];
const SECTORS = [
  ['emergencia', 'Emergência'],
  ['internacao', 'Internação'],
  ['maternidade', 'Maternidade'],
  ['cirurgia', 'Cirurgia'],
  ['exames', 'Exames'],
  ['ambulatorio', 'Ambulatório / consultas'],
  ['uti', 'UTI'],
  ['outro', 'Outro setor'],
];
const PERIODS = [
  ['ultimos_30_dias', 'Nos últimos 30 dias'],
  ['ultimos_6_meses', 'Nos últimos 6 meses'],
  ['ultimo_ano', 'No último ano'],
  ['mais_de_1_ano', 'Há mais de 1 ano'],
];
const WAITS = [
  ['ate_1h', 'Até 1 hora'],
  ['1_3h', 'De 1 a 3 horas'],
  ['3_6h', 'De 3 a 6 horas'],
  ['mais_6h', 'Mais de 6 horas'],
  ['nao_se_aplica', 'Não se aplica'],
];
const THEMES = [
  'Acolhimento',
  'Tempo de espera',
  'Informação clara',
  'Dificuldade para ser atendido',
  'Falta de medicamento ou material',
  'Estrutura do local',
  'Respeito no atendimento',
  'Outro',
];

const labelOf = (options, value) => (options.find(([v]) => v === value) || [])[1] || value;

function PublicReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sectorFilter, setSectorFilter] = useState('');

  useEffect(() => {
    async function load() {
      if (!supabase) { setLoading(false); return; }
      const { data, error } = await supabase
        .from('care_reports_public')
        .select('id, rating, sector, period, wait_time, themes, report, neighborhood, created_at')
        .order('created_at', { ascending: false })
        .limit(60);
      if (!error) setReports(data || []);
      setLoading(false);
    }
    load();
  }, []);

  const visible = sectorFilter ? reports.filter((r) => r.sector === sectorFilter) : reports;

  return (
    <section className="public-reports" id="relatos-da-populacao">
      <div className="eyebrow"><span className="pulse"></span> RELATOS DA POPULAÇÃO</div>
      <h2>O que Carazinho está contando</h2>
      <p className="public-intro">
        Relatos aprovados pela mobilização, publicados sem nome e sem telefone.
        Experiências individuais não comprovam, sozinhas, falhas da instituição:
        elas mostram o que a população vive e o que precisa ser apurado.
      </p>
      <div className="choices filter-choices">
        <button type="button" className={sectorFilter === '' ? 'choice selected' : 'choice'} onClick={() => setSectorFilter('')}>Todos os setores</button>
        {SECTORS.map(([v, label]) => (
          <button key={v} type="button" className={sectorFilter === v ? 'choice selected' : 'choice'} onClick={() => setSectorFilter(v)}>{label}</button>
        ))}
      </div>
      {loading ? (
        <p className="muted">Carregando relatos...</p>
      ) : visible.length === 0 ? (
        <div className="empty-state">
          Ainda não há relatos aprovados para mostrar aqui. O seu pode ser o primeiro a
          ajudar Carazinho a enxergar o atendimento com os olhos da população. 💚
        </div>
      ) : (
        <div className="report-grid">
          {visible.map((r) => (
            <article className="report-card" key={r.id}>
              <div className="report-meta">
                <span className={'rating rating-' + r.rating}>{labelOf(RATINGS, r.rating)}</span>
                <span>{labelOf(SECTORS, r.sector)}</span>
                <span>{labelOf(PERIODS, r.period)}</span>
                {r.wait_time && <span>Espera: {labelOf(WAITS, r.wait_time).toLowerCase()}</span>}
                {r.neighborhood && <span>Bairro {r.neighborhood}</span>}
              </div>
              <p>{r.report}</p>
              {r.themes && r.themes.length > 0 && (
                <div className="report-themes">
                  {r.themes.map((t) => <span key={t}>{t}</span>)}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function ChoiceGroup({ legend, options, value, onChange }) {
  return (
    <fieldset className="choice-group">
      <legend>{legend}</legend>
      <div className="choices">
        {options.map(([v, label]) => (
          <button
            key={v}
            type="button"
            className={value === v ? 'choice selected' : 'choice'}
            aria-pressed={value === v}
            onClick={() => onChange(v)}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function App() {
  const [rating, setRating] = useState('');
  const [sector, setSector] = useState('');
  const [period, setPeriod] = useState('');
  const [waitTime, setWaitTime] = useState('');
  const [themes, setThemes] = useState([]);
  const [report, setReport] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [identify, setIdentify] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [sent, setSent] = useState(false);

  function toggleTheme(theme) {
    setThemes((current) =>
      current.includes(theme) ? current.filter((t) => t !== theme) : [...current, theme].slice(0, 8)
    );
  }

  async function submit(e) {
    e.preventDefault();
    setNotice({ type: '', text: '' });
    if (honeypot) { setSent(true); return; }
    if (!rating) return setNotice({ type: 'error', text: 'Escolha como foi o atendimento.' });
    if (!sector) return setNotice({ type: 'error', text: 'Escolha o setor do atendimento.' });
    if (!period) return setNotice({ type: 'error', text: 'Escolha quando foi o atendimento.' });
    if (report.trim().length < 20) return setNotice({ type: 'error', text: 'Conte um pouco mais: o relato precisa ter pelo menos 20 caracteres.' });
    if (identify && contactName.trim().length < 3) return setNotice({ type: 'error', text: 'Informe seu nome ou desmarque a identificação.' });
    const cleanPhone = contactPhone.replace(/\D/g, '');
    if (identify && cleanPhone && (cleanPhone.length < 10 || cleanPhone.length > 11)) {
      return setNotice({ type: 'error', text: 'Informe um telefone válido com DDD ou deixe em branco.' });
    }
    if (!consent) return setNotice({ type: 'error', text: 'É necessário autorizar o uso do relato pela mobilização.' });
    if (!supabase) return setNotice({ type: 'error', text: 'O sistema de relatos ainda está sendo configurado.' });

    setSending(true);
    try {
      const { error } = await supabase.from('care_reports').insert({
        rating,
        sector,
        period,
        wait_time: waitTime || null,
        themes,
        report: report.trim(),
        neighborhood: neighborhood.trim() || null,
        contact_name: identify ? contactName.trim() : null,
        contact_phone: identify && cleanPhone ? cleanPhone : null,
        consent: true,
        consent_version: '2026-12-13-v1',
      });
      if (error) throw error;
      setSent(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setNotice({ type: 'error', text: 'Não foi possível enviar agora. Tente novamente em alguns minutos.' });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark">+</span>
          <span>POVO DE CARAZINHO <b>PELA SAÚDE PÚBLICA</b></span>
        </a>
        <a className="nav-cta" href="/#assinar">Assinar o abaixo-assinado ↗</a>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow"><span className="pulse"></span> RELATOS DA POPULAÇÃO · CARAZINHO/RS</div>
          <h1>Como foi seu atendimento <em>no HCC?</em></h1>
          <p>
            Conte sua experiência no Hospital de Caridade de Carazinho. Seu relato ajuda a
            população a mostrar, com dados, o que precisa melhorar. Você pode relatar de
            forma anônima: nenhum relato aparece publicamente sem autorização.
          </p>
          <div className="trust-line">✓ Anônimo por padrão · Não é canal oficial do hospital · Em emergência, ligue 192</div>
        </section>

        {sent ? (
          <section className="card success-card" role="status">
            <h2>Relato recebido. Obrigado! 💚</h2>
            <p>
              Sua experiência foi registrada e será lida pela mobilização. Ela não aparece
              publicamente. Se quiser fortalecer ainda mais, assine o abaixo-assinado e
              compartilhe esta página com quem também foi atendido no HCC.
            </p>
            <div className="actions">
              <a className="primary-btn" href="/#assinar">Assinar o abaixo-assinado →</a>
              <a
                className="secondary-btn"
                href={'https://wa.me/?text=' + encodeURIComponent('Conte como foi seu atendimento no HCC, com opção de anonimato: ' + window.location.href)}
                target="_blank"
                rel="noreferrer"
              >
                Compartilhar no WhatsApp ↗
              </a>
            </div>
          </section>
        ) : (
          <form className="card" onSubmit={submit}>
            <ChoiceGroup legend="1. Como foi o atendimento?" options={RATINGS} value={rating} onChange={setRating} />
            <ChoiceGroup legend="2. Em qual setor?" options={SECTORS} value={sector} onChange={setSector} />
            <ChoiceGroup legend="3. Quando foi?" options={PERIODS} value={period} onChange={setPeriod} />
            <ChoiceGroup legend="4. Quanto tempo esperou? (opcional)" options={WAITS} value={waitTime} onChange={setWaitTime} />

            <fieldset className="choice-group">
              <legend>5. O que mais marcou? (pode escolher vários)</legend>
              <div className="choices">
                {THEMES.map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    className={themes.includes(theme) ? 'choice selected' : 'choice'}
                    aria-pressed={themes.includes(theme)}
                    onClick={() => toggleTheme(theme)}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="field">
              6. Conte o que aconteceu
              <textarea
                value={report}
                onChange={(e) => setReport(e.target.value)}
                maxLength={4000}
                rows={6}
                placeholder="Ex.: Cheguei à emergência às 14h com meu pai, esperamos... Fomos bem atendidos quando..."
                required
              />
              <small>Não inclua nome de pacientes, prontuário, exames ou dados médicos que identifiquem pessoas.</small>
            </label>

            <label className="field">
              Bairro (opcional)
              <input
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                maxLength={80}
                placeholder="Digite seu bairro"
                autoComplete="address-level3"
              />
            </label>

            <label className="check">
              <input type="checkbox" checked={identify} onChange={(e) => setIdentify(e.target.checked)} />
              <span>Quero me identificar para contato (opcional). Sem isso, o relato é anônimo.</span>
            </label>
            {identify && (
              <>
                <label className="field">
                  Seu nome
                  <input value={contactName} onChange={(e) => setContactName(e.target.value)} maxLength={120} autoComplete="name" placeholder="Digite seu nome" />
                </label>
                <label className="field">
                  Telefone com DDD (opcional)
                  <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="(54) 99999-9999" />
                </label>
              </>
            )}

            <label className="honeypot" aria-hidden="true">
              Não preencha
              <input value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
            </label>

            <label className="check">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>
                Autorizo a mobilização Povo de Carazinho pela Saúde Pública a guardar e usar
                meu relato, de forma resumida e sem me identificar publicamente, em relatórios
                e pedidos de providências aos órgãos competentes.
              </span>
            </label>

            {notice.text && <div className={'notice ' + notice.type} role="status">{notice.text}</div>}

            <button className="submit-btn" type="submit" disabled={sending}>
              {sending ? 'Enviando...' : 'Enviar meu relato →'}
            </button>
            <small className="form-foot">
              Este formulário é de uma mobilização cidadã e não substitui a Ouvidoria do SUS (136)
              nem canais oficiais do hospital.
            </small>
          </form>
        )}

        <PublicReports />

        <section className="info-grid">
          <article>
            <h3>Seus direitos</h3>
            <p>Atendimento digno, respeitoso e sem discriminação é direito de quem usa o SUS. Informação clara sobre seu atendimento também.</p>
          </article>
          <article>
            <h3>Canais oficiais</h3>
            <p>Ouvidoria do SUS: <b>136</b>. Emergência: <b>SAMU 192</b>. Registrar também nos canais oficiais ajuda a apuração.</p>
          </article>
          <article>
            <h3>Privacidade</h3>
            <p>Relatos ficam guardados de forma privada. Publicamos apenas números resumidos, sem expor ninguém.</p>
          </article>
        </section>
      </main>

      <footer>
        <p>Uma iniciativa de mobilização cidadã. A saúde é um direito de todos.</p>
        <div className="footer-links">
          <a href="/">Abaixo-assinado</a>
          <a href="https://www.instagram.com/despertaczo" target="_blank" rel="noreferrer">@despertaczo</a>
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);

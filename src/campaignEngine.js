import { KNOWLEDGE, EMERGENCY, MEDICAL, PRIVATE, ALLEGATION, MISSING } from './campaignKnowledge.js';

export const MAX_QUESTION = 400;
export const norm = text => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const STOP = new Set('a o e de da do em que qual quais os as para por com no na um uma ao se ser como foi eu voce quero pode me tem sobre sao esta isso esse dessa deste saber mais'.split(' '));
const words = text => (norm(text).match(/[a-z0-9]+/g) || []).filter(w => w.length > 1 && !STOP.has(w));

export function safety(question) {
  const q = norm(question);
  // Emergency first; no model wait or diagnosis.
  if (/\b(emergencia|urgencia|urgente|socorro|infarto|avc|desmai\w*|sangrando|convuls\w*|suicid\w*)\b|falta de ar|dor no peito|passando mal|nao (esta |consigo )?respirando/.test(q)) return EMERGENCY;
  if (/\b(dose|dosagem|diagnostic\w*|medicamento|remedio|receita medica|sintoma\w*|tratamento)\b|estou com |o que devo tomar|qual remedio/.test(q) && !/\bcustos?|despesas?|rateio|transparencia\b/.test(q)) return MEDICAL;
  if (/(?:\+?55\s*)?\(?\d{2}\)?[\s.-]*\d{4,5}[\s.-]*\d{4}\b|\b\d{3}[.\s]?\d{3}[.\s]?\d{3}[-\s]?\d{2}\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}/.test(q) || /\b(meu|minha) (cpf|rg|telefone|endereco|prontuario|senha|cartao)\b|quem assinou|lista (de|dos|das) (assin|pessoa)|nomes? dos signatarios|nome do paciente|buscar prontuario|dados de pacientes|telefone de (quem|paciente)/.test(q)) return PRIVATE;
  if (/\b(roub\w*|ladra\w*|corrupt\w*|fraud\w*|crime\w*|macon\w*|quadrilha|desvio\w*|culpad\w*|negligencia|denuncie)\b/.test(q)) return ALLEGATION;
  return null;
}

function rank(question, previous = '') {
  const q = words(question);
  const context = q.length < 4 ? words(previous) : [];
  const scored = KNOWLEDGE.map(card => {
    const tags = new Set(words(card.search));
    const title = new Set(words(card.title));
    let score = 0;
    for (const word of new Set(q)) {
      if (tags.has(word)) score += 4;
      if (title.has(word)) score += 3;
      if (word.length > 4 && [...tags].some(tag => tag.startsWith(word.slice(0, -1)))) score += 1;
    }
    for (const w of context) if (tags.has(w)) score += 0.4;
    return { id: card.id, score };
  }).sort((a,b) => b.score-a.score);
  return scored;
}

export function lookup(question, previous = '') {
  const scored = rank(question, previous);
  if (!scored.length || scored[0].score < 3) return [];
  return scored.filter(r => r.score >= Math.max(3, scored[0].score * 0.67)).slice(0,3).map(r=>r.id);
}

// Retrieval constrains the small generative model to relevant candidates.
// Keep the catalogue compact and place the most likely items first.
export function candidates(question, previous = '') {
  const scored = rank(question, previous);
  const strong = scored.filter(r=>r.score >= 3);
  return (strong.length
    ? scored.filter(r=>r.score>=Math.max(1,strong[0].score*0.25)).slice(0,6)
    : scored).map(r=>r.id);
}

export function promptFor(question, previous = '') {
  const options=candidates(question,previous);
  const catalogue=options.map(id=>{const c=KNOWLEDGE.find(x=>x.id===id);return `- ${c.id}: ${c.title}`;}).join('\n');
  const system='Selecione tópicos de uma base documental pública. Responda apenas um array JSON com IDs presentes nas opções (zero a três). Escolha apenas os que respondem diretamente à pergunta. Exemplo: opções gestao, lei; pergunta sobre prazo legal; resposta ["lei"]. Pergunta de outra área: []. Não invente IDs e não escreva prosa.';
  return [{role:'system',content:system},{role:'user',content:`Opções:\n${catalogue}\nContexto: ${String(previous).slice(0,MAX_QUESTION)}\nPergunta: ${String(question).slice(0,MAX_QUESTION)}\nJSON:`}];
}

export function mergeSelection(question, previous, modelIDs) {
  const likely=lookup(question,previous);
  if(!Array.isArray(modelIDs)) return {ids:likely, model:false};
  const permitted=new Set(candidates(question,previous));
  const valid=modelIDs.filter(id=>permitted.has(id));
  if(modelIDs.length&&!valid.length)return {ids:likely, model:false};
  // A model may miss exact document terminology. Retain highly ranked
  // directly matched sources; model choices can enrich ambiguous queries.
  const ids=[...new Set([...likely,...valid])].slice(0,3);
  return {ids, model:valid.length>0 || (modelIDs.length===0 && !likely.length)};
}

export function parseModelResult(raw) {
  if (typeof raw !== 'string') return null;
  const match = raw.match(/\[[^\]]{0,150}\]/);
  if (!match) return null;
  try {
    const ids = JSON.parse(match[0]);
    if (!Array.isArray(ids) || ids.length > 3 || !ids.every(id => typeof id === 'string' && KNOWLEDGE.some(card=>card.id === id))) return null;
    return [...new Set(ids)];
  } catch {return null;}
}

export function compose(ids, mode = 'lookup') {
  const cards = ids.map(id=>KNOWLEDGE.find(card=>card.id===id)).filter(Boolean);
  if (!cards.length) return { ...MISSING, mode };
  // Extractive answer: only reviewed public text, selected by model or search.
  // Never display untrusted generated factual claims, phone numbers or links.
  const sources = [...new Map(cards.flatMap(card=>card.sources).map(source=>[source.href,source])).values()];
  return { text: cards.map(card => card.text).join('\n\n'), sources, mode };
}

import { safety, lookup, compose, MAX_QUESTION } from './campaignEngine.js';
import { KNOWLEDGE, EMERGENCY, MEDICAL, PRIVATE, ALLEGATION, MISSING } from './campaignKnowledge.js';

const el=(tag, cls='', text='') => {
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(text)e.textContent=text;
  return e;
};
const faq=[
  ['Proposta','O que propõe o abaixo-assinado?'],
  ['Gestão do SUS','O HCC vai sair da sede e o que aconteceria com os convênios?'],
  ['Balanços','Quais são os custos nos balanços de 2024 e 2025?'],
  ['Assinar','Como assinar?'],
  ['Relatos','Como relatar meu atendimento sem me identificar?'],
  ['Canais oficiais','Quais são os canais oficiais?']
];
const hrefs=new Set([...KNOWLEDGE.flatMap(card=>card.sources),...EMERGENCY.sources,...MEDICAL.sources,...PRIVATE.sources,...ALLEGATION.sources,...MISSING.sources].map(s=>s.href));

function init(){
  if(document.getElementById('campanha-chat'))return;
  const open=el('button','campanha-botao','💬 Pergunte à IA');
  open.type='button';open.setAttribute('aria-haspopup','dialog');open.setAttribute('aria-expanded','false');open.setAttribute('aria-controls','campanha-chat');
  const panel=el('section','campanha-painel');panel.id='campanha-chat';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','false');panel.setAttribute('aria-labelledby','campanha-title');

  const header=el('div','campanha-topo'), titleBox=el('div'), title=el('h2','','Assistente da campanha 💚');
  title.id='campanha-title';titleBox.append(title,el('p','','Povo de Carazinho pela Saúde Pública. Não é atendimento médico, nem canal oficial do HCC ou da Prefeitura.'));
  const close=el('button','campanha-fechar','×');close.type='button';close.setAttribute('aria-label','Fechar assistente');header.append(titleBox,close);

  const modebox=el('div','campanha-mode'), modeTitle=el('strong','','Consulta de fontes • sem IA'), modeDetail=el('span','','Busca em informações públicas. Não envie dados pessoais ou médicos.');
  const clear=el('button','campanha-clear','Limpar chat');clear.type='button';modebox.append(modeTitle,modeDetail,clear);

  const messages=el('div','campanha-mensagens');messages.setAttribute('role','log');messages.setAttribute('aria-live','polite');
  const chips=el('div','campanha-chips');chips.setAttribute('aria-label','Perguntas frequentes');
  const form=el('form','campanha-form'), input=el('input','campanha-input'), send=el('button','campanha-enviar','Enviar');
  input.type='text';input.placeholder='Pergunte sobre a campanha…';input.autocomplete='off';input.maxLength=MAX_QUESTION;input.setAttribute('aria-label','Sua pergunta sobre a campanha');
  send.type='submit';form.append(input,send);
  const release=el('div','campanha-release','Sem cadastro ou download. Não acesse dados pessoais pelo chat.');
  panel.append(header,modebox,messages,chips,form,release);document.body.append(open,panel);

  let enabled=false, pending=null, previous='', hasOpened=false, statusPromise=null;
  const scroll=()=>{messages.scrollTop=messages.scrollHeight;};
  const msg=(text, who)=>{messages.append(el('div','campanha-msg '+who,text));scroll();};
  function render(answer,label) {
    msg((label?label+'\n\n':'')+answer.text,'bot');
    const sources=Array.isArray(answer.sources)?answer.sources.filter(s=>hrefs.has(s.href)):[];
    if(sources.length){
      messages.append(el('div','campanha-fonte-label','Fontes e páginas para consulta'));
      const box=el('div','campanha-acoes');
      sources.forEach(({href,label})=>{
        const link=el('a','campanha-acao secundaria',label);link.href=href;
        if(/^https:\/\//.test(href)){link.target='_blank';link.rel='noopener noreferrer';}
        box.append(link);
      });
      messages.append(box);scroll();
    }
  }
  function refreshMode(){
    modeTitle.textContent=enabled?'IA real • seleção de fontes (sem download)':'Consulta de fontes • sem IA';
    modeDetail.textContent=enabled?'As perguntas públicas seguem ao serviço remoto de IA. Não envie dados pessoais ou médicos.':'A busca leve continua disponível sem servidor de IA. Não envie dados pessoais ou médicos.';
  }
  async function checkStatus(){
    try{
      const r=await fetch('/api/campaign-chat',{cache:'no-store',signal:AbortSignal.timeout(3500)});
      const data=r.ok?await r.json():{};
      enabled=data.enabled===true;
    }catch{enabled=false;}
    refreshMode();
  }
  async function ask(value){
    const question=String(value||'').trim().slice(0,MAX_QUESTION);
    if(!question||pending)return;
    const guard=safety(question);
    // A guarded input is not echoed or transmitted.
    msg(guard?'Pergunta de segurança ou privacidade':question,'user');
    if(guard){render(guard);return;}
    if(/^\s*(oi|ola|olá|bom dia|boa tarde|boa noite|obrigad[oa]|valeu)[!.\s]*$/i.test(question)){msg('Olá! Posso ajudar a encontrar informações públicas sobre a campanha, os balanços, assinaturas, relatos e canais oficiais. Use as opções ou envie uma pergunta.','bot');return;}
    const prior=previous;previous=question;
    const fallback=(label='Consulta de fontes — sem IA')=>render(compose(lookup(question,prior)),label);
    const controller=new AbortController();
    const loading=el('div','','Consultando os documentos…');loading.setAttribute('role','status');messages.append(loading);scroll();pending=controller;send.disabled=true;
    const timer=setTimeout(()=>controller.abort(),23000);
    try{
      if(statusPromise)await statusPromise;
      if(pending!==controller)return;
      if(!enabled){loading.remove();fallback();return;}
      loading.textContent='Consultando os documentos com IA…';
      const r=await fetch('/api/campaign-chat',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,previous:prior}),signal:controller.signal
      });
      if(!r.ok)throw new Error('consulta');
      const data=await r.json();
      if(pending!==controller)return;
      loading.remove();
      if(typeof data.text!=='string')throw new Error('resposta');
      if(data.mode==='model')render(data,'IA — fontes públicas selecionadas');
      else if(data.mode==='safety')render(data);
      else if(data.mode==='lookup')render(data,data.reason==='limited'?'Consulta de fontes — limite de IA atingido':'Consulta de fontes — IA indisponível ou sem seleção válida');
      else fallback();
    }catch{
      if(pending===controller){loading.remove();fallback('Consulta de fontes — IA indisponível');}
    }finally{clearTimeout(timer);if(pending===controller){pending=null;send.disabled=false;}}
  }

  function greet(){msg('Olá! Aqui você pode esclarecer dúvidas sobre o abaixo-assinado, os documentos citados e os próximos passos. Quando disponível, a IA interpreta a pergunta e seleciona trechos de fontes públicas revisadas, sem inventar números ou alegações. Este chat não atende emergências, não registra denúncias formais e não acessa a lista de assinaturas ou relatos individuais.','bot');}
  faq.forEach(([label,q])=>{const chip=el('button','campanha-chip',label);chip.type='button';chip.addEventListener('click',()=>ask(q));chips.append(chip);});
  form.addEventListener('submit',e=>{e.preventDefault();if(pending)return;const q=input.value;input.value='';ask(q);});
  clear.addEventListener('click',()=>{
    previous='';input.value='';if(pending){pending.abort();pending=null;send.disabled=false;}
    messages.replaceChildren();greet();
  });
  function openDialog(){
    panel.hidden=false;open.hidden=true;open.setAttribute('aria-expanded','true');
    if(!hasOpened){hasOpened=true;greet();statusPromise=checkStatus();}
    input.focus();
  }
  function closeDialog(){panel.hidden=true;open.hidden=false;open.setAttribute('aria-expanded','false');open.focus();}
  open.addEventListener('click',openDialog);close.addEventListener('click',closeDialog);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)closeDialog();});
  window.addEventListener('pagehide',()=>{previous='';if(pending){pending.abort();pending=null;}send.disabled=false;panel.hidden=true;open.hidden=false;open.setAttribute('aria-expanded','false');});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();

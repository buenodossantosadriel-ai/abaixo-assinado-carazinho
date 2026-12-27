import { randomBytes, createHash } from 'node:crypto';
import { MAX_QUESTION, safety, lookup, compose, promptFor, parseModelResult, mergeSelection } from '../src/campaignEngine.js';

const MAX_BODY=4096;
const DEFAULT_DAILY=100;
const MAX_OUTPUT_TOKENS=64;
const HEX_SALT=randomBytes(16).toString('hex');
let day='', total=0, active=0;
const counters=new Map();

// Defense in depth for a small public pilot. In-memory limits are per
// runtime instance, not a durable global spending guarantee; the chosen
// upstream must have a hard free-plan quota or a server-side cap.
function reserve(req, limit){
  const today=new Date().toISOString().slice(0,10);
  if(day!==today){day=today;total=0;counters.clear();}
  const now=Date.now();
  for(const [key, entry] of counters)if(now-entry.start>60000)counters.delete(key);
  const ip=req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const key=createHash('sha256').update(HEX_SALT+today+ip).digest('hex');
  const entry=counters.get(key)||{start:now,count:0};
  if(active>=2 || total>=limit || entry.count>=5)return false;
  entry.count++;counters.set(key,entry);total++;active++;
  return true;
}

function config(env){
  if(env.CAMPAIGN_AI_ENABLED!=='true')return null;
  try{
    const provider=env.CAMPAIGN_AI_PROVIDER||'compatible';
    if(!['compatible','vercel','groq'].includes(provider))return null;
    const base=provider==='groq'?'https://api.groq.com/openai/v1':env.CAMPAIGN_AI_BASE_URL;
    const model=provider==='groq'?env.GROQ_MODEL:env.CAMPAIGN_AI_MODEL;
    if(!base||!model)return null;
    const url=new URL(base);
    const local=provider==='compatible'&&env.CAMPAIGN_AI_ALLOW_LOCAL_TEST==='true'&&['127.0.0.1','localhost'].includes(url.hostname)&&url.protocol==='http:';
    if((url.protocol!=='https:'&&!local)||url.username||url.password||url.search||url.hash)return null;
    // Never forward the Vercel identity token to any other origin.
    if(provider==='vercel' && url.href.replace(/\/$/,'')!=='https://ai-gateway.vercel.sh/v1')return null;
    const key=provider==='groq' ? (env.GROQ_API_KEY||'') : provider==='vercel' ? (env.CAMPAIGN_AI_API_KEY||env.VERCEL_OIDC_TOKEN||'') : (env.CAMPAIGN_AI_API_KEY||'');
    if(!local&&!key)return null;
    const limit=Math.max(1, Math.min(500, Number.parseInt(env.CAMPAIGN_AI_MAX_DAILY_REQUESTS||DEFAULT_DAILY,10)||DEFAULT_DAILY));
    return {url:url.href.replace(/\/$/,'')+'/chat/completions',key,model:String(model).slice(0,120),provider,limit};
  }catch{return null;}
}

const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});

async function readBounded(req){
  const length=Number(req.headers.get('content-length')||0);
  if(length>MAX_BODY)throw new Error('size');
  if(!req.body)throw new Error('empty');
  const reader=req.body.getReader();
  const decoder=new TextDecoder();
  let raw='',n=0;
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      n+=value.byteLength;
      if(n>MAX_BODY){await reader.cancel();throw new Error('size');}
      raw+=decoder.decode(value,{stream:true});
    }
    raw+=decoder.decode();
  }finally{reader.releaseLock();}
  return JSON.parse(raw);
}

// GET reports configuration only, never exposes tokens/base URL or calls AI.
// POST selects factual documents using a real model if explicitly configured.
export function createHandler({env=process.env, fetchImpl=fetch}={}){
  return async function handler(req){
    const conf=config(env);
    if(req.method==='GET')return json({enabled:!!conf});
    if(req.method!=='POST')return json({error:'Método não permitido.'},405);
    const origin=req.headers.get('origin');
    try{if(origin&&new URL(origin).host!==new URL(req.url).host)return json({error:'Origem não permitida.'},403);}catch{return json({error:'Origem inválida.'},403);}
    if(req.headers.get('sec-fetch-site')==='cross-site')return json({error:'Origem não permitida.'},403);
    if(!/^application\/json\b/i.test(req.headers.get('content-type')||''))return json({error:'Use JSON.'},415);
    let data;
    try{data=await readBounded(req);}catch{return json({error:'Pergunta inválida ou muito longa.'},400);}
    if(!data||typeof data!=='object'||Array.isArray(data)||
      typeof data.question!=='string'||!data.question.trim()||data.question.length>MAX_QUESTION||
      (data.previous!==undefined&&(typeof data.previous!=='string'||data.previous.length>MAX_QUESTION)))return json({error:'Pergunta inválida.'},400);
    const question=data.question.trim();
    const previous=data.previous&&!safety(data.previous)?data.previous.trim():'';
    const guard=safety(question);
    if(guard)return json({...guard,mode:'safety'});
    const fallback=reason=>json({...compose(lookup(question,previous)),reason});
    if(!conf)return fallback('disabled');
    if(!reserve(req,conf.limit))return fallback('limited');
    try{
      const response=await fetchImpl(conf.url,{
        method:'POST',
        headers:{'Content-Type':'application/json',...(conf.key?{Authorization:'Bearer '+conf.key}:{})},
        body:JSON.stringify({
          model:conf.model,messages:promptFor(question,previous),temperature:0,stream:false,
          ...(conf.provider==='groq'
            ? {max_completion_tokens:conf.model.startsWith('openai/gpt-oss-')?256:MAX_OUTPUT_TOKENS,
               ...(conf.model.startsWith('openai/gpt-oss-')?{reasoning_effort:'low'}:{}),
               ...(conf.model==='qwen/qwen3.8-27b'?{reasoning_effort:'none'}:{})}
            : {max_tokens:MAX_OUTPUT_TOKENS})
        }),
        signal:AbortSignal.timeout(20000),
        redirect:'error'
      });
      if(!response.ok)return fallback(response.status===429?'limited':'unavailable');
      const result=await response.json();
      const content=result?.choices?.[0]?.message?.content;
      const selection=mergeSelection(question,previous,parseModelResult(content));
      return json(compose(selection.ids,selection.model?'model':'lookup'));
    }catch{
      // No question, credentials, provider payload, or personal information
      // are logged or returned by this endpoint.
      return fallback('unavailable');
    }finally{active=Math.max(0,active-1);}
  };
}
const handler = createHandler();
export const GET = handler;
export const POST = handler;

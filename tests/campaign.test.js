import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from '../api/campaign-chat.js';
import {safety,lookup,compose,mergeSelection,parseModelResult,promptFor} from '../src/campaignEngine.js';

const config={CAMPAIGN_AI_ENABLED:'true',CAMPAIGN_AI_BASE_URL:'https://model.example/v1',CAMPAIGN_AI_MODEL:'qwen',CAMPAIGN_AI_API_KEY:'test-secret'};
const req=(question, ip='192.0.2.1',extras={})=>new Request('https://petition.example/api/campaign-chat',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://petition.example','x-vercel-forwarded-for':ip,...extras},body:JSON.stringify({question})});
const payload=async res=>await res.json();
test('consulta leve preserva proposta, balanço, direitos e privacy',()=>{
  assert.deepEqual(lookup('O HCC vai sair da sede e o particular vai ser transferido?'),['gestao']);
  assert.ok(compose(lookup('Qual o balanço de 2025?')).text.includes('R$ 84.679.754,31'));
  assert.ok(compose(lookup('Até quando vai o contrato de 4 anos?')).text.includes('a lei fixa automaticamente'));
  assert.ok(compose(lookup('Como faço para assinar?')).sources.some(s=>s.href==='/#assinar'));
  assert.equal(compose(lookup('Qual a distância da Lua?')).mode,'lookup');
});
test('questões de emergência, dados pessoais e acusações não chegam ao modelo',async()=>{
  const handler=createHandler({env:config,fetchImpl:()=>{throw new Error('não deveria chamar');}});
  for(const [i,q] of ['Estou com falta de ar e dor no peito','Meu telefone é (54) 99999-9999','Quem são os corruptos que desviaram dinheiro?', 'Qual remédio devo tomar?'].entries()){
    assert.ok(safety(q));
    const r=await handler(req(q,'192.0.2.'+(10+i)));
    assert.equal(r.status,200);assert.equal((await payload(r)).mode,'safety');
  }
});
test('sem ativação: não chama modelo, informa claramente fallback',async()=>{
  const handler=createHandler({env:{...config,CAMPAIGN_AI_ENABLED:'false'},fetchImpl:()=>{throw new Error('não deveria chamar');}});
  const status=await handler(new Request('https://petition.example/api/campaign-chat'));
  assert.deepEqual(await payload(status),{enabled:false});
  const answer=await payload(await handler(req('Como assinar?','192.0.2.20')));
  assert.equal(answer.mode,'lookup');assert.equal(answer.reason,'disabled');
});
test('modelo real configurável: chamada OpenAI-compatible e resultado apenas de fontes aprovadas',async()=>{
  let called=0;
  const handler=createHandler({env:config,fetchImpl:async (url,options)=>{
    called++;
    assert.equal(url,'https://model.example/v1/chat/completions');
    assert.equal(options.headers.Authorization,'Bearer test-secret');
    assert.equal(JSON.parse(options.body).max_tokens,64);
    assert.ok(JSON.parse(options.body).messages[1].content.includes('Pergunta:'));
    return Response.json({choices:[{message:{content:'["conselho"]'}}]});
  }});
  const answer=await payload(await handler(req('Escutar os moradores por meio de colegiado tem a ver com a ideia?','192.0.2.30')));
  assert.equal(called,1);assert.equal(answer.mode,'model');assert.ok(answer.text.includes('Conselho Gestor Misto'));
  assert.ok(!JSON.stringify(answer).includes('test-secret'));
});
test('saída do modelo malformada ou URL inventada é rejeitada',async()=>{
  assert.equal(parseModelResult('https://example.invalid'),null);
  assert.equal(parseModelResult('["inventado"]'),null);
  assert.deepEqual(parseModelResult('```json\n["lei"]\n```'),['lei']);
  const selected=mergeSelection('O HCC vai sair da sede?','',['lei']);
  assert.ok(selected.ids.includes('gestao'));
  const handler=createHandler({env:config,fetchImpl:async()=>Response.json({choices:[{message:{content:'["https://example.invalid"]'}}]})});
  const answer=await payload(await handler(req('Como assinar?','192.0.2.31')));
  assert.equal(answer.mode,'lookup');assert.ok(!JSON.stringify(answer).includes('example.invalid'));
});
test('limite upstream volta para consulta leve',async()=>{
  const handler=createHandler({env:config,fetchImpl:async()=>new Response('',{status:429})});
  const answer=await payload(await handler(req('Como assinar?','192.0.2.32')));
  assert.equal(answer.mode,'lookup');assert.equal(answer.reason,'limited');
});
test('token OIDC só pode ir ao gateway Vercel explicitamente escolhido',async()=>{
  const bad=createHandler({env:{...config,CAMPAIGN_AI_PROVIDER:'vercel',CAMPAIGN_AI_BASE_URL:'https://ai-gateway.vercel.sh.evil.example/v1',CAMPAIGN_AI_API_KEY:'',VERCEL_OIDC_TOKEN:'mock-oidc'},fetchImpl:()=>{throw new Error('não deve chamar');}});
  assert.deepEqual(await payload(await bad(new Request('https://petition.example/api/campaign-chat'))),{enabled:false});
  let called=false;
  const good=createHandler({env:{...config,CAMPAIGN_AI_PROVIDER:'vercel',CAMPAIGN_AI_BASE_URL:'https://ai-gateway.vercel.sh/v1',CAMPAIGN_AI_API_KEY:'',VERCEL_OIDC_TOKEN:'mock-oidc'},fetchImpl:async (url,o)=>{
    called=true;assert.equal(url,'https://ai-gateway.vercel.sh/v1/chat/completions');assert.equal(o.headers.Authorization,'Bearer mock-oidc');
    return Response.json({choices:[{message:{content:'["assinar"]'}}]});
  }});
  assert.equal((await payload(await good(req('Como assinar?','192.0.2.33')))).mode,'model');assert.equal(called,true);
});
test('origem diferente, métodos e payload abusivo são rejeitados',async()=>{
  const handler=createHandler({env:{}});
  assert.equal((await handler(req('test','192.0.2.40',{'Origin':'https://other.example'}))).status,403);
  assert.equal((await handler(req('x'.repeat(401),'192.0.2.40'))).status,400);
  assert.equal((await handler(new Request('https://petition.example/api/campaign-chat',{method:'DELETE'}))).status,405);
});
test('prompt não inclui nomes, listas de assinatura ou dados de formulário',()=>{
  const prompt=JSON.stringify(promptFor('Qual a proposta?'));
  assert.ok(!/petition_signatures|full_name|supabase|neighborhood/i.test(prompt));
});
test('Groq somente envia a chave ao host oficial, com configuração explícita',async()=>{
  const env={CAMPAIGN_AI_ENABLED:'true',CAMPAIGN_AI_PROVIDER:'groq',GROQ_MODEL:'openai/gpt-oss-20b',GROQ_API_KEY:'mock-groq-secret',CAMPAIGN_AI_BASE_URL:'https://evil.example/v1'};
  let called=false;
  const handler=createHandler({env,fetchImpl:async(url,o)=>{
    called=true;assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');
    assert.equal(o.headers.Authorization,'Bearer mock-groq-secret');
    const body=JSON.parse(o.body);
    assert.equal(body.model,'openai/gpt-oss-20b');
    assert.equal(body.max_completion_tokens,256);
    assert.equal(body.reasoning_effort,'low');
    return Response.json({choices:[{message:{content:'["assinar"]'}}]});
  }});
  assert.deepEqual(await payload(await handler(new Request('https://petition.example/api/campaign-chat'))),{enabled:true});
  const answer=await payload(await handler(req('Como assinar?','192.0.2.51')));
  assert.equal(answer.mode,'model');assert.equal(called,true);
  assert.ok(!JSON.stringify(answer).includes('mock-groq-secret'));
  const missing=createHandler({env:{...env,GROQ_API_KEY:''}});
  assert.deepEqual(await payload(await missing(new Request('https://petition.example/api/campaign-chat'))),{enabled:false});
});

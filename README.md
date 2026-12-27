# Carazinho pelo Seu Hospital

Abaixo-assinado cidadão por transparência, participação social e melhoria da gestão hospitalar em Carazinho/RS.

## Stack
- React + Vite
- Supabase Database + Edge Functions
- Vercel

## Privacidade
O formulário solicita nome completo e telefone com DDD. O telefone é enviado por HTTPS para uma Edge Function, que gera um HMAC-SHA-256 usando uma chave secreta do Supabase. Somente o código HMAC é armazenado para impedir duplicidades; o telefone original não é gravado. O bairro é armazenado para administração da campanha e não é exibido publicamente. A consulta pública recebe somente nome e data de assinatura. A publicação do nome exige consentimento expresso, validado no servidor e registrado com data e versão do aviso.

A tabela mantém RLS habilitado, permite leitura pública apenas dos campos de nome/data e não permite inserções diretas por visitantes. As inserções são feitas pela Edge Function usando chave secreta mantida no ambiente do Supabase. Novas assinaturas registram `consent_at` e `consent_version`; assinaturas anteriores permanecem intactas e não recebem consentimento retroativo.

## Configuração Vercel
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Supabase
- Projeto: `szuepnzcldgignzrywla`
- Edge Function: `submit-signature`
- Migrations: `supabase/migrations/20261204100000_create_petition_signatures.sql` e `supabase/migrations/20261206165000_add_signature_consent_audit.sql`

## Desenvolvimento
```bash
npm install
npm run dev
```

A meta de 500 assinaturas é inicial; o formulário permanece aberto depois de alcançada.

## Assistente da campanha (revisão: sem WhatsApp, sem download)

O widget das páginas inicial e de relatos foi substituído por um assistente documental. A consulta leve funciona sem modelo; quando o servidor estiver habilitado, um LLM real interpreta a mensagem e seleciona os trechos relevantes da base pública revisada. O texto exibido e os links saem exclusivamente da base, não de uma resposta factual livre gerada pelo modelo. Isso reduz alucinações em temas jurídicos, financeiros e de saúde. A base é personalização por recuperação de informações, não novo treinamento dos pesos do modelo.

O assistente não usa Supabase, não lê formulários/DOM de assinaturas, não recebe dados de signatários nem relatos individuais, não grava conversas e não realiza contatos externos. Perguntas sensíveis detectadas são bloqueadas antes de serem transmitidas ao servidor. O visitante é avisado para não inserir dados pessoais ou médicos. A configuração de um provedor remoto precisa considerar suas políticas de privacidade; somente a consulta pública é encaminhada ao modelo. Não é um serviço médico ou canal oficial; emergências são orientadas ao SAMU 192.

### Habilitar somente após aprovação

O endpoint `/api/campaign-chat` usa um provedor OpenAI-compatible no servidor. Por padrão fica desativado; sem provedor a interface exibe claramente **Consulta de fontes — sem IA**. Não há modelo, API key ou download pesado no navegador.

Variáveis do projeto Vercel (não usar prefixo `VITE_`, não gravar segredos no GitHub):
- `CAMPAIGN_AI_ENABLED=true` — opt-in explícito, somente quando o provedor e orçamento estiverem aprovados.
- `CAMPAIGN_AI_PROVIDER=compatible` — padrão; pode apontar para o Qwen local servido por llama.cpp em hospedagem própria autorizada.
- `CAMPAIGN_AI_BASE_URL=https://<provedor>/v1`
- `CAMPAIGN_AI_MODEL=<ID exato do modelo fornecido pelo serviço>`
- `CAMPAIGN_AI_API_KEY` — chave com escopo mínimo mantida apenas na Vercel; necessária em serviços remotos.
- `CAMPAIGN_AI_MAX_DAILY_REQUESTS=100` — limite conservador por instância (não é global). Também há limite por minuto, tamanho de pergunta, concorrência, saída do modelo de 64 tokens, timeout de 20 segundos e retorno automático à consulta leve em erro/limite.

Para AI Gateway da Vercel, somente com autorização e limite de gastos confirmado:
`CAMPAIGN_AI_PROVIDER=vercel`, `CAMPAIGN_AI_BASE_URL=https://ai-gateway.vercel.sh/v1` e modelo elegível conferido no catálogo.
Nesse modo, o código aceita a credencial `VERCEL_OIDC_TOKEN` do runtime ou `CAMPAIGN_AI_API_KEY`; nunca envia OIDC a um host diferente. Não assume que os créditos gratuitos estejam disponíveis. Consulte [AI Gateway](https://vercel.com/docs/ai-gateway) e [modelo e preços](https://vercel.com/docs/ai-gateway/pricing). Se o provedor cobrar, não habilitar sem autorização.

### Opção Groq (conta gratuita, sem download para o público)

Use exclusivamente no ambiente server-side da Vercel:
- `CAMPAIGN_AI_ENABLED=true`
- `CAMPAIGN_AI_PROVIDER=groq`
- `GROQ_API_KEY` — chave do projeto Groq; nunca no código, cliente ou chat.
- `GROQ_MODEL=openai/gpt-oss-20b` — exemplo de modelo aberto de produção, conferir disponibilidade na conta. Alternativa Qwen `qwen/qwen3.8-27b` está em Preview e não é recomendada para produção.
- `CAMPAIGN_AI_MAX_DAILY_REQUESTS=100` — teto por instância, não global. O modelo GPT-OSS tem orçamento de saída de 256 tokens incluindo raciocínio; Qwen e genéricos, 64.

O host Groq é fixo no código: a chave nunca é enviada para URL configurável. Não é necessário configurar BASE_URL, CAMPAIGN_AI_MODEL nem CAMPAIGN_AI_API_KEY para Groq. Confira a disponibilidade do plano gratuito, limites da organização, ausência de cobrança automática e o catálogo antes de ativar. Limite 429 retorna à consulta documental, sem repetição automática. Antes de abrir ao público, habilite Zero Data Retention na conta se disponível e informe que a pergunta é processada por serviço remoto. Veja [API](https://console.groq.com/docs/openai), [modelos](https://console.groq.com/docs/models), [limites](https://console.groq.com/docs/rate-limits) e [privacidade](https://console.groq.com/docs/your-data).

**Produção:** os limites da função em memória são por instância; configure também proteção/bloqueio e orçamento duro do provedor antes de abrir o serviço ao público. Não execute pagamentos nem upgrade automático. Um modelo Qwen 1.5B quantizado demanda recursos acima de muitos hosts gratuitos; o endpoint separa o site Vercel do servidor do modelo. O ambiente local de teste não é hospedagem contínua. O site não fica dependente de um modelo específico ou de um provedor obrigatório.

### Verificação local
```bash
npm install
npm run build
node --test tests/campaign.test.js
```
O teste da consulta local usa dados fictícios. O backend pode apontar para um llama-server local somente em teste, com URL `http://127.0.0.1:8081/v1` e `CAMPAIGN_AI_ALLOW_LOCAL_TEST=true`; não habilite esta exceção na produção. Confira o retorno de `/api/campaign-chat` e o funcionamento das duas páginas, sem registrar assinaturas reais durante testes.

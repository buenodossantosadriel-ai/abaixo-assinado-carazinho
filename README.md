# Carazinho pelo Seu Hospital

Abaixo-assinado cidadão por transparência, participação social e melhoria da gestão hospitalar em Carazinho/RS.

## Stack
- React + Vite
- Supabase Database + Edge Functions
- Vercel

## Privacidade
O formulário solicita nome completo e telefone com DDD. O telefone é enviado por HTTPS para uma Edge Function, que gera um HMAC-SHA-256 usando uma chave secreta do Supabase. Somente o código HMAC é armazenado para impedir duplicidades; o telefone original não é gravado. A consulta pública recebe somente nome e data de assinatura. A publicação do nome exige consentimento expresso.

A tabela mantém RLS habilitado, permite leitura pública apenas dos campos de nome/data e não permite inserções diretas por visitantes. As inserções são feitas pela Edge Function usando chave secreta mantida no ambiente do Supabase.

## Configuração Vercel
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Supabase
- Projeto: `szuepnzcldgignzrywla`
- Edge Function: `submit-signature`
- Migration: `supabase/migrations/20261204100000_create_petition_signatures.sql`

## Desenvolvimento
```bash
npm install
npm run dev
```

A meta de 500 assinaturas é inicial; o formulário permanece aberto depois de alcançada.

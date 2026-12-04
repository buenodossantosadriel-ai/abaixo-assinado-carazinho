# Carazinho pelo Seu Hospital

Abaixo-assinado cidadão por transparência, participação social e melhoria da gestão hospitalar em Carazinho/RS.

## Stack
- React + Vite
- Supabase Database
- Vercel

## Privacidade
O formulário solicita nome completo e telefone com DDD. O telefone é normalizado e transformado no navegador em SHA-256; somente o digest é enviado para o banco para prevenção básica de duplicidade. O número original não é armazenado. A consulta pública tem acesso somente a nome e data de assinatura. A publicação do nome exige consentimento expresso.

## Configuração
Defina no ambiente de build:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

O schema e a função RPC estão documentados na migration aplicada ao projeto Supabase `szuepnzcldgignzrywla`.

## Desenvolvimento
```bash
npm install
npm run dev
```

A meta de 500 assinaturas é inicial; o formulário permanece aberto depois de alcançada.

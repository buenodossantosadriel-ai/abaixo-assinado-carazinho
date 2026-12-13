-- Relatos de atendimento no HCC.
-- Tabela privada: o público pode apenas inserir um relato (insert),
-- sem ler, alterar ou apagar relatos de outras pessoas.
-- A leitura é feita somente pelo responsável, no painel do Supabase
-- ou em painel autenticado futuro.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.care_reports (
  id uuid primary key default gen_random_uuid(),
  rating text not null check (rating in ('muito_bom','bom','regular','ruim','muito_ruim')),
  sector text not null check (sector in ('emergencia','internacao','maternidade','cirurgia','exames','ambulatorio','uti','outro')),
  period text not null check (period in ('ultimos_30_dias','ultimos_6_meses','ultimo_ano','mais_de_1_ano')),
  wait_time text check (wait_time is null or wait_time in ('ate_1h','1_3h','3_6h','mais_6h','nao_se_aplica')),
  themes text[] not null default '{}' check (cardinality(themes) <= 8),
  report text not null check (char_length(trim(report)) between 20 and 4000),
  neighborhood text check (neighborhood is null or char_length(trim(neighborhood)) between 2 and 80),
  contact_name text check (contact_name is null or char_length(trim(contact_name)) between 3 and 120),
  contact_phone text check (contact_phone is null or contact_phone ~ '^[0-9]{10,11}$'),
  consent boolean not null check (consent = true),
  consent_version text not null check (consent_version = '2026-12-13-v1'),
  status text not null default 'novo' check (status in ('novo','lido','encaminhado','arquivado')),
  created_at timestamptz not null default now()
);

alter table public.care_reports enable row level security;

revoke all on public.care_reports from anon, authenticated;

grant insert (
  rating, sector, period, wait_time, themes, report,
  neighborhood, contact_name, contact_phone, consent, consent_version
) on public.care_reports to anon, authenticated;

create policy "Public can submit care reports"
  on public.care_reports
  for insert
  to anon, authenticated
  with check (consent = true and consent_version = '2026-12-13-v1');

-- Nenhuma política de select/update/delete para anon ou authenticated:
-- relatos não são legíveis publicamente.

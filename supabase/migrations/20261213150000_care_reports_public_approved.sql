-- Relatos públicos aprovados.
-- Somente relatos com status = 'aprovado' ficam visíveis ao público,
-- e apenas em colunas seguras: nunca nome ou telefone de contato.

alter table public.care_reports
  drop constraint if exists care_reports_status_check;

alter table public.care_reports
  add constraint care_reports_status_check
  check (status in ('novo','lido','aprovado','encaminhado','arquivado'));

create or replace view public.care_reports_public as
select
  id,
  rating,
  sector,
  period,
  wait_time,
  themes,
  report,
  neighborhood,
  created_at
from public.care_reports
where status = 'aprovado';

revoke all on public.care_reports_public from anon, authenticated;
grant select on public.care_reports_public to anon, authenticated;

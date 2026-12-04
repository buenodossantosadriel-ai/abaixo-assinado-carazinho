-- Initial schema for public petition signatures.
create extension if not exists pgcrypto with schema extensions;

create table public.petition_signatures (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 3 and 120),
  phone_digest text not null unique check (phone_digest ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now()
);

alter table public.petition_signatures enable row level security;
revoke all on public.petition_signatures from anon, authenticated;
grant select (id, full_name, created_at) on public.petition_signatures to anon, authenticated;
grant insert (full_name, phone_digest) on public.petition_signatures to anon, authenticated;

create policy "Public can read signer names" on public.petition_signatures
  for select to anon, authenticated using (true);
create policy "Public can submit signatures" on public.petition_signatures
  for insert to anon, authenticated with check (
    char_length(trim(full_name)) between 3 and 120
    and phone_digest ~ '^[a-f0-9]{64}$'
  );

create or replace function public.submit_petition_signature(p_full_name text, p_phone_digest text)
returns text language plpgsql security invoker set search_path = ''
as $$
begin
  if p_full_name is null or char_length(trim(p_full_name)) < 3 or char_length(trim(p_full_name)) > 120 then
    raise exception 'Nome inválido';
  end if;
  if p_phone_digest is null or p_phone_digest !~ '^[a-f0-9]{64}$' then
    raise exception 'Telefone inválido';
  end if;
  insert into public.petition_signatures(full_name, phone_digest)
  values (trim(p_full_name), lower(p_phone_digest));
  return 'created';
exception when unique_violation then
  return 'duplicate';
end;
$$;
revoke all on function public.submit_petition_signature(text, text) from public;
grant execute on function public.submit_petition_signature(text, text) to anon, authenticated;

-- ============================================================
-- GESTOR MUDA.LOG — Migração Fase 2
-- Execute no Supabase Studio após schema.sql e seed.sql
-- ============================================================

-- Tabela de convites pendentes
create table if not exists invites (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid references companies(id) on delete cascade not null,
  email       text not null,
  role        user_role not null default 'viewer',
  invited_by  uuid references auth.users(id),
  accepted_at timestamptz,
  created_at  timestamptz default now(),
  unique(company_id, email)
);

alter table invites enable row level security;

-- Apenas admins da empresa podem gerenciar convites
create policy "admins_manage_invites" on invites
  for all using (
    exists (
      select 1 from user_companies uc
      where uc.user_id = auth.uid()
        and uc.company_id = invites.company_id
        and uc.role_in_company = 'admin'
    )
  )
  with check (
    exists (
      select 1 from user_companies uc
      where uc.user_id = auth.uid()
        and uc.company_id = invites.company_id
        and uc.role_in_company = 'admin'
    )
  );

-- ============================================================
-- Atualizar trigger handle_new_user para processar convites
-- ============================================================
create or replace function handle_new_user()
returns trigger as $$
declare
  invite_row invites%rowtype;
begin
  -- Criar perfil do usuário
  insert into public.users (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'viewer'
  )
  on conflict (id) do nothing;

  -- Verificar se há convite pendente para este email
  select * into invite_row
  from public.invites
  where email = new.email
    and accepted_at is null
  limit 1;

  if found then
    insert into public.user_companies (user_id, company_id, role_in_company)
    values (new.id, invite_row.company_id, invite_row.role)
    on conflict do nothing;

    update public.invites
    set accepted_at = now()
    where id = invite_row.id;
  end if;

  return new;
end;
$$ language plpgsql security definer;

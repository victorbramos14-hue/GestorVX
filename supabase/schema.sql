-- ============================================================
-- GESTOR MUDA.LOG — Schema do Banco de Dados
-- Execute este arquivo no Supabase Studio > SQL Editor
-- ============================================================

-- Extensão para UUIDs
create extension if not exists "uuid-ossp";

-- ============================================================
-- TIPOS ENUMERADOS
-- ============================================================

create type company_status as enum ('active', 'dev', 'proposals');

create type user_role as enum ('admin', 'partner', 'viewer');

create type task_category as enum (
  'estrutura_ia',
  'dev_backend',
  'dev_frontend',
  'ux_ui',
  'marketing',
  'social_media',
  'marca'
);

create type task_phase as enum ('fase2', 'fase3');

create type task_status as enum ('todo', 'in_progress', 'done');

create type budget_category as enum ('pj', 'pf', 'subsistence');

create type member_type as enum ('pj', 'pf', 'internal');

-- ============================================================
-- TABELAS
-- ============================================================

-- Empresas
create table companies (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text not null unique,
  color       text not null default '#E87A1E',
  status      company_status not null default 'dev',
  description text,
  created_at  timestamptz not null default now()
);

-- Perfis de usuário (complementa auth.users do Supabase)
create table users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  name        text not null,
  role        user_role not null default 'viewer',
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- Relação many-to-many: usuários ↔ empresas
create table user_companies (
  user_id         uuid not null references users(id) on delete cascade,
  company_id      uuid not null references companies(id) on delete cascade,
  role_in_company user_role not null default 'viewer',
  primary key (user_id, company_id)
);

-- Tarefas do cronograma
create table tasks (
  id             uuid primary key default uuid_generate_v4(),
  company_id     uuid not null references companies(id) on delete cascade,
  number         numeric(4,1) not null,
  title          text not null,
  description    text,
  category       task_category not null,
  budget_item    text,
  phase          task_phase not null,
  planned_months integer[] not null default '{}',
  status         task_status not null default 'todo',
  progress       integer not null default 0 check (progress >= 0 and progress <= 100),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Trigger para atualizar updated_at automaticamente
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger tasks_updated_at
  before update on tasks
  for each row execute function update_updated_at();

-- Itens de orçamento FAPERJ
create table budget_items (
  id             uuid primary key default uuid_generate_v4(),
  company_id     uuid not null references companies(id) on delete cascade,
  category       budget_category not null,
  description    text not null,
  phase          task_phase not null,
  planned_amount numeric(10,2) not null default 0,
  paid_amount    numeric(10,2) not null default 0,
  supplier       text,
  created_at     timestamptz not null default now()
);

-- Despesas/pagamentos realizados
create table expenses (
  id             uuid primary key default uuid_generate_v4(),
  company_id     uuid not null references companies(id) on delete cascade,
  budget_item_id uuid not null references budget_items(id) on delete cascade,
  description    text not null,
  amount         numeric(10,2) not null,
  date           date not null,
  proof_url      text,
  created_at     timestamptz not null default now()
);

-- Membros da equipe e fornecedores
create table team_members (
  id         uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  name       text not null,
  role       text not null,
  type       member_type not null,
  email      text,
  phone      text
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Ativar RLS em todas as tabelas
alter table companies      enable row level security;
alter table users          enable row level security;
alter table user_companies enable row level security;
alter table tasks          enable row level security;
alter table budget_items   enable row level security;
alter table expenses       enable row level security;
alter table team_members   enable row level security;

-- Função auxiliar: retorna IDs de empresas do usuário autenticado
create or replace function get_user_company_ids()
returns setof uuid as $$
  select company_id from user_companies where user_id = auth.uid();
$$ language sql security definer;

-- Policies: companies
create policy "usuário vê suas empresas" on companies
  for select using (id in (select get_user_company_ids()));

-- Policies: users
create policy "usuário vê seu próprio perfil" on users
  for select using (id = auth.uid());

create policy "usuário atualiza seu próprio perfil" on users
  for update using (id = auth.uid());

create policy "usuário insere seu próprio perfil" on users
  for insert with check (id = auth.uid());

-- Policies: tasks
create policy "usuário vê tarefas da sua empresa" on tasks
  for select using (company_id in (select get_user_company_ids()));

create policy "usuário atualiza tarefas da sua empresa" on tasks
  for update using (company_id in (select get_user_company_ids()));

-- Policies: budget_items
create policy "usuário vê orçamentos da sua empresa" on budget_items
  for select using (company_id in (select get_user_company_ids()));

-- Policies: expenses
create policy "usuário vê despesas da sua empresa" on expenses
  for select using (company_id in (select get_user_company_ids()));

-- Policies: team_members
create policy "usuário vê equipe da sua empresa" on team_members
  for select using (company_id in (select get_user_company_ids()));

-- Policies: user_companies
create policy "usuário vê seus vínculos" on user_companies
  for select using (user_id = auth.uid());

-- ============================================================
-- TRIGGER: cria perfil de usuário automaticamente após signup
-- ============================================================
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into users (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'viewer'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

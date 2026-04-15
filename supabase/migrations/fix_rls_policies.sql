-- ============================================================
-- FIX: Políticas RLS faltantes para operações de escrita
-- Rodar no Supabase Studio → SQL Editor
-- ============================================================

-- EXPENSES: inserir e atualizar despesas
create policy "usuário insere despesas da sua empresa" on expenses
  for insert with check (company_id in (select get_user_company_ids()));

create policy "usuário atualiza despesas da sua empresa" on expenses
  for update using (company_id in (select get_user_company_ids()));

create policy "usuário deleta despesas da sua empresa" on expenses
  for delete using (company_id in (select get_user_company_ids()));

-- BUDGET_ITEMS: atualizar paid_amount ao registrar despesa
create policy "usuário atualiza orçamentos da sua empresa" on budget_items
  for update using (company_id in (select get_user_company_ids()));

-- TEAM_MEMBERS: CRUD completo para admins/parceiros
create policy "usuário insere membros da sua empresa" on team_members
  for insert with check (company_id in (select get_user_company_ids()));

create policy "usuário atualiza membros da sua empresa" on team_members
  for update using (company_id in (select get_user_company_ids()));

create policy "usuário deleta membros da sua empresa" on team_members
  for delete using (company_id in (select get_user_company_ids()));

-- COMPANIES: permitir leitura de start_date (já coberta pela policy existente)
-- Apenas garantir que update seja possível para admins (opcional)
create policy "usuário atualiza dados da sua empresa" on companies
  for update using (id in (select get_user_company_ids()));

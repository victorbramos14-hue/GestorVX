-- ============================================================
-- Histórico de alterações das tarefas
-- Rodar no Supabase Studio → SQL Editor
-- ============================================================

CREATE TABLE task_history (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id         uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  company_id      uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id         uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_name       text,
  status_before   text,
  status_after    text,
  progress_before integer,
  progress_after  integer,
  created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE task_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "usuário vê histórico da sua empresa" ON task_history
  FOR SELECT USING (company_id IN (SELECT get_user_company_ids()));

CREATE POLICY "usuário insere histórico da sua empresa" ON task_history
  FOR INSERT WITH CHECK (company_id IN (SELECT get_user_company_ids()));

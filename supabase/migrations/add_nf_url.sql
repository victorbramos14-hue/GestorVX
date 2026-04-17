-- Adiciona campos de nota fiscal e registro de usuário nas despesas
ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS nf_url text,
  ADD COLUMN IF NOT EXISTS registered_by text;

-- ============================================================
-- FIX: Criar funções RPC para cálculo de paid_amount
-- Rodar no Supabase Studio → SQL Editor
-- ============================================================

-- Incrementa paid_amount atomicamente (evita race condition)
CREATE OR REPLACE FUNCTION incrementar_pago(item_id uuid, valor numeric)
RETURNS void AS $$
  UPDATE budget_items
  SET paid_amount = paid_amount + valor
  WHERE id = item_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- Recalcula paid_amount a partir da soma real das despesas
-- Usar após editar ou excluir uma despesa
CREATE OR REPLACE FUNCTION recalcular_pago(item_id uuid)
RETURNS void AS $$
  UPDATE budget_items
  SET paid_amount = (
    SELECT COALESCE(SUM(amount), 0)
    FROM expenses
    WHERE budget_item_id = item_id
  )
  WHERE id = item_id;
$$ LANGUAGE sql SECURITY DEFINER;

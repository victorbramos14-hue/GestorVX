-- ============================================================
-- FASE 3 — Comprovantes, Data de Início e Ajustes
-- Rodar no Supabase Studio → SQL Editor
-- ============================================================

-- 1. Bucket de comprovantes de pagamento
-- (se já existir, o ON CONFLICT ignora)
INSERT INTO storage.buckets (id, name, public)
VALUES ('comprovantes', 'comprovantes', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas do bucket
DO $$
BEGIN
  -- Visualizar
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage'
    AND policyname = 'Comprovantes: leitura autenticados'
  ) THEN
    CREATE POLICY "Comprovantes: leitura autenticados"
      ON storage.objects FOR SELECT TO authenticated
      USING (bucket_id = 'comprovantes');
  END IF;

  -- Upload
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage'
    AND policyname = 'Comprovantes: upload autenticados'
  ) THEN
    CREATE POLICY "Comprovantes: upload autenticados"
      ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'comprovantes');
  END IF;

  -- Deletar
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage'
    AND policyname = 'Comprovantes: deletar autenticados'
  ) THEN
    CREATE POLICY "Comprovantes: deletar autenticados"
      ON storage.objects FOR DELETE TO authenticated
      USING (bucket_id = 'comprovantes');
  END IF;
END $$;

-- 2. Data de início do projeto (para cálculo de mês corrente)
ALTER TABLE companies ADD COLUMN IF NOT EXISTS start_date date;

-- Ajuste a data conforme o início real do projeto FAPERJ
-- Formato: YYYY-MM-DD
-- Mês 1 do projeto = mês da start_date
-- Mês 13 = 12 meses depois
UPDATE companies
SET start_date = '2025-04-01'
WHERE id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  AND start_date IS NULL;

-- Split subsistência em itens mensais (1 por mês)
-- Rodar no Supabase Studio → SQL Editor

DO $$
DECLARE
  v_company_id uuid;
BEGIN
  SELECT id INTO v_company_id FROM companies WHERE slug = 'muda-log' LIMIT 1;

  -- Remove os itens agrupados existentes
  DELETE FROM budget_items
  WHERE company_id = v_company_id
    AND category = 'subsistence';

  -- Fase 2: meses 1–5 (R$ 1.200 cada = R$ 6.000)
  INSERT INTO budget_items (company_id, category, description, phase, planned_amount, paid_amount, supplier)
  VALUES
    (v_company_id, 'subsistence', 'Subsistência — Mês 01', 'fase2', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 02', 'fase2', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 03', 'fase2', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 04', 'fase2', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 05', 'fase2', 1200.00, 0, 'Victor Benevides Ramos');

  -- Fase 3: meses 6–12 (R$ 1.200 cada = R$ 8.400)
  -- Ajuste o valor do último mês para R$ 600 se necessário
  INSERT INTO budget_items (company_id, category, description, phase, planned_amount, paid_amount, supplier)
  VALUES
    (v_company_id, 'subsistence', 'Subsistência — Mês 06', 'fase3', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 07', 'fase3', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 08', 'fase3', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 09', 'fase3', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 10', 'fase3', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 11', 'fase3', 1200.00, 0, 'Victor Benevides Ramos'),
    (v_company_id, 'subsistence', 'Subsistência — Mês 12', 'fase3', 1200.00, 0, 'Victor Benevides Ramos');

END $$;

-- ============================================================
-- GESTOR MUDA.LOG — Dados Iniciais (Seed)
-- Execute APÓS o schema.sql
-- ============================================================

-- ============================================================
-- 1. EMPRESA
-- ============================================================
insert into companies (id, name, slug, color, status, description)
values (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'Muda.log',
  'mudalog',
  '#E87A1E',
  'dev',
  'Aplicativo de IA e automação para o setor de mudanças e transporte leve. Projeto financiado pela FAPERJ.'
);

-- ============================================================
-- 2. MEMBROS DA EQUIPE
-- ============================================================
insert into team_members (company_id, name, role, type, email) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Victor Benevides Ramos',    'CEO / Gestor do Projeto',     'internal', 'victor@mudalog.com.br'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Andrius Lacava de Farias',  'Dev Backend / DevSecOps',     'pf',       'andrius@mudalog.com.br'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Bru Benevides',             'UX/UI + Branding',            'pj',       'bru@brubenevides.com.br'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Fornecedor Marketing',      'Gestão de Tráfego e Mídia',   'pj',       null);

-- ============================================================
-- 3. ITENS DE ORÇAMENTO FAPERJ
-- ============================================================

-- PJ — Fase 2 (R$ 16.000)
insert into budget_items (company_id, category, description, phase, planned_amount, supplier) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'UX/UI — Pesquisa e Estratégia',     'fase2', 1500.00,  'Bru Benevides'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'UX/UI — Wireframes',                'fase2', 2000.00,  'Bru Benevides'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'UX/UI — Designer Interface',        'fase2', 3500.00,  'Bru Benevides'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Social Mídia — Criativos F2',       'fase2', 2000.00,  'Fornecedor Marketing'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marketing — Planejamento',          'fase2', 1000.00,  'Fornecedor Marketing'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marketing — Gestão de Tráfego',     'fase2', 2000.00,  'Fornecedor Marketing'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marketing — Investimento Mídia F2', 'fase2', 3500.00,  'Fornecedor Marketing'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marketing — Análise de Desempenho', 'fase2', 1000.00,  'Fornecedor Marketing');

-- PJ — Fase 3 (R$ 28.289)
insert into budget_items (company_id, category, description, phase, planned_amount, supplier) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marca — Identidade Visual',         'fase3', 2999.00,  'Bru Benevides'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marca — Linha Editorial',           'fase3', 2790.00,  'Bru Benevides'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Social Mídia — Programação F3',     'fase3', 2000.00,  'Fornecedor Marketing'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marketing — Gestão Tráfego F3',     'fase3', 5000.00,  'Fornecedor Marketing'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marketing — Produção de Conteúdo',  'fase3', 3000.00,  'Fornecedor Marketing'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'Marketing — Investimento Mídia F3', 'fase3', 12000.00, 'Fornecedor Marketing'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pj', 'UX/UI — Entrega Final',             'fase3', 2500.00,  'Bru Benevides');

-- PF — Fase 2 (R$ 7.500)
insert into budget_items (company_id, category, description, phase, planned_amount, supplier) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M0: Setup & Hardening Firebase',    'fase2', 2000.00, 'Andrius Lacava de Farias'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M1: Cadastro API',                  'fase2', 1500.00, 'Andrius Lacava de Farias'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M2: Custo/Preço API',               'fase2', 2500.00, 'Andrius Lacava de Farias'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M4: DevSecOps',                     'fase2', 1500.00, 'Andrius Lacava de Farias');

-- PF — Fase 3 (R$ 12.800)
insert into budget_items (company_id, category, description, phase, planned_amount, supplier) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M5: CI/CD Seguro',                  'fase3', 2500.00, 'Andrius Lacava de Farias'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M6: Observabilidade',               'fase3', 2500.00, 'Andrius Lacava de Farias'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M7: Conformidade & IAM',            'fase3', 3000.00, 'Andrius Lacava de Farias'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M8: Testes de Segurança (Pentest)', 'fase3', 3000.00, 'Andrius Lacava de Farias'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'pf', 'M9: Treinamento & Documentação',    'fase3', 1800.00, 'Andrius Lacava de Farias');

-- Subsistência (R$ 14.400)
insert into budget_items (company_id, category, description, phase, planned_amount, supplier) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'subsistence', 'Victor Ramos — Subsistência Fase 2 (5x R$1.200)', 'fase2', 6000.00, 'Victor Benevides Ramos'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'subsistence', 'Victor Ramos — Subsistência Fase 3 (7x R$1.200)', 'fase3', 8400.00, 'Victor Benevides Ramos');

-- ============================================================
-- 4. TAREFAS DO CRONOGRAMA FAPERJ (40 tarefas)
-- ============================================================

-- === FASE 2 (meses 1-5) ===

insert into tasks (company_id, number, title, category, phase, planned_months) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 1.0,  'Estruturação de APIs com modelo N8N',                        'estrutura_ia',  'fase2', '{1,2}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 2.0,  'Processos e Jornada dos Agentes IA internos',                'estrutura_ia',  'fase2', '{1,2,3,4,5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 3.0,  'Setup Firebase + Regras de Segurança + Endpoint Cadastro',   'dev_backend',   'fase2', '{1}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 4.0,  'Endpoint Login/Autenticação + Início Registro de Custos',    'dev_backend',   'fase2', '{2}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 5.0,  'API Central — Endpoint Registro de Custos',                  'dev_backend',   'fase2', '{3}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 6.0,  'Segurança 1: Regras Firestore + Revisão IAM',                'dev_backend',   'fase2', '{4,5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 7.0,  'Segurança 2: MFA + Testes de Injeção',                       'dev_backend',   'fase2', '{5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 8.0,  'Refinamento lógica + Relatório Segurança + Handover',        'dev_backend',   'fase2', '{5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 9.0,  'Reuniões semanais de acompanhamento',                        'ux_ui',         'fase2', '{1,2,3,4,5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 10.0, 'Pesquisa de usuários e benchmarking',                        'ux_ui',         'fase2', '{1}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 11.0, 'Definição de personas e jornadas',                           'ux_ui',         'fase2', '{1}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 12.0, 'Arquitetura da informação',                                   'ux_ui',         'fase2', '{2}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 13.0, 'Wireframes de baixa e alta fidelidade',                      'ux_ui',         'fase2', '{2,3}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 14.0, 'Design de interface responsiva',                              'ux_ui',         'fase2', '{3,4}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 15.0, 'Interface dos módulos',                                       'dev_frontend',  'fase2', '{1,2,3,4,5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 16.0, '60 criativos editáveis Meta/Google Ads',                     'social_media',  'fase2', '{5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 17.0, 'Planejamento estratégico campanhas regionais',               'marketing',     'fase2', '{4}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 18.0, 'Criação e gestão de campanhas digitais',                     'marketing',     'fase2', '{4}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 19.0, 'Investimento em mídia paga',                                  'marketing',     'fase2', '{5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 20.0, 'Análise de desempenho e relatório',                          'marketing',     'fase2', '{5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 21.0, 'Modelagem de UX e UI',                                        'dev_frontend',  'fase2', '{1,2,3,4,5}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 22.0, 'Processo de registro de marca INPI',                         'marca',         'fase2', '{1}');

-- === FASE 3 (meses 6-13) ===

insert into tasks (company_id, number, title, category, phase, planned_months) values
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 23.0, 'Identidade Visual',                                           'marca',         'fase3', '{6}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 24.0, 'Linha Editorial',                                             'marca',         'fase3', '{6,7}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 25.0, 'Cloud Functions — processamento de dados',                   'dev_backend',   'fase3', '{8}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 26.0, 'API Relatórios — dados consolidados',                        'dev_backend',   'fase3', '{9}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 27.0, 'API Agendamento + notificações push',                        'dev_backend',   'fase3', '{10}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 28.0, 'API Agenda + Início Pentest',                                 'dev_backend',   'fase3', '{10,11}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 29.0, 'Pentest + Alertas Security Command Center',                  'dev_backend',   'fase3', '{12}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 30.0, 'Pipeline SAST + correções Pentest',                          'dev_backend',   'fase3', '{13}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 31.0, 'Gestão de tráfego alta performance',                         'marketing',     'fase3', '{8,9,10,11,12}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 32.0, 'Produção de conteúdo e edição de vídeos',                    'marketing',     'fase3', '{8,9,10,11,12}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 33.0, 'Investimento em mídia paga Fase 3',                          'marketing',     'fase3', '{8,9,10,11,12}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 34.0, 'Prototipagem navegável',                                      'ux_ui',         'fase3', '{12,13}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 35.0, 'Reuniões de alinhamento e apresentações',                    'ux_ui',         'fase3', '{12,13}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 36.0, 'Entrega arquivos finais editáveis',                          'ux_ui',         'fase3', '{12,13}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 37.0, 'Programação de posts e análise de métricas',                 'social_media',  'fase3', '{12,13}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 38.0, 'Link Canva editável — criativos',                            'social_media',  'fase3', '{12,13}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 39.0, 'Capas YouTube e LinkedIn',                                   'social_media',  'fase3', '{12,13}'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 40.0, 'Total 60 criativos Fase 3',                                  'social_media',  'fase3', '{12,13}');

-- ============================================================
-- FIM DO SEED
-- ============================================================
-- Para vincular um usuário à empresa Muda.log após criar sua conta:
--
-- insert into user_companies (user_id, company_id, role_in_company)
-- values ('<SEU_USER_ID>', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'admin');
-- ============================================================

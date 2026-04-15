# PROMPT FASE 1 — Cole no Claude Code (Modo Planejamento)

Leia o arquivo CLAUDE.md na raiz do projeto antes de começar. Ele contém toda a especificação do projeto, design system, estrutura do banco e convenções.

## O que fazer nesta Fase 1

Crie um painel web de gestão para o projeto Muda.log usando Next.js 14 (App Router) + Supabase + Tailwind CSS + shadcn/ui. O painel rastreia o cronograma de desenvolvimento, orçamento FAPERJ e equipe do projeto.

## Tarefas em ordem

### 1. Setup do projeto
- Inicialize um projeto Next.js 14 com TypeScript e App Router
- Configure Tailwind CSS e instale shadcn/ui
- Configure Supabase client (crie as variáveis de ambiente no .env.local)
- Crie o arquivo README.md com instruções de setup
- Inicialize o repositório Git

### 2. Banco de dados Supabase
- Crie um arquivo `supabase/schema.sql` com todas as tabelas descritas no CLAUDE.md: companies, users, user_companies, tasks, budget_items, expenses, team_members
- Crie um arquivo `supabase/seed.sql` que popula:
  - Empresa Muda.log (cor #E87A1E, status dev)
  - As 40 tarefas do cronograma (dados abaixo)
  - Os budget_items do orçamento FAPERJ
  - Os team_members (Victor, Andrius, Bru, Marketing)
- Configure Row Level Security básico

### 3. Autenticação
- Configure Supabase Auth com magic link (email)
- Crie página de login com o design system (fundo creme, card centralizado, logo laranja)
- Middleware para proteger rotas autenticadas
- Contexto do usuário logado

### 4. Layout principal
- Sidebar fixa à esquerda (230px) com:
  - Seletor de empresa no topo (por enquanto só Muda.log)
  - Menu: Dashboard, Cronograma, Financeiro, Equipe, Configurações
  - Perfil do usuário no rodapé (iniciais + nome)
- Toggle dark/light mode
- Área de conteúdo principal com padding generoso
- Responsivo (sidebar colapsável em mobile)
- Usar as cores do design system: laranja #E87A1E, grafite #3D3D3D, fundo #FAF7F2 (light) / #1C1A17 (dark)

### 5. Página Dashboard
- Saudação "Bem vindo, [nome]" 
- 4 cards de métricas no topo: Progresso Geral (%), Orçamento Executado (R$), Tarefas Concluídas (x/40), Fase Atual
- Card "Progresso por frente" com barras de progresso para cada categoria (Estrutura IA, Dev Backend, Dev Frontend, UX/UI, Marketing, Social Media, Marca)
- Card "Orçamento FAPERJ" com breakdown PJ / PF / Subsistência (planejado vs executado)
- Card "Últimas atualizações" com as tarefas mais recentemente alteradas
- Estilo: cards arredondados (14px), fundo do card branco, ícones com badge colorido, bastante respiro

### 6. Página Cronograma/Tarefas
- Tabela/lista das 40 tarefas agrupadas por categoria
- Cada tarefa mostra: número, título, fase, meses previstos, status (badge colorido), progresso
- Filtros: por categoria, por fase, por status
- Modal de edição ao clicar na tarefa (alterar status, progresso, datas)
- Vista alternativa: Kanban (todo / in_progress / done)

### 7. Deploy
- Configure o projeto para deploy na Vercel
- Crie o arquivo vercel.json se necessário

## Dados das 40 tarefas para o seed (cronograma FAPERJ)

```
Fase 2 (meses 1-5):
1.0 | ESTRUTURA_IA | Estruturação de APIs com modelo N8N | meses 1-2
2.0 | ESTRUTURA_IA | Processos e Jornada dos Agentes IA internos | meses 1-5
3.0 | DEV_BACKEND | Setup Firebase + Regras de Segurança + Endpoint Cadastro | mês 1 | M0: Setup & Hardening | R$2000 PF
4.0 | DEV_BACKEND | Endpoint Login/Autenticação + Início Registro de Custos | mês 2 | M1: Cadastro (API) | R$1500 PF
5.0 | DEV_BACKEND | API Central - Endpoint Registro de Custos | mês 3 | M2: Custo/Preço (API) | R$2500 PF
6.0 | DEV_BACKEND | Segurança 1: Regras Firestore + Revisão IAM | meses 4-5 | M4: DevSecOps | R$1500 PF
7.0 | DEV_BACKEND | Segurança 2: MFA + Testes de Injeção | mês 5 | M4: DevSecOps
8.0 | DEV_BACKEND | Refinamento lógica + Relatório Segurança + Handover | mês 5 | M0: Setup & Hardening
9.0 | UX_UI | Reuniões semanais de acompanhamento | meses 1-5 | UX UI ETAPA 01
10.0 | UX_UI | Pesquisa de usuários e benchmarking | mês 1 | Pesquisa e Estratégia | R$1500 PJ
11.0 | UX_UI | Definição de personas e jornadas | mês 1
12.0 | UX_UI | Arquitetura da informação | mês 2 | Wireframes | R$2000 PJ
13.0 | UX_UI | Wireframes de baixa e alta fidelidade | meses 2-3
14.0 | UX_UI | Design de interface responsiva | meses 3-4 | Designer Interface | R$3500 PJ
15.0 | DEV_FRONTEND | Interface dos módulos | meses 1-5 | Processo Interno
16.0 | SOCIAL_MEDIA | 60 criativos editáveis Meta/Google Ads | mês 5 | Social Midia | R$2000 PJ
17.0 | MARKETING | Planejamento estratégico campanhas regionais | mês 4 | Planejamento Estratégico | R$1000 PJ
18.0 | MARKETING | Criação e gestão campanhas digitais | mês 4 | Gestão de Tráfego | R$2000 PJ
19.0 | MARKETING | Investimento em mídia paga | mês 5 | Investimento Mídia Paga | R$3500 PJ
20.0 | MARKETING | Análise de desempenho e relatório | mês 5 | Análise de Desempenho | R$1000 PJ
21.0 | DEV_FRONTEND | Modelagem de UX e UI | meses 1-5 | Processo Interno
22.0 | MARCA | Processo de registro de marca INPI | mês 1 | Custeio Próprio

Fase 3 (meses 6-13):
23.0 | MARCA | Identidade Visual | mês 6 | Identidade Visual | R$2999 PJ
24.0 | MARCA | Linha Editorial | meses 6-7 | Linha Editorial | R$2790 PJ
25.0 | DEV_BACKEND | Cloud Functions processamento dados | mês 8 | M6: Observabilidade | R$2500 PF
26.0 | DEV_BACKEND | API Relatórios - dados consolidados | mês 9 | M7: Conformidade & IAM | R$3000 PF
27.0 | DEV_BACKEND | API Agendamento + notificações | mês 10 | M5: CI/CD Seguro | R$2500 PF
28.0 | DEV_BACKEND | API Agenda + Início Pentest | meses 10-11 | M8: Testes Segurança | R$3000 PF
29.0 | DEV_BACKEND | Pentest + Alertas Security Command Center | mês 12 | M9: Treinamento & Doc | R$1800 PF
30.0 | DEV_BACKEND | Pipeline SAST + correções Pentest | mês 13 | M9: Treinamento & Doc
31.0 | MARKETING | Gestão tráfego alta performance | meses 8-12 | Gestão Tráfego F3 | R$5000 PJ
32.0 | MARKETING | Produção conteúdo e edição vídeos | meses 8-12 | Produção Conteúdo | R$3000 PJ
33.0 | MARKETING | Investimento mídia paga F3 | meses 8-12 | Investimento Mídia F3 | R$12000 PJ
34.0 | UX_UI | Prototipagem navegável | meses 12-13 | UX UI ETAPA 02 | R$2500 PJ
35.0 | UX_UI | Reuniões de alinhamento e apresentações | meses 12-13
36.0 | UX_UI | Entrega arquivos finais editáveis | meses 12-13
37.0 | SOCIAL_MEDIA | Programação posts e análise | meses 12-13 | Social Midia F3 | R$2000 PJ
38.0 | SOCIAL_MEDIA | Link Canva editável criativos | meses 12-13
39.0 | SOCIAL_MEDIA | Capas Youtube e LinkedIn | meses 12-13
40.0 | SOCIAL_MEDIA | Total 60 criativos F3 | meses 12-13
```

## Budget items para o seed (orçamento FAPERJ)

```
PJ (R$ 46.789):
- UX/UI Pesquisa e Estratégia: R$1.500 (Fase 2)
- UX/UI Wireframes: R$2.000 (Fase 2)
- UX/UI Designer Interface: R$3.500 (Fase 2)
- Social Midia Criativos: R$2.000 (Fase 2)
- Marketing Planejamento: R$1.000 (Fase 2)
- Marketing Gestão Tráfego: R$2.000 (Fase 2)
- Marketing Mídia Paga: R$3.500 (Fase 2)
- Marketing Análise: R$1.000 (Fase 2)
- Identidade Visual: R$2.999 (Fase 3)
- Linha Editorial: R$2.790 (Fase 3)
- Social Midia F3: R$2.000 (Fase 3)
- Gestão Tráfego F3: R$5.000 (Fase 3)
- Produção Conteúdo: R$3.000 (Fase 3)
- Investimento Mídia F3: R$12.000 (Fase 3)
- UX/UI Entrega Final: R$2.500 (Fase 3)

PF (R$ 20.300):
- M0: Setup & Hardening: R$2.000 (Fase 2)
- M1: Cadastro API: R$1.500 (Fase 2)
- M2: Custo/Preço API: R$2.500 (Fase 2)
- M4: DevSecOps: R$1.500 (Fase 2)
- M5: CI/CD Seguro: R$2.500 (Fase 3)
- M6: Observabilidade: R$2.500 (Fase 3)
- M7: Conformidade IAM: R$3.000 (Fase 3)
- M8: Testes Segurança: R$3.000 (Fase 3)
- M9: Treinamento & Doc: R$1.800 (Fase 3)

Subsistência (R$ 14.400):
- Victor Ramos Fase 2: R$6.000 (5x R$1.200)
- Victor Ramos Fase 3: R$8.400 (7x R$1.200)
```

## Regras importantes
- NÃO use localStorage — use Supabase para tudo
- Aplique o design system descrito no CLAUDE.md fielmente
- Comece sempre pelo schema SQL, depois auth, depois layout, depois páginas
- Faça commits a cada etapa concluída
- Mantenha o código limpo e tipado
- Tudo em português (labels, textos, commits)

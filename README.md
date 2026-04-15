# GESTOR MUDA.LOG

Painel de gestão para o projeto **SÓCIO IA – MUDA.LOG**, um aplicativo de IA e automação para o setor de mudanças e transporte leve. Rastreia cronograma FAPERJ, orçamento e equipe.

## Stack

- **Next.js 16** (App Router)
- **Supabase** (PostgreSQL + Auth + RLS)
- **Tailwind CSS v4** + **shadcn/ui**
- **Vercel** (deploy)

---

## Setup local

### 1. Clone e instale dependências

```bash
git clone <url-do-repositorio>
cd gestor-vx
npm install
```

### 2. Configure o Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um projeto
2. No Supabase Studio > **SQL Editor**, execute em ordem:
   - `supabase/schema.sql`
   - `supabase/seed.sql`
3. Após fazer login pela primeira vez, vincule seu usuário à empresa Muda.log:
   ```sql
   insert into user_companies (user_id, company_id, role_in_company)
   values ('<SEU_USER_ID>', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'admin');
   ```

### 3. Configure as variáveis de ambiente

Copie o arquivo de exemplo e preencha com suas chaves do Supabase:

```bash
cp .env.local.example .env.local
```

Edite `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_aqui
```

As chaves ficam em **Supabase Studio > Settings > API**.

### 4. Rode o servidor de desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

---

## Deploy na Vercel

1. Importe o repositório no [vercel.com](https://vercel.com)
2. Adicione as variáveis de ambiente:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Em **Supabase > Authentication > URL Configuration**, adicione:
   - Site URL: `https://seu-projeto.vercel.app`
   - Redirect URL: `https://seu-projeto.vercel.app/auth/callback`

---

## Fases de Desenvolvimento

| Fase | Status | Escopo |
|------|--------|--------|
| Fase 1 | ✅ Atual | Setup + Auth + Dashboard + Cronograma |
| Fase 2 | 🔜 | Financeiro + Equipe + Upload comprovantes |
| Fase 3 | 🔜 | Multi-empresa (Vexis, Dev Software) |
| Fase 4 | 🔜 | Clientes + Propostas + Relatórios |

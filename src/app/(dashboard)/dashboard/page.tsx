import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { MetricCards } from '@/components/dashboard/MetricCards'
import { ProgressByCategory } from '@/components/dashboard/ProgressByCategory'
import { BudgetOverview } from '@/components/dashboard/BudgetOverview'
import { RecentUpdates } from '@/components/dashboard/RecentUpdates'
import { DeadlineAlerts } from '@/components/dashboard/DeadlineAlerts'
import { ProgressoMensal } from '@/components/dashboard/ProgressoMensal'
import { FaseFilter } from '@/components/financeiro/FaseFilter'
import { Skeleton } from '@/components/ui/skeleton'
import type { Task, BudgetItem, Expense, TaskPhase } from '@/types'

interface PageProps {
  searchParams: Promise<{ fase?: string }>
}

export default async function PaginaDashboard({ searchParams }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const companyId = await getUserCompanyId(supabase, user.id)
  const params = await searchParams
  const filtroFase = (params.fase ?? 'todas') as TaskPhase | 'todas'

  const [
    { data: tarefas },
    { data: orcamento },
    { data: despesas },
    { data: perfil },
    { data: empresa },
  ] = await Promise.all([
    supabase.from('tasks').select('*').eq('company_id', companyId).order('number'),
    supabase.from('budget_items').select('*').eq('company_id', companyId),
    supabase.from('expenses').select('*').eq('company_id', companyId),
    supabase.from('users').select('name').eq('id', user.id).single(),
    supabase.from('companies').select('start_date').eq('id', companyId).single(),
  ])

  const nome = perfil?.name ?? user.email?.split('@')[0] ?? 'usuário'
  const primeiroNome = nome.split(' ')[0]
  const startDate = empresa?.start_date ?? null

  const todasTarefas = (tarefas ?? []) as Task[]
  const todoOrcamento = (orcamento ?? []) as BudgetItem[]
  const todasDespesas = (despesas ?? []) as Expense[]

  // Aplicar filtro de fase
  const listaTarefas = filtroFase === 'todas'
    ? todasTarefas
    : todasTarefas.filter(t => t.phase === filtroFase)

  const listaOrcamento = filtroFase === 'todas'
    ? todoOrcamento
    : todoOrcamento.filter(b => b.phase === filtroFase)

  const idsOrcamento = new Set(listaOrcamento.map(b => b.id))
  const listaDespesas = filtroFase === 'todas'
    ? todasDespesas
    : todasDespesas.filter(d => idsOrcamento.has(d.budget_item_id))

  const faseLegenda = filtroFase === 'fase2'
    ? 'Fase 2 (meses 1–5)'
    : filtroFase === 'fase3'
    ? 'Fase 3 (meses 6–13)'
    : null

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Bem-vindo, {primeiroNome} 👋
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {faseLegenda
              ? `Visualizando: ${faseLegenda} · Muda.log`
              : 'Resumo geral do projeto Muda.log'}
          </p>
        </div>
        <Suspense fallback={<Skeleton className="h-9 w-40" />}>
          <FaseFilter />
        </Suspense>
      </div>

      {/* Alertas compactos (colapsáveis) */}
      <DeadlineAlerts tarefas={listaTarefas} startDate={startDate} />

      {/* Cards de métricas */}
      <MetricCards
        tarefas={listaTarefas}
        orcamento={listaOrcamento}
        despesas={listaDespesas}
      />

      {/* Gráfico de progresso mensal */}
      <ProgressoMensal tarefas={listaTarefas} startDate={startDate} />

      {/* Progresso por frente + orçamento */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ProgressByCategory tarefas={listaTarefas} />
        <BudgetOverview orcamento={listaOrcamento} />
      </div>

      {/* Últimas atualizações */}
      <RecentUpdates tarefas={listaTarefas} />
    </div>
  )
}

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { MetricCards } from '@/components/dashboard/MetricCards'
import { ProgressByCategory } from '@/components/dashboard/ProgressByCategory'
import { BudgetOverview } from '@/components/dashboard/BudgetOverview'
import { RecentUpdates } from '@/components/dashboard/RecentUpdates'
import { DeadlineAlerts } from '@/components/dashboard/DeadlineAlerts'
import { ProgressoMensal } from '@/components/dashboard/ProgressoMensal'
import type { Task, BudgetItem, Expense } from '@/types'

export default async function PaginaDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const companyId = await getUserCompanyId(supabase, user.id)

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
  const listaTarefas = (tarefas ?? []) as Task[]
  const listaOrcamento = (orcamento ?? []) as BudgetItem[]
  const listaDespesas = (despesas ?? []) as Expense[]

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Bem-vindo, {primeiroNome} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Aqui está o resumo do projeto Muda.log hoje.
        </p>
      </div>

      {/* Alertas compactos (colapsáveis) */}
      <DeadlineAlerts tarefas={listaTarefas} startDate={startDate} />

      {/* Cards de métricas */}
      <MetricCards
        tarefas={listaTarefas}
        orcamento={listaOrcamento}
        despesas={listaDespesas}
      />

      {/* Gráfico de progresso mensal — destaque */}
      <ProgressoMensal tarefas={listaTarefas} startDate={startDate} />

      {/* Segunda linha: progresso por frente + orçamento donut */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ProgressByCategory tarefas={listaTarefas} />
        <BudgetOverview orcamento={listaOrcamento} />
      </div>

      {/* Últimas atualizações */}
      <RecentUpdates tarefas={listaTarefas} />
    </div>
  )
}

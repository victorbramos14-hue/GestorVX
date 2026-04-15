import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { TaskFilters } from '@/components/cronograma/TaskFilters'
import { TaskTable } from '@/components/cronograma/TaskTable'
import { BotaoImprimir } from '@/components/ui/BotaoImprimir'
import { Skeleton } from '@/components/ui/skeleton'
import type { Task } from '@/types'

interface PageProps {
  searchParams: Promise<{ categoria?: string; fase?: string; status?: string }>
}

export default async function PaginaCronograma({ searchParams }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const companyId = await getUserCompanyId(supabase, user.id)

  const { data: tarefas } = await supabase
    .from('tasks')
    .select('*')
    .eq('company_id', companyId)
    .order('number')

  const params = await searchParams
  const filtroCategoria = params.categoria ?? 'todas'
  const filtroFase = params.fase ?? 'todas'
  const filtroStatus = params.status ?? 'todos'

  const total = tarefas?.length ?? 0
  const concluidas = tarefas?.filter(t => t.status === 'done').length ?? 0
  const emAndamento = tarefas?.filter(t => t.status === 'in_progress').length ?? 0

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Cronograma</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {concluidas} concluídas · {emAndamento} em andamento · {total - concluidas - emAndamento} a fazer
          </p>
        </div>
        <BotaoImprimir />
      </div>

      {/* Filtros */}
      <Suspense fallback={<Skeleton className="h-9 w-80" />}>
        <TaskFilters />
      </Suspense>

      {/* Tabela de tarefas */}
      <TaskTable
        tarefas={(tarefas ?? []) as Task[]}
        filtroCategoria={filtroCategoria}
        filtroFase={filtroFase}
        filtroStatus={filtroStatus}
      />
    </div>
  )
}

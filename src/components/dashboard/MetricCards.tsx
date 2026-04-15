import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, DollarSign, CheckSquare, Layers } from 'lucide-react'
import type { Task, BudgetItem, Expense } from '@/types'

interface MetricCardsProps {
  tarefas: Task[]
  orcamento: BudgetItem[]
  despesas: Expense[]
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function MetricCards({ tarefas, orcamento, despesas }: MetricCardsProps) {
  // Progresso geral: média de progresso de todas as tarefas
  const progressoGeral =
    tarefas.length > 0
      ? Math.round(tarefas.reduce((acc, t) => acc + t.progress, 0) / tarefas.length)
      : 0

  // Orçamento executado: soma das despesas
  const executado = despesas.reduce((acc, d) => acc + Number(d.amount), 0)
  const totalPlanejado = orcamento.reduce((acc, b) => acc + Number(b.planned_amount), 0)

  // Tarefas concluídas
  const concluidas = tarefas.filter(t => t.status === 'done').length

  // Fase atual: se mais de 50% das tarefas da fase 2 estão done, está na fase 3
  const tarefasFase2 = tarefas.filter(t => t.phase === 'fase2')
  const concluidasFase2 = tarefasFase2.filter(t => t.status === 'done').length
  const faseAtual =
    tarefasFase2.length > 0 && concluidasFase2 / tarefasFase2.length >= 0.5
      ? 'Fase 3'
      : 'Fase 2'

  const cards = [
    {
      titulo: 'Progresso Geral',
      valor: `${progressoGeral}%`,
      sub: `${concluidas} de ${tarefas.length} tarefas concluídas`,
      icon: TrendingUp,
      cor: '#E87A1E',
    },
    {
      titulo: 'Orçamento Executado',
      valor: formatarMoeda(executado),
      sub: `de ${formatarMoeda(totalPlanejado)} planejados`,
      icon: DollarSign,
      cor: '#3B82F6',
    },
    {
      titulo: 'Tarefas Concluídas',
      valor: `${concluidas}/${tarefas.length}`,
      sub: `${tarefas.filter(t => t.status === 'in_progress').length} em andamento`,
      icon: CheckSquare,
      cor: '#2EAD6B',
    },
    {
      titulo: 'Fase Atual',
      valor: faseAtual,
      sub: faseAtual === 'Fase 2' ? 'Meses 1–5' : 'Meses 6–13',
      icon: Layers,
      cor: '#8B5CF6',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(card => {
        const Icon = card.icon
        return (
          <Card key={card.titulo} className="rounded-[14px] border border-border shadow-none">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{card.titulo}</p>
                  <p className="text-2xl font-semibold text-foreground">{card.valor}</p>
                  <p className="text-xs text-muted-foreground">{card.sub}</p>
                </div>
                <div
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${card.cor}20` }}
                >
                  <Icon className="h-5 w-5" style={{ color: card.cor }} />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

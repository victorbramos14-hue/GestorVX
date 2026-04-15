import { AlertTriangle, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CATEGORY_LABELS, STATUS_LABELS, type Task } from '@/types'

interface Props {
  tarefas: Task[]
  startDate: string | null
}

function calcularMesAtual(startDate: string): number {
  const inicio = new Date(startDate)
  const hoje = new Date()
  const diffMs = hoje.getTime() - inicio.getTime()
  const diffDias = diffMs / (1000 * 60 * 60 * 24)
  return Math.max(1, Math.ceil(diffDias / 30))
}

export function DeadlineAlerts({ tarefas, startDate }: Props) {
  if (!startDate) return null

  const mesAtual = calcularMesAtual(startDate)

  const atrasadas = tarefas.filter(t => {
    if (t.status === 'done' || !t.planned_months?.length) return false
    return Math.max(...t.planned_months) < mesAtual
  })

  const urgentes = tarefas.filter(t => {
    if (t.status === 'done' || !t.planned_months?.length) return false
    const maxMes = Math.max(...t.planned_months)
    return maxMes === mesAtual || maxMes === mesAtual + 1
  })

  if (atrasadas.length === 0 && urgentes.length === 0) return null

  return (
    <Card className="rounded-[14px] border border-border shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium text-foreground flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-primary" />
          Alertas de Prazo
          <span className="text-xs font-normal text-muted-foreground ml-1">
            mês {mesAtual} do projeto
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {atrasadas.length > 0 && (
          <div>
            <p className="text-xs font-medium text-destructive mb-2 uppercase tracking-wide">
              Atrasadas ({atrasadas.length})
            </p>
            <ul className="space-y-2">
              {atrasadas.slice(0, 5).map(t => (
                <li key={t.id} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0 mt-1.5" />
                  <div className="flex-1 min-w-0">
                    <span className="text-foreground">
                      #{t.number} {t.title}
                    </span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {CATEGORY_LABELS[t.category]} · {STATUS_LABELS[t.status]} · até mês {Math.max(...t.planned_months)}
                    </span>
                  </div>
                </li>
              ))}
              {atrasadas.length > 5 && (
                <li className="text-xs text-muted-foreground pl-4">
                  + {atrasadas.length - 5} outras tarefas atrasadas
                </li>
              )}
            </ul>
          </div>
        )}

        {urgentes.length > 0 && (
          <div>
            <p className="text-xs font-medium text-primary mb-2 uppercase tracking-wide flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Vencem em breve ({urgentes.length})
            </p>
            <ul className="space-y-2">
              {urgentes.slice(0, 5).map(t => (
                <li key={t.id} className="flex items-start gap-2.5 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                  <div className="flex-1 min-w-0">
                    <span className="text-foreground">
                      #{t.number} {t.title}
                    </span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {CATEGORY_LABELS[t.category]} · até mês {Math.max(...t.planned_months)}
                    </span>
                  </div>
                </li>
              ))}
              {urgentes.length > 5 && (
                <li className="text-xs text-muted-foreground pl-4">
                  + {urgentes.length - 5} outras
                </li>
              )}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

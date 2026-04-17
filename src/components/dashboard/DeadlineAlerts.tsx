import { AlertTriangle, Clock } from 'lucide-react'
import { CATEGORY_LABELS, STATUS_LABELS, type Task, type TaskStatus } from '@/types'

interface Props {
  tarefas: Task[]
  startDate: string | null
}

function calcularMesAtual(startDate: string): number {
  const inicio = new Date(startDate)
  const hoje = new Date()
  const diffMeses =
    (hoje.getFullYear() - inicio.getFullYear()) * 12 +
    (hoje.getMonth() - inicio.getMonth())
  return Math.max(1, diffMeses + 1)
}

export function DeadlineAlerts({ tarefas, startDate }: Props) {
  if (!startDate) return null

  const mesAtual = calcularMesAtual(startDate)

  const atrasadas = tarefas.filter(t =>
    t.status !== 'done' && t.planned_months?.length > 0 &&
    Math.max(...t.planned_months) < mesAtual
  )
  const urgentes = tarefas.filter(t => {
    if (t.status === 'done' || !t.planned_months?.length) return false
    const max = Math.max(...t.planned_months)
    return max === mesAtual || max === mesAtual + 1
  })

  if (atrasadas.length === 0 && urgentes.length === 0) return null

  return (
    <details className="rounded-[14px] border border-border overflow-hidden group">
      {/* Banner compacto — summary abre/fecha com CSS nativo */}
      <summary className="flex items-center justify-between px-4 py-3 bg-card hover:bg-accent/30 transition-colors cursor-pointer list-none">
        <div className="flex items-center gap-4 flex-wrap">
          {atrasadas.length > 0 && (
            <span className="flex items-center gap-1.5 text-sm text-destructive font-medium">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              {atrasadas.length} atrasada{atrasadas.length > 1 ? 's' : ''}
            </span>
          )}
          {urgentes.length > 0 && (
            <span className="flex items-center gap-1.5 text-sm text-primary font-medium">
              <Clock className="h-4 w-4 flex-shrink-0" />
              {urgentes.length} vencem em breve
            </span>
          )}
          <span className="text-xs text-muted-foreground">mês {mesAtual} do projeto · clique para detalhes</span>
        </div>
      </summary>

      {/* Conteúdo expansível */}
      <div className="border-t border-border divide-y divide-border/60">
        {atrasadas.length > 0 && (
          <div className="px-4 py-3">
            <p className="text-xs font-medium text-destructive uppercase tracking-wide mb-2">
              Atrasadas ({atrasadas.length})
            </p>
            <ul className="space-y-1.5">
              {atrasadas.slice(0, 8).map(t => (
                <li key={t.id} className="flex items-center gap-2 text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0" />
                  <span className="text-foreground font-medium">#{t.number}</span>
                  <span className="text-foreground truncate flex-1">{t.title}</span>
                  <span className="text-muted-foreground flex-shrink-0 hidden sm:block">
                    {CATEGORY_LABELS[t.category]}
                  </span>
                  <span className="text-muted-foreground flex-shrink-0">
                    {STATUS_LABELS[t.status as TaskStatus]} · M{Math.max(...t.planned_months)}
                  </span>
                </li>
              ))}
              {atrasadas.length > 8 && (
                <li className="text-xs text-muted-foreground pl-3.5">
                  + {atrasadas.length - 8} outras
                </li>
              )}
            </ul>
          </div>
        )}
        {urgentes.length > 0 && (
          <div className="px-4 py-3">
            <p className="text-xs font-medium text-primary uppercase tracking-wide mb-2 flex items-center gap-1">
              <Clock className="h-3 w-3" /> Vencem em breve ({urgentes.length})
            </p>
            <ul className="space-y-1.5">
              {urgentes.slice(0, 5).map(t => (
                <li key={t.id} className="flex items-center gap-2 text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                  <span className="text-foreground font-medium">#{t.number}</span>
                  <span className="text-foreground truncate flex-1">{t.title}</span>
                  <span className="text-muted-foreground flex-shrink-0">
                    M{Math.max(...t.planned_months)}
                  </span>
                </li>
              ))}
              {urgentes.length > 5 && (
                <li className="text-xs text-muted-foreground pl-3.5">+ {urgentes.length - 5} outras</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </details>
  )
}

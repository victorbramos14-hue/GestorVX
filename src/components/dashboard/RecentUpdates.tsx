import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CATEGORY_LABELS, CATEGORY_COLORS, STATUS_LABELS, getStatusBadgeClass, type Task } from '@/types'

interface RecentUpdatesProps {
  tarefas: Task[]
}

function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short'
  })
}

export function RecentUpdates({ tarefas }: RecentUpdatesProps) {
  const recentes = [...tarefas]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 5)

  return (
    <Card className="rounded-[14px] border border-border shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-medium text-foreground">
          Últimas Atualizações
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recentes.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Nenhuma tarefa atualizada ainda.
          </p>
        ) : (
          <ul className="space-y-3">
            {recentes.map(tarefa => (
              <li key={tarefa.id} className="flex items-start gap-3">
                <span
                  className="mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[tarefa.category] }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">
                    <span className="text-muted-foreground mr-1">{tarefa.number}</span>
                    {tarefa.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] text-muted-foreground">
                      {CATEGORY_LABELS[tarefa.category]}
                    </span>
                    <span className="text-[11px] text-muted-foreground">·</span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatarData(tarefa.updated_at)}
                    </span>
                  </div>
                </div>
                <span
                  className={`flex-shrink-0 ${getStatusBadgeClass(tarefa.status)}`}
                >
                  {STATUS_LABELS[tarefa.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CATEGORY_LABELS, CATEGORY_COLORS, type Task, type TaskCategory } from '@/types'

interface ProgressByCategoryProps {
  tarefas: Task[]
}

export function ProgressByCategory({ tarefas }: ProgressByCategoryProps) {
  const categorias = Object.keys(CATEGORY_LABELS) as TaskCategory[]

  const dados = categorias.map(categoria => {
    const tarefasCategoria = tarefas.filter(t => t.category === categoria)
    const progressoMedio =
      tarefasCategoria.length > 0
        ? Math.round(tarefasCategoria.reduce((acc, t) => acc + t.progress, 0) / tarefasCategoria.length)
        : 0
    return {
      categoria,
      label: CATEGORY_LABELS[categoria],
      cor: CATEGORY_COLORS[categoria],
      progresso: progressoMedio,
      total: tarefasCategoria.length,
    }
  })

  return (
    <Card className="rounded-[14px] border border-border shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-medium text-foreground">
          Progresso por Frente
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {dados.map(item => (
          <div key={item.categoria} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.cor }}
                />
                <span className="text-sm text-foreground">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{item.total} tarefas</span>
                <span className="text-sm font-medium text-foreground w-10 text-right">
                  {item.progresso}%
                </span>
              </div>
            </div>
            {/* Barra de progresso customizada */}
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${item.progresso}%`,
                  backgroundColor: item.cor,
                }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

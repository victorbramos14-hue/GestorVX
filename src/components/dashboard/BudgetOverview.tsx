import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BUDGET_CATEGORY_LABELS, type BudgetItem, type BudgetCategory } from '@/types'

interface BudgetOverviewProps {
  orcamento: BudgetItem[]
}

const BUDGET_COLORS: Record<BudgetCategory, string> = {
  pj:          '#3B82F6',
  pf:          '#8B5CF6',
  subsistence: '#F59E0B',
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function BudgetOverview({ orcamento }: BudgetOverviewProps) {
  const categorias: BudgetCategory[] = ['pj', 'pf', 'subsistence']

  const dados = categorias.map(cat => {
    const itens = orcamento.filter(b => b.category === cat)
    const planejado = itens.reduce((acc, b) => acc + Number(b.planned_amount), 0)
    const executado = itens.reduce((acc, b) => acc + Number(b.paid_amount), 0)
    const percentual = planejado > 0 ? Math.round((executado / planejado) * 100) : 0
    return { cat, label: BUDGET_CATEGORY_LABELS[cat], planejado, executado, percentual }
  })

  const totalPlanejado = dados.reduce((acc, d) => acc + d.planejado, 0)
  const totalExecutado = dados.reduce((acc, d) => acc + d.executado, 0)
  const totalPercentual = totalPlanejado > 0 ? Math.round((totalExecutado / totalPlanejado) * 100) : 0

  return (
    <Card className="rounded-[14px] border border-border shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-medium text-foreground">
          Orçamento FAPERJ
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {dados.map(item => (
          <div key={item.cat} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: BUDGET_COLORS[item.cat] }}
                />
                <span className="text-sm text-foreground">{item.label}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium text-foreground">
                  {formatarMoeda(item.executado)}
                </span>
                <span className="text-xs text-muted-foreground ml-1">
                  / {formatarMoeda(item.planejado)}
                </span>
              </div>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${item.percentual}%`,
                  backgroundColor: BUDGET_COLORS[item.cat],
                }}
              />
            </div>
          </div>
        ))}

        {/* Total */}
        <div className="pt-3 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Total</span>
            <div className="text-right">
              <span className="text-sm font-medium text-foreground">
                {formatarMoeda(totalExecutado)}
              </span>
              <span className="text-xs text-muted-foreground ml-1">
                / {formatarMoeda(totalPlanejado)} ({totalPercentual}%)
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

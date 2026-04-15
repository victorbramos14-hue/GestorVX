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

// Donut SVG puro — sem dependências de browser
function DonutChart({
  segments,
  totalPercentual,
}: {
  segments: { color: string; percentual: number; planejado: number }[]
  totalPercentual: number
}) {
  const r = 48
  const cx = 56
  const cy = 56
  const circumference = 2 * Math.PI * r
  const gap = 2 // gap entre segmentos em graus

  let cumulativeAngle = -90 // começa no topo

  const arcs = segments
    .filter(s => s.planejado > 0)
    .map(s => {
      const totalPlanejado = segments.reduce((a, b) => a + b.planejado, 0)
      const fraction = s.planejado / totalPlanejado
      const angle = fraction * 360 - gap
      const start = cumulativeAngle + gap / 2
      cumulativeAngle += fraction * 360

      const startRad = (start * Math.PI) / 180
      const endRad = ((start + angle) * Math.PI) / 180

      const x1 = cx + r * Math.cos(startRad)
      const y1 = cy + r * Math.sin(startRad)
      const x2 = cx + r * Math.cos(endRad)
      const y2 = cy + r * Math.sin(endRad)
      const largeArc = angle > 180 ? 1 : 0

      return { ...s, d: `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`, angle }
    })

  return (
    <svg width="112" height="112" viewBox="0 0 112 112" className="flex-shrink-0">
      {/* Círculo base (fundo) */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--muted)" strokeWidth="12" />
      {/* Arcos coloridos */}
      {arcs.map((arc, i) => (
        <path
          key={i}
          d={arc.d}
          fill="none"
          stroke={arc.color}
          strokeWidth="12"
          strokeLinecap="round"
        />
      ))}
      {/* Texto central */}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="16" fontWeight="700" fill="currentColor">
        {totalPercentual}%
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">
        executado
      </text>
    </svg>
  )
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
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-foreground">
          Orçamento FAPERJ
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-5">
          {/* Donut SVG */}
          <DonutChart
            segments={dados.map(d => ({
              color: BUDGET_COLORS[d.cat],
              percentual: d.percentual,
              planejado: d.planejado,
            }))}
            totalPercentual={totalPercentual}
          />

          {/* Legenda + barras */}
          <div className="flex-1 space-y-3 min-w-0">
            {dados.map(item => (
              <div key={item.cat}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: BUDGET_COLORS[item.cat] }}
                    />
                    <span className="text-xs text-foreground">{item.label}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{item.percentual}%</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.percentual}%`, backgroundColor: BUDGET_COLORS[item.cat] }}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {formatarMoeda(item.executado)} / {formatarMoeda(item.planejado)}
                </p>
              </div>
            ))}
            <div className="pt-2 border-t border-border flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">Total</span>
              <span className="text-xs text-muted-foreground">
                {formatarMoeda(totalExecutado)} / {formatarMoeda(totalPlanejado)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

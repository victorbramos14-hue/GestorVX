import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { BudgetItemsTable } from '@/components/financeiro/BudgetItemsTable'
import { Card, CardContent } from '@/components/ui/card'
import {
  BUDGET_CATEGORY_LABELS,
  BUDGET_CATEGORY_COLORS,
  formatarReais,
  type BudgetItem,
  type BudgetCategory,
} from '@/types'

export default async function PaginaFinanceiro() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const companyId = await getUserCompanyId(supabase, user.id)

  const [{ data: orcamento }, { data: despesas }] = await Promise.all([
    supabase
      .from('budget_items')
      .select('*')
      .eq('company_id', companyId)
      .order('phase')
      .order('description'),
    supabase
      .from('expenses')
      .select('amount')
      .eq('company_id', companyId),
  ])

  const itens = (orcamento ?? []) as BudgetItem[]

  const totalPlanejado = itens.reduce((s, i) => s + Number(i.planned_amount), 0)
  const totalPago = itens.reduce((s, i) => s + Number(i.paid_amount), 0)
  const totalDespesas = (despesas ?? []).reduce((s, d) => s + Number(d.amount), 0)

  const categorias: BudgetCategory[] = ['pj', 'pf', 'subsistence']

  const resumoPorCategoria = categorias.map(cat => {
    const grupo = itens.filter(i => i.category === cat)
    const planejado = grupo.reduce((s, i) => s + Number(i.planned_amount), 0)
    const pago = grupo.reduce((s, i) => s + Number(i.paid_amount), 0)
    const pct = planejado > 0 ? Math.min(100, Math.round((pago / planejado) * 100)) : 0
    return { cat, planejado, pago, pct, itens: grupo }
  })

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Financeiro</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Orçamento FAPERJ · {formatarReais(totalDespesas)} executados de {formatarReais(totalPlanejado)}
        </p>
      </div>

      {/* Cards de resumo por categoria */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {resumoPorCategoria.map(({ cat, planejado, pago, pct }) => (
          <Card key={cat} className="rounded-[14px] border border-border shadow-none">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: BUDGET_CATEGORY_COLORS[cat] }}
                />
                <p className="text-sm font-medium text-foreground">
                  {BUDGET_CATEGORY_LABELS[cat]}
                </p>
              </div>
              <p className="text-xl font-semibold text-foreground">{formatarReais(pago)}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                de {formatarReais(planejado)} planejados
              </p>
              <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: BUDGET_CATEGORY_COLORS[cat],
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1 text-right">{pct}%</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabela por categoria */}
      <div className="space-y-6">
        {resumoPorCategoria
          .filter(({ itens: grupo }) => grupo.length > 0)
          .map(({ cat, planejado, pago, itens: grupo }) => (
            <div key={cat}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: BUDGET_CATEGORY_COLORS[cat] }}
                  />
                  <h3 className="text-sm font-medium text-foreground">
                    {BUDGET_CATEGORY_LABELS[cat]}
                  </h3>
                  <span className="text-xs text-muted-foreground">({grupo.length} itens)</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatarReais(pago)} / {formatarReais(planejado)}
                </span>
              </div>
              <BudgetItemsTable
                itens={grupo}
                categoria={cat}
                cor={BUDGET_CATEGORY_COLORS[cat]}
              />
            </div>
          ))}
      </div>

      {/* Resumo total */}
      <div className="rounded-[14px] border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">Total FAPERJ</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Orçamento aprovado para o projeto Muda.log
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-semibold text-foreground">{formatarReais(totalPago)}</p>
          <p className="text-xs text-muted-foreground">de {formatarReais(totalPlanejado)}</p>
        </div>
      </div>
    </div>
  )
}

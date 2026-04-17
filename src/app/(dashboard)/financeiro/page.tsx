import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { BudgetItemsTable } from '@/components/financeiro/BudgetItemsTable'
import { FaseFilter } from '@/components/financeiro/FaseFilter'
import { PaymentTimeline } from '@/components/financeiro/PaymentTimeline'
import { BotaoImprimir } from '@/components/ui/BotaoImprimir'
import { BotaoExportarCSV } from '@/components/financeiro/BotaoExportarCSV'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  BUDGET_CATEGORY_LABELS,
  BUDGET_CATEGORY_COLORS,
  formatarReais,
  type BudgetItem,
  type BudgetCategory,
  type Expense,
} from '@/types'

interface PageProps {
  searchParams: Promise<{ fase?: string }>
}

export default async function PaginaFinanceiro({ searchParams }: PageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const companyId = await getUserCompanyId(supabase, user.id)
  const params = await searchParams
  const filtroFase = params.fase ?? 'todas'

  const [{ data: orcamento }, { data: despesasRaw }] = await Promise.all([
    supabase
      .from('budget_items')
      .select('*')
      .eq('company_id', companyId)
      .order('phase')
      .order('description'),
    supabase
      .from('expenses')
      .select('id, amount, date, description, budget_item_id, proof_url, nf_url, registered_by, created_at')
      .eq('company_id', companyId)
      .order('date', { ascending: false }),
  ])

  const todosItens = (orcamento ?? []) as BudgetItem[]
  const todasDespesas = (despesasRaw ?? []) as unknown as Expense[]

  // Aplicar filtro de fase
  const itens = filtroFase === 'todas'
    ? todosItens
    : todosItens.filter(i => i.phase === filtroFase)

  // Filtrar despesas pelos itens da fase selecionada
  const idsItens = new Set(itens.map(i => i.id))
  const despesas = filtroFase === 'todas'
    ? todasDespesas
    : todasDespesas.filter(d => idsItens.has(d.budget_item_id))

  const totalPlanejado = itens.reduce((s, i) => s + Number(i.planned_amount), 0)
  const totalPago = itens.reduce((s, i) => s + Number(i.paid_amount), 0)

  const categorias: BudgetCategory[] = ['pj', 'pf', 'subsistence']

  const resumo = categorias.map(cat => {
    const grupo = itens.filter(i => i.category === cat)
    const planejado = grupo.reduce((s, i) => s + Number(i.planned_amount), 0)
    const pago = grupo.reduce((s, i) => s + Number(i.paid_amount), 0)
    const pct = planejado > 0 ? Math.min(100, Math.round((pago / planejado) * 100)) : 0
    return { cat, planejado, pago, pct, itens: grupo }
  })

  // Montar lista de pagamentos para o gráfico (join com budget_items para nome)
  const itemMap = new Map(todosItens.map(i => [i.id, i.description]))
  const pagamentos = todasDespesas
    .filter(d => filtroFase === 'todas' || idsItens.has(d.budget_item_id))
    .map(d => ({
      id: d.id,
      date: d.date,
      amount: Number(d.amount),
      description: d.description,
      budget_description: itemMap.get(d.budget_item_id) ?? '',
      budget_item_id: d.budget_item_id,
      proof_url: d.proof_url,
      nf_url: d.nf_url,
      registered_by: d.registered_by,
    }))

  return (
    <div className="space-y-6">
      {/* Cabeçalho + filtro */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Financeiro</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {formatarReais(totalPago)} executados de {formatarReais(totalPlanejado)} planejados
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Suspense fallback={<Skeleton className="h-9 w-40" />}>
            <FaseFilter />
          </Suspense>
          <BotaoExportarCSV pagamentos={pagamentos} filtroFase={filtroFase} />
          <BotaoImprimir />
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {resumo.map(({ cat, planejado, pago, pct }) => (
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
                  style={{ width: `${pct}%`, backgroundColor: BUDGET_CATEGORY_COLORS[cat] }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1 text-right">{pct}%</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabelas por categoria */}
      <div className="space-y-6">
        {resumo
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
                despesas={todasDespesas.filter(d => grupo.some(i => i.id === d.budget_item_id))}
              />
            </div>
          ))}
      </div>

      {/* Linha do tempo de pagamentos */}
      <Card className="rounded-[14px] border border-border shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium text-foreground">
            Linha do Tempo de Pagamentos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentTimeline pagamentos={pagamentos} />
        </CardContent>
      </Card>

      {/* Total */}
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

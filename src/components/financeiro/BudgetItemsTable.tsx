'use client'

import { useState } from 'react'
import { Plus, Paperclip, Receipt, ChevronDown, ChevronUp, CheckCircle2, Settings } from 'lucide-react'
import { ExpenseModal } from './ExpenseModal'
import { EditExpenseModal } from './EditExpenseModal'
import type { PagamentoItem } from './PaymentTimeline'
import { formatarReais, PHASE_LABELS, type BudgetItem, type BudgetCategory } from '@/types'

interface DespesaItem {
  id: string
  budget_item_id: string
  description: string
  amount: number
  date: string
  proof_url: string | null
  nf_url: string | null
  registered_by: string | null
  created_at: string
}

interface BudgetItemsTableProps {
  itens: BudgetItem[]
  categoria: BudgetCategory
  cor: string
  despesas: DespesaItem[]
}

export function BudgetItemsTable({ itens, categoria: _categoria, cor, despesas }: BudgetItemsTableProps) {
  const [itemSelecionado, setItemSelecionado] = useState<BudgetItem | null>(null)
  const [editando, setEditando] = useState<PagamentoItem | null>(null)

  // Itens com pagamentos começam expandidos
  const [expandidos, setExpandidos] = useState<Set<string>>(() => {
    const set = new Set<string>()
    itens.forEach(item => {
      if (despesas.some(d => d.budget_item_id === item.id)) set.add(item.id)
    })
    return set
  })

  function toggleExpandir(itemId: string) {
    setExpandidos(prev => {
      const next = new Set(prev)
      if (next.has(itemId)) next.delete(itemId)
      else next.add(itemId)
      return next
    })
  }

  function abrirEdicao(item: BudgetItem, p: DespesaItem) {
    setEditando({
      id: p.id,
      budget_item_id: p.budget_item_id,
      description: p.description,
      amount: Number(p.amount),
      date: p.date,
      budget_description: item.description,
      proof_url: p.proof_url,
      nf_url: p.nf_url,
      registered_by: p.registered_by,
    })
  }

  const itensPorFase = {
    fase2: itens.filter(i => i.phase === 'fase2'),
    fase3: itens.filter(i => i.phase === 'fase3'),
  }

  function renderFase(fase: 'fase2' | 'fase3', faseitens: BudgetItem[]) {
    if (faseitens.length === 0) return null
    return (
      <div key={fase}>
        <p className="text-xs font-medium text-muted-foreground px-4 py-2 bg-muted/30">
          {PHASE_LABELS[fase]}
        </p>
        {faseitens.map((item, idx) => {
          const pct = item.planned_amount > 0
            ? Math.min(100, Math.round((item.paid_amount / item.planned_amount) * 100))
            : 0
          const isLast = idx === faseitens.length - 1
          const pagamentos = despesas.filter(d => d.budget_item_id === item.id)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          const expandido = expandidos.has(item.id)
          const finalizado = pct >= 100
          const temPagamentos = pagamentos.length > 0

          return (
            <div key={item.id} className={!isLast || temPagamentos ? 'border-b border-border' : ''}>
              {/* Linha do item */}
              <div className="flex items-center gap-4 px-4 py-3 hover:bg-accent/30 transition-colors group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{item.description}</p>
                  {item.supplier && (
                    <p className="text-xs text-muted-foreground mt-0.5">{item.supplier}</p>
                  )}
                </div>

                {/* Progresso */}
                <div className="hidden sm:flex items-center gap-2 w-32">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: finalizado ? '#10B981' : cor }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">{pct}%</span>
                </div>

                {/* Valores */}
                <div className="text-right hidden md:block w-28">
                  <p className="text-xs text-muted-foreground">
                    {formatarReais(item.paid_amount)} / {formatarReais(item.planned_amount)}
                  </p>
                </div>

                {/* Toggle de pagamentos */}
                {temPagamentos && (
                  <button
                    onClick={() => toggleExpandir(item.id)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                  >
                    {expandido ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    {pagamentos.length}
                  </button>
                )}

                {/* Botão de ação */}
                {finalizado ? (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Finalizado
                    </span>
                    {/* Engrenagem aparece no hover do item — abre sub-lista para editar pagamentos */}
                    <button
                      onClick={() => {
                        if (!expandido) toggleExpandir(item.id)
                      }}
                      title="Editar pagamentos"
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground"
                    >
                      <Settings className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setItemSelecionado(item)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium flex-shrink-0"
                    title={temPagamentos ? 'Adicionar parcela' : 'Registrar pagamento'}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {temPagamentos ? 'Parcela' : 'Pagar'}
                  </button>
                )}
              </div>

              {/* Sub-lista de pagamentos */}
              {expandido && temPagamentos && (
                <div className="bg-muted/20 border-t border-border">
                  {pagamentos.map((p, i) => (
                    <div
                      key={p.id}
                      className={`flex items-start gap-3 px-6 py-2.5 text-xs group/row cursor-default ${
                        i < pagamentos.length - 1 ? 'border-b border-border/60' : ''
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground truncate">{p.description}</p>
                        <p className="text-muted-foreground mt-0.5">
                          {new Date(p.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                            day: '2-digit', month: 'short', year: 'numeric',
                          })}
                          {p.registered_by && (
                            <span className="ml-2 text-muted-foreground/70">por {p.registered_by}</span>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        {p.proof_url && (
                          <a href={p.proof_url} target="_blank" rel="noopener noreferrer" title="Ver comprovante"
                            className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors">
                            <Paperclip className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Comprovante</span>
                          </a>
                        )}
                        {p.nf_url && (
                          <a href={p.nf_url} target="_blank" rel="noopener noreferrer" title="Ver nota fiscal"
                            className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors">
                            <Receipt className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">NF</span>
                          </a>
                        )}
                        <span className="font-medium text-foreground">
                          {formatarReais(Number(p.amount))}
                        </span>
                        {/* Engrenagem de edição — aparece no hover da linha de pagamento */}
                        <button
                          onClick={() => abrirEdicao(item, p)}
                          title="Editar pagamento"
                          className="opacity-0 group-hover/row:opacity-100 transition-opacity p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground"
                        >
                          <Settings className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <>
      <div className="rounded-[10px] border border-border overflow-hidden">
        {renderFase('fase2', itensPorFase.fase2)}
        {renderFase('fase3', itensPorFase.fase3)}
      </div>

      <ExpenseModal
        item={itemSelecionado}
        aberto={itemSelecionado !== null}
        onFechar={() => setItemSelecionado(null)}
      />

      <EditExpenseModal
        pagamento={editando}
        onFechar={() => setEditando(null)}
      />
    </>
  )
}

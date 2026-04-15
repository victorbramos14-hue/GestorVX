'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { ExpenseModal } from './ExpenseModal'
import { formatarReais, PHASE_LABELS, type BudgetItem, type BudgetCategory } from '@/types'

interface BudgetItemsTableProps {
  itens: BudgetItem[]
  categoria: BudgetCategory
  cor: string
}

export function BudgetItemsTable({ itens, categoria: _categoria, cor }: BudgetItemsTableProps) {
  const [itemSelecionado, setItemSelecionado] = useState<BudgetItem | null>(null)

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
          return (
            <div
              key={item.id}
              className={`flex items-center gap-4 px-4 py-3 hover:bg-accent/30 transition-colors group ${
                !isLast ? 'border-b border-border' : ''
              }`}
            >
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
                    style={{ width: `${pct}%`, backgroundColor: cor }}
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

              {/* Botão */}
              <button
                onClick={() => setItemSelecionado(item)}
                className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium flex-shrink-0"
                title="Registrar pagamento"
              >
                <Plus className="h-3.5 w-3.5" />
                Pagar
              </button>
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
    </>
  )
}

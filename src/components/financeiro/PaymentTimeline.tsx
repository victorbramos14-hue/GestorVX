'use client'

import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { Paperclip, Pencil, Trash2 } from 'lucide-react'
import { formatarReais } from '@/types'
import { excluirDespesa } from '@/app/(dashboard)/financeiro/actions'
import { EditExpenseModal } from './EditExpenseModal'

export interface PagamentoItem {
  id: string
  date: string
  amount: number
  description: string
  budget_description: string
  budget_item_id: string
  proof_url: string | null
  nf_url: string | null
  registered_by: string | null
}

interface PaymentTimelineProps {
  pagamentos: PagamentoItem[]
}

interface TooltipPayload {
  value: number
  payload: { label: string }
}

function agruparPorMes(pagamentos: PagamentoItem[]) {
  const mapa: Record<string, number> = {}
  for (const p of pagamentos) {
    const [ano, mes] = p.date.split('-')
    const chave = `${mes}/${ano?.slice(2)}`
    mapa[chave] = (mapa[chave] ?? 0) + Number(p.amount)
  }
  return Object.entries(mapa)
    .sort(([a], [b]) => {
      const [ma, aa] = a.split('/')
      const [mb, ab] = b.split('/')
      return Number(aa) * 12 + Number(ma) - (Number(ab) * 12 + Number(mb))
    })
    .map(([label, total]) => ({ label, total }))
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-[10px] px-3 py-2 shadow-sm text-sm">
      <p className="text-muted-foreground text-xs mb-0.5">{payload[0].payload.label}</p>
      <p className="font-medium text-foreground">{formatarReais(payload[0].value)}</p>
    </div>
  )
}

export function PaymentTimeline({ pagamentos }: PaymentTimelineProps) {
  const [editando, setEditando] = useState<PagamentoItem | null>(null)
  const [excluindo, setExcluindo] = useState<string | null>(null)

  async function handleExcluir(p: PagamentoItem) {
    setExcluindo(p.id)
    await excluirDespesa(p.id, p.budget_item_id)
    setExcluindo(null)
  }

  if (pagamentos.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">
        Nenhum pagamento registrado ainda.
      </div>
    )
  }

  const dados = agruparPorMes(pagamentos)

  return (
    <>
      <div className="space-y-4">
        {/* Gráfico de barras por mês */}
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dados} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`}
                width={48}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--accent)' }} />
              <Bar dataKey="total" fill="#E87A1E" radius={[4, 4, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Lista de pagamentos */}
        <div className="space-y-0 max-h-64 overflow-y-auto">
          {[...pagamentos]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between py-2.5 border-b border-border last:border-0 group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{p.description}</p>
                  <p className="text-xs text-muted-foreground truncate">{p.budget_description}</p>
                </div>

                <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                  {/* Comprovante */}
                  {p.proof_url && (
                    <a
                      href={p.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Ver comprovante"
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Paperclip className="h-3.5 w-3.5" />
                    </a>
                  )}

                  {/* Valor e data */}
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{formatarReais(Number(p.amount))}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(p.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>

                  {/* Ações (visíveis no hover) */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setEditando(p)}
                      title="Editar"
                      className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleExcluir(p)}
                      disabled={excluindo === p.id}
                      title="Excluir"
                      className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      <EditExpenseModal
        pagamento={editando}
        onFechar={() => setEditando(null)}
      />
    </>
  )
}

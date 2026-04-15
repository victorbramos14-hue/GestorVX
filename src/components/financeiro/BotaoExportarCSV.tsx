'use client'

import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PagamentoItem } from './PaymentTimeline'

interface Props {
  pagamentos: PagamentoItem[]
  filtroFase: string
}

export function BotaoExportarCSV({ pagamentos, filtroFase }: Props) {
  function handleExportar() {
    const cabecalho = ['Data', 'Item de Orçamento', 'Descrição', 'Valor (R$)', 'Comprovante']

    const linhas = [...pagamentos]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(p => [
        new Date(p.date).toLocaleDateString('pt-BR'),
        `"${p.budget_description.replace(/"/g, '""')}"`,
        `"${p.description.replace(/"/g, '""')}"`,
        String(p.amount).replace('.', ','),
        p.proof_url ?? '',
      ])

    const csv = [cabecalho, ...linhas].map(l => l.join(';')).join('\n')
    const bom = '\uFEFF' // UTF-8 BOM para Excel
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const sufixo = filtroFase === 'todas' ? 'todas-fases' : filtroFase
    const a = document.createElement('a')
    a.href = url
    a.download = `despesas-mudalog-${sufixo}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleExportar}
      disabled={pagamentos.length === 0}
      className="gap-1.5 text-muted-foreground hover:text-foreground print:hidden"
    >
      <Download className="h-4 w-4" />
      Exportar CSV
    </Button>
  )
}

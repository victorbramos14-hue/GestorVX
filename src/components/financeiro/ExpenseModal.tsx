'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { registrarDespesa } from '@/app/(dashboard)/financeiro/actions'
import { formatarReais } from '@/types'

interface ExpenseModalProps {
  item: { id: string; description: string; planned_amount: number; paid_amount: number } | null
  aberto: boolean
  onFechar: () => void
}

export function ExpenseModal({ item, aberto, onFechar }: ExpenseModalProps) {
  const [valor, setValor] = useState('')
  const [descricao, setDescricao] = useState('')
  const [data, setData] = useState(() => new Date().toISOString().split('T')[0])
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  function handleAbrir(open: boolean) {
    if (!open) {
      setValor('')
      setDescricao('')
      setErro('')
      onFechar()
    }
  }

  async function handleSalvar() {
    if (!item) return
    const amount = parseFloat(valor.replace(',', '.'))
    if (isNaN(amount) || amount <= 0) {
      setErro('Informe um valor válido')
      return
    }
    if (!descricao.trim()) {
      setErro('Informe uma descrição')
      return
    }

    setSalvando(true)
    setErro('')
    const resultado = await registrarDespesa({
      budget_item_id: item.id,
      description: descricao.trim(),
      amount,
      date: data,
    })
    setSalvando(false)

    if (resultado.erro) {
      setErro(resultado.erro)
    } else {
      handleAbrir(false)
    }
  }

  if (!item) return null

  const saldo = item.planned_amount - item.paid_amount

  return (
    <Dialog open={aberto} onOpenChange={handleAbrir}>
      <DialogContent className="max-w-md rounded-[14px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">Registrar Pagamento</DialogTitle>
          <p className="text-sm text-muted-foreground">{item.description}</p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Planejado</p>
              <p className="font-medium text-foreground">{formatarReais(item.planned_amount)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Saldo disponível</p>
              <p className={`font-medium ${saldo < 0 ? 'text-destructive' : 'text-foreground'}`}>
                {formatarReais(saldo)}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Descrição</label>
            <Input
              placeholder="Ex: NF-001 — pagamento referência março"
              value={descricao}
              onChange={e => setDescricao(e.target.value)}
              className="h-10"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Valor (R$)</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0,00"
                value={valor}
                onChange={e => setValor(e.target.value)}
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Data</label>
              <Input
                type="date"
                value={data}
                onChange={e => setData(e.target.value)}
                className="h-10"
              />
            </div>
          </div>

          {erro && <p className="text-sm text-destructive">{erro}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onFechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button
            onClick={handleSalvar}
            disabled={salvando}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {salvando ? 'Salvando...' : 'Registrar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

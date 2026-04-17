'use client'

import { useState, useRef } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { Paperclip, X } from 'lucide-react'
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
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [arquivoNF, setArquivoNF] = useState<File | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const inputArquivoRef = useRef<HTMLInputElement>(null)
  const inputNFRef = useRef<HTMLInputElement>(null)

  function handleAbrir(open: boolean) {
    if (!open) {
      setValor('')
      setDescricao('')
      setArquivo(null)
      setArquivoNF(null)
      setErro('')
      onFechar()
    }
  }

  function handleArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    if (f && f.size > 10 * 1024 * 1024) { setErro('Arquivo muito grande (máx. 10 MB)'); return }
    setArquivo(f)
    setErro('')
  }

  function handleArquivoNF(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    if (f && f.size > 10 * 1024 * 1024) { setErro('Arquivo muito grande (máx. 10 MB)'); return }
    setArquivoNF(f)
    setErro('')
  }

  async function handleSalvar() {
    if (!item) return
    const amount = parseFloat(valor.replace(',', '.'))
    if (isNaN(amount) || amount <= 0) { setErro('Informe um valor válido'); return }
    if (!descricao.trim()) { setErro('Informe uma descrição'); return }

    setSalvando(true)
    setErro('')

    let proof_url: string | null = null
    let nf_url: string | null = null

    if (arquivo || arquivoNF) {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
      )

      if (arquivo) {
        const ext = arquivo.name.split('.').pop() ?? 'bin'
        const path = `${item.id}/${Date.now()}-comprovante.${ext}`
        const { data: upload, error: uploadErr } = await supabase.storage
          .from('comprovantes')
          .upload(path, arquivo, { upsert: true })
        if (uploadErr) { setSalvando(false); setErro('Erro ao enviar comprovante.'); return }
        const { data: { publicUrl } } = supabase.storage.from('comprovantes').getPublicUrl(upload.path)
        proof_url = publicUrl
      }

      if (arquivoNF) {
        const ext = arquivoNF.name.split('.').pop() ?? 'bin'
        const path = `${item.id}/${Date.now()}-nf.${ext}`
        const { data: upload, error: uploadErr } = await supabase.storage
          .from('comprovantes')
          .upload(path, arquivoNF, { upsert: true })
        if (uploadErr) { setSalvando(false); setErro('Erro ao enviar nota fiscal.'); return }
        const { data: { publicUrl } } = supabase.storage.from('comprovantes').getPublicUrl(upload.path)
        nf_url = publicUrl
      }
    }

    const resultado = await registrarDespesa({
      budget_item_id: item.id,
      description: descricao.trim(),
      amount,
      date: data,
      proof_url,
      nf_url,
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

          {/* Upload de comprovante */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Comprovante de pagamento</label>
            <input ref={inputArquivoRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleArquivo} className="hidden" />
            {arquivo ? (
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-border bg-muted/50 text-sm">
                <Paperclip className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="flex-1 truncate text-foreground">{arquivo.name}</span>
                <button type="button" onClick={() => { setArquivo(null); if (inputArquivoRef.current) inputArquivoRef.current.value = '' }} className="text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => inputArquivoRef.current?.click()} className="flex items-center gap-2 h-10 w-full px-3 rounded-md border border-dashed border-border bg-transparent text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                <Paperclip className="h-4 w-4" />
                Anexar PDF, JPG ou PNG (máx. 10 MB)
              </button>
            )}
          </div>

          {/* Upload de nota fiscal */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Nota Fiscal</label>
            <input ref={inputNFRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.xml" onChange={handleArquivoNF} className="hidden" />
            {arquivoNF ? (
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-border bg-muted/50 text-sm">
                <Paperclip className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="flex-1 truncate text-foreground">{arquivoNF.name}</span>
                <button type="button" onClick={() => { setArquivoNF(null); if (inputNFRef.current) inputNFRef.current.value = '' }} className="text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => inputNFRef.current?.click()} className="flex items-center gap-2 h-10 w-full px-3 rounded-md border border-dashed border-border bg-transparent text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                <Paperclip className="h-4 w-4" />
                Anexar NF (PDF, JPG, XML — máx. 10 MB)
              </button>
            )}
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
            {salvando ? ((arquivo || arquivoNF) ? 'Enviando...' : 'Salvando...') : 'Registrar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

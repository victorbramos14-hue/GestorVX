'use client'

import { useState, useRef } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { Paperclip, Receipt, X } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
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
      setDescricao('')
      setData(new Date().toISOString().split('T')[0])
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
        const { data: upload, error: err } = await supabase.storage
          .from('comprovantes').upload(`${item.id}/${Date.now()}-comprovante.${ext}`, arquivo, { upsert: true })
        if (err) { setSalvando(false); setErro('Erro ao enviar comprovante.'); return }
        proof_url = supabase.storage.from('comprovantes').getPublicUrl(upload.path).data.publicUrl
      }
      if (arquivoNF) {
        const ext = arquivoNF.name.split('.').pop() ?? 'bin'
        const { data: upload, error: err } = await supabase.storage
          .from('comprovantes').upload(`${item.id}/${Date.now()}-nf.${ext}`, arquivoNF, { upsert: true })
        if (err) { setSalvando(false); setErro('Erro ao enviar nota fiscal.'); return }
        nf_url = supabase.storage.from('comprovantes').getPublicUrl(upload.path).data.publicUrl
      }
    }

    // Usa o valor planejado completo — não precisa o usuário digitar
    const amount = item.planned_amount

    const resultado = await registrarDespesa({
      budget_item_id: item.id,
      description: descricao.trim(),
      amount,
      date: data,
      proof_url,
      nf_url,
    })
    setSalvando(false)

    if (resultado.erro) { setErro(resultado.erro) } else { handleAbrir(false) }
  }

  if (!item) return null

  return (
    <Dialog open={aberto} onOpenChange={handleAbrir}>
      <DialogContent className="max-w-md rounded-[14px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">Registrar Pagamento</DialogTitle>
          <p className="text-sm text-muted-foreground">{item.description}</p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Valor informativo (read-only) */}
          <div className="flex items-center justify-between rounded-lg bg-muted/40 px-4 py-2.5">
            <span className="text-sm text-muted-foreground">Valor a pagar</span>
            <span className="text-sm font-semibold text-foreground">{formatarReais(item.planned_amount)}</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Descrição / Observação</label>
            <Input
              placeholder="Ex: NF-001 — pagamento ref. abril"
              value={descricao}
              onChange={e => setDescricao(e.target.value)}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Data de pagamento</label>
            <Input type="date" value={data} onChange={e => setData(e.target.value)} className="h-10" />
          </div>

          {/* Comprovante */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Comprovante de pagamento</label>
            <input ref={inputArquivoRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleArquivo} className="hidden" />
            {arquivo ? (
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-border bg-muted/50 text-sm">
                <Paperclip className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="flex-1 truncate text-foreground">{arquivo.name}</span>
                <button type="button" onClick={() => { setArquivo(null); if (inputArquivoRef.current) inputArquivoRef.current.value = '' }}>
                  <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => inputArquivoRef.current?.click()}
                className="flex items-center gap-2 h-10 w-full px-3 rounded-md border border-dashed border-border bg-transparent text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                <Paperclip className="h-4 w-4" />
                Anexar PDF, JPG ou PNG (máx. 10 MB)
              </button>
            )}
          </div>

          {/* Nota Fiscal */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Nota Fiscal</label>
            <input ref={inputNFRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.xml" onChange={handleArquivoNF} className="hidden" />
            {arquivoNF ? (
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-border bg-muted/50 text-sm">
                <Receipt className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="flex-1 truncate text-foreground">{arquivoNF.name}</span>
                <button type="button" onClick={() => { setArquivoNF(null); if (inputNFRef.current) inputNFRef.current.value = '' }}>
                  <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => inputNFRef.current?.click()}
                className="flex items-center gap-2 h-10 w-full px-3 rounded-md border border-dashed border-border bg-transparent text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                <Receipt className="h-4 w-4" />
                Anexar NF (PDF, JPG, XML — máx. 10 MB)
              </button>
            )}
          </div>

          {erro && <p className="text-sm text-destructive">{erro}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onFechar} disabled={salvando}>Cancelar</Button>
          <Button onClick={handleSalvar} disabled={salvando} className="bg-primary hover:bg-primary/90 text-primary-foreground">
            {salvando ? ((arquivo || arquivoNF) ? 'Enviando...' : 'Salvando...') : 'Registrar pagamento'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

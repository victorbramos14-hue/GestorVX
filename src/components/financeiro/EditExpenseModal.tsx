'use client'

import { useState, useEffect, useRef } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { Paperclip, Receipt, X } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { editarDespesa } from '@/app/(dashboard)/financeiro/actions'
import type { PagamentoItem } from './PaymentTimeline'

interface EditExpenseModalProps {
  pagamento: PagamentoItem | null
  onFechar: () => void
}

export function EditExpenseModal({ pagamento, onFechar }: EditExpenseModalProps) {
  const [descricao, setDescricao] = useState('')
  const [valor, setValor] = useState('')
  const [data, setData] = useState('')
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [proofUrl, setProofUrl] = useState<string | null>(null)
  const [arquivoNF, setArquivoNF] = useState<File | null>(null)
  const [nfUrl, setNfUrl] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const inputArquivoRef = useRef<HTMLInputElement>(null)
  const inputNFRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (pagamento) {
      setDescricao(pagamento.description)
      setValor(String(pagamento.amount))
      setData(pagamento.date)
      setProofUrl(pagamento.proof_url)
      setNfUrl(pagamento.nf_url)
      setArquivo(null)
      setArquivoNF(null)
      setErro('')
    }
  }, [pagamento])

  function handleAbrir(open: boolean) {
    if (!open) onFechar()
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
    if (!pagamento) return
    const amount = parseFloat(valor.replace(',', '.'))
    if (isNaN(amount) || amount <= 0) { setErro('Informe um valor válido'); return }
    if (!descricao.trim()) { setErro('Informe uma descrição'); return }

    setSalvando(true)
    setErro('')

    let finalProofUrl = proofUrl
    let finalNfUrl = nfUrl

    if (arquivo || arquivoNF) {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
      )

      if (arquivo) {
        const ext = arquivo.name.split('.').pop() ?? 'bin'
        const path = `${pagamento.budget_item_id}/${Date.now()}-comprovante.${ext}`
        const { data: upload, error: uploadErr } = await supabase.storage
          .from('comprovantes').upload(path, arquivo, { upsert: true })
        if (uploadErr) { setSalvando(false); setErro('Erro ao enviar comprovante.'); return }
        const { data: { publicUrl } } = supabase.storage.from('comprovantes').getPublicUrl(upload.path)
        finalProofUrl = publicUrl
      }

      if (arquivoNF) {
        const ext = arquivoNF.name.split('.').pop() ?? 'bin'
        const path = `${pagamento.budget_item_id}/${Date.now()}-nf.${ext}`
        const { data: upload, error: uploadErr } = await supabase.storage
          .from('comprovantes').upload(path, arquivoNF, { upsert: true })
        if (uploadErr) { setSalvando(false); setErro('Erro ao enviar nota fiscal.'); return }
        const { data: { publicUrl } } = supabase.storage.from('comprovantes').getPublicUrl(upload.path)
        finalNfUrl = publicUrl
      }
    }

    const resultado = await editarDespesa({
      id: pagamento.id,
      budget_item_id: pagamento.budget_item_id,
      description: descricao.trim(),
      amount,
      date: data,
      proof_url: finalProofUrl,
      nf_url: finalNfUrl,
    })

    setSalvando(false)
    if (resultado.erro) { setErro(resultado.erro) } else { onFechar() }
  }

  if (!pagamento) return null

  return (
    <Dialog open={pagamento !== null} onOpenChange={handleAbrir}>
      <DialogContent className="max-w-md rounded-[14px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">Editar Pagamento</DialogTitle>
          <p className="text-sm text-muted-foreground">{pagamento.budget_description}</p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Descrição</label>
            <Input value={descricao} onChange={e => setDescricao(e.target.value)} className="h-10" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Valor (R$)</label>
              <Input type="number" min="0" step="0.01" value={valor} onChange={e => setValor(e.target.value)} className="h-10" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Data</label>
              <Input type="date" value={data} onChange={e => setData(e.target.value)} className="h-10" />
            </div>
          </div>

          {/* Comprovante */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Comprovante de pagamento</label>
            <input ref={inputArquivoRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleArquivo} className="hidden" />
            {arquivo ? (
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-border bg-muted/50 text-sm">
                <Paperclip className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="flex-1 truncate">{arquivo.name}</span>
                <button type="button" onClick={() => { setArquivo(null); if (inputArquivoRef.current) inputArquivoRef.current.value = '' }}>
                  <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ) : proofUrl ? (
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-border bg-muted/50 text-sm">
                <Paperclip className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="flex-1 truncate text-primary hover:underline">
                  Ver comprovante atual
                </a>
                <button type="button" onClick={() => setProofUrl(null)} title="Remover comprovante">
                  <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => inputArquivoRef.current?.click()} className="flex items-center gap-2 h-10 w-full px-3 rounded-md border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors">
                <Paperclip className="h-4 w-4" />
                Anexar comprovante (PDF, JPG ou PNG)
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
                <span className="flex-1 truncate">{arquivoNF.name}</span>
                <button type="button" onClick={() => { setArquivoNF(null); if (inputNFRef.current) inputNFRef.current.value = '' }}>
                  <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ) : nfUrl ? (
              <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-border bg-muted/50 text-sm">
                <Receipt className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <a href={nfUrl} target="_blank" rel="noopener noreferrer" className="flex-1 truncate text-primary hover:underline">
                  Ver nota fiscal atual
                </a>
                <button type="button" onClick={() => setNfUrl(null)} title="Remover NF">
                  <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => inputNFRef.current?.click()} className="flex items-center gap-2 h-10 w-full px-3 rounded-md border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors">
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
            {salvando ? ((arquivo || arquivoNF) ? 'Enviando...' : 'Salvando...') : 'Salvar alterações'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

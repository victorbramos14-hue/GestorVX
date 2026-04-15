'use client'

import { useState, useEffect } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { atualizarTarefa, buscarHistoricoTarefa } from '@/app/(dashboard)/cronograma/actions'
import {
  CATEGORY_LABELS, PHASE_LABELS, STATUS_LABELS,
  type Task, type TaskStatus,
} from '@/types'

interface HistoricoItem {
  id: string
  user_name: string | null
  status_before: string | null
  status_after: string | null
  progress_before: number | null
  progress_after: number | null
  created_at: string
}

interface TaskEditModalProps {
  tarefa: Task | null
  aberto: boolean
  onFechar: () => void
}

export function TaskEditModal({ tarefa, aberto, onFechar }: TaskEditModalProps) {
  const [status, setStatus] = useState<TaskStatus>(tarefa?.status ?? 'todo')
  const [progress, setProgress] = useState<number>(tarefa?.progress ?? 0)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [historico, setHistorico] = useState<HistoricoItem[]>([])
  const [verHistorico, setVerHistorico] = useState(false)

  useEffect(() => {
    if (aberto && tarefa) {
      setStatus(tarefa.status)
      setProgress(tarefa.progress)
      setErro('')
      setVerHistorico(false)
      setHistorico([])
    }
  }, [tarefa, aberto])

  async function handleVerHistorico() {
    if (!tarefa) return
    if (!verHistorico && historico.length === 0) {
      const dados = await buscarHistoricoTarefa(tarefa.id)
      setHistorico(dados as HistoricoItem[])
    }
    setVerHistorico(v => !v)
  }

  function handleAbrir(open: boolean) {
    if (!open) onFechar()
  }

  async function handleSalvar() {
    if (!tarefa) return
    setSalvando(true)
    setErro('')

    const resultado = await atualizarTarefa({ id: tarefa.id, status, progress })

    setSalvando(false)
    if (resultado.erro) {
      setErro('Erro ao salvar. Tente novamente.')
    } else {
      onFechar()
    }
  }

  if (!tarefa) return null

  return (
    <Dialog open={aberto} onOpenChange={handleAbrir}>
      <DialogContent className="max-w-md rounded-[14px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">
            Tarefa {tarefa.number}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">{tarefa.title}</p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Meta-informações */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Frente</p>
              <p className="text-foreground">{CATEGORY_LABELS[tarefa.category]}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Fase</p>
              <p className="text-foreground">{PHASE_LABELS[tarefa.phase]}</p>
            </div>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Status</label>
            <Select value={status} onValueChange={v => setStatus(v as TaskStatus)}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(STATUS_LABELS) as [TaskStatus, string][]).map(([val, label]) => (
                  <SelectItem key={val} value={val}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Progresso */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Progresso</label>
              <span className="text-sm text-muted-foreground">{progress}%</span>
            </div>
            <input
              type="range"
              min={0} max={100} step={5}
              value={progress}
              onChange={e => setProgress(Number(e.target.value))}
              className="w-full accent-primary h-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0%</span><span>50%</span><span>100%</span>
            </div>
          </div>

          {/* Meses previstos */}
          {tarefa.planned_months.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Meses previstos</p>
              <div className="flex flex-wrap gap-1">
                {tarefa.planned_months.map(mes => (
                  <span key={mes} className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                    M{mes}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Histórico */}
          <div>
            <button
              type="button"
              onClick={handleVerHistorico}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {verHistorico ? '▲ Ocultar histórico' : '▼ Ver histórico de alterações'}
            </button>

            {verHistorico && (
              <div className="mt-2 space-y-0 max-h-36 overflow-y-auto rounded-[8px] border border-border">
                {historico.length === 0 ? (
                  <p className="text-xs text-muted-foreground px-3 py-3">Nenhuma alteração registrada.</p>
                ) : historico.map(h => (
                  <div key={h.id} className="px-3 py-2 border-b border-border last:border-0 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-medium">{h.user_name}</span>
                      <span className="text-muted-foreground flex-shrink-0">
                        {new Date(h.created_at).toLocaleDateString('pt-BR', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="text-muted-foreground mt-0.5 space-y-0.5">
                      {h.status_before !== h.status_after && (
                        <p>
                          Status:{' '}
                          <span className="text-foreground">
                            {STATUS_LABELS[h.status_before as TaskStatus] ?? h.status_before}
                          </span>
                          {' → '}
                          <span className="text-foreground">
                            {STATUS_LABELS[h.status_after as TaskStatus] ?? h.status_after}
                          </span>
                        </p>
                      )}
                      {h.progress_before !== h.progress_after && (
                        <p>
                          Progresso:{' '}
                          <span className="text-foreground">{h.progress_before}%</span>
                          {' → '}
                          <span className="text-foreground">{h.progress_after}%</span>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {erro && <p className="text-sm text-destructive">{erro}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onFechar} disabled={salvando}>Cancelar</Button>
          <Button
            onClick={handleSalvar}
            disabled={salvando}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {salvando ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

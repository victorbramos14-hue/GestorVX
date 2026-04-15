'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { adicionarMembro, editarMembro } from '@/app/(dashboard)/equipe/actions'
import { MEMBER_TYPE_LABELS, type TeamMember, type MemberType } from '@/types'

interface MembroModalProps {
  membro: TeamMember | null  // null = modo criação
  aberto: boolean
  onFechar: () => void
}

const VAZIO = { name: '', role: '', type: 'pj' as MemberType, email: '', phone: '' }

export function MembroModal({ membro, aberto, onFechar }: MembroModalProps) {
  const [form, setForm] = useState(VAZIO)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (aberto) {
      setForm(membro
        ? { name: membro.name, role: membro.role, type: membro.type, email: membro.email ?? '', phone: membro.phone ?? '' }
        : VAZIO
      )
      setErro('')
    }
  }, [membro, aberto])

  function handleAbrir(open: boolean) {
    if (!open) onFechar()
  }

  function set(campo: string, valor: string) {
    setForm(prev => ({ ...prev, [campo]: valor }))
  }

  async function handleSalvar() {
    if (!form.name.trim() || !form.role.trim()) {
      setErro('Nome e função são obrigatórios')
      return
    }
    setSalvando(true)
    setErro('')

    const input = {
      name: form.name.trim(),
      role: form.role.trim(),
      type: form.type,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
    }

    const resultado = membro
      ? await editarMembro(membro.id, input)
      : await adicionarMembro(input)

    setSalvando(false)
    if (resultado.erro) {
      setErro(resultado.erro)
    } else {
      onFechar()
    }
  }

  return (
    <Dialog open={aberto} onOpenChange={handleAbrir}>
      <DialogContent className="max-w-md rounded-[14px]">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">
            {membro ? 'Editar Membro' : 'Novo Membro'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Nome</label>
            <Input
              placeholder="Nome completo"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Função</label>
            <Input
              placeholder="Ex: Dev Backend / DevSecOps"
              value={form.role}
              onChange={e => set('role', e.target.value)}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Tipo</label>
            <Select value={form.type} onValueChange={v => v && set('type', v)}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(MEMBER_TYPE_LABELS) as [MemberType, string][]).map(([val, label]) => (
                  <SelectItem key={val} value={val}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">E-mail</label>
              <Input
                type="email"
                placeholder="email@exemplo.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Telefone</label>
              <Input
                placeholder="(21) 99999-9999"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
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
            {salvando ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

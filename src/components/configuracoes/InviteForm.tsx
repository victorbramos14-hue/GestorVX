'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { convidarUsuario } from '@/app/(dashboard)/configuracoes/actions'
import { USER_ROLE_LABELS, type UserRole } from '@/types'

export function InviteForm() {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<UserRole>('viewer')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setEnviando(true)
    setErro('')
    setSucesso(false)

    const resultado = await convidarUsuario({ email, role })

    setEnviando(false)
    if (resultado.erro) {
      setErro(resultado.erro)
    } else {
      setSucesso(true)
      setEmail('')
      setRole('viewer')
      setTimeout(() => setSucesso(false), 4000)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          type="email"
          placeholder="email@exemplo.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          className="h-10 flex-1"
        />
        <Select value={role} onValueChange={v => setRole(v as UserRole)}>
          <SelectTrigger className="h-10 w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.entries(USER_ROLE_LABELS) as [UserRole, string][]).map(([val, label]) => (
              <SelectItem key={val} value={val}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="submit"
          disabled={enviando || !email}
          className="h-10 bg-primary hover:bg-primary/90 text-primary-foreground whitespace-nowrap"
        >
          {enviando ? 'Enviando...' : 'Convidar'}
        </Button>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {sucesso && (
        <p className="text-sm text-status-green">
          Convite enviado com sucesso! O usuário receberá um e-mail de acesso.
        </p>
      )}
    </form>
  )
}

'use client'

import { useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function AlterarSenha() {
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setSucesso(false)

    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres')
      return
    }
    if (senha !== confirmacao) {
      setErro('As senhas não coincidem')
      return
    }

    setSalvando(true)

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    )

    const { error } = await supabase.auth.updateUser({ password: senha })

    setSalvando(false)

    if (error) {
      setErro('Erro ao alterar senha. Tente novamente.')
    } else {
      setSucesso(true)
      setSenha('')
      setConfirmacao('')
      setTimeout(() => setSucesso(false), 4000)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Nova senha</label>
          <Input
            type="password"
            placeholder="Mínimo 6 caracteres"
            value={senha}
            onChange={e => setSenha(e.target.value)}
            required
            className="h-10"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Confirmar senha</label>
          <Input
            type="password"
            placeholder="Repita a nova senha"
            value={confirmacao}
            onChange={e => setConfirmacao(e.target.value)}
            required
            className="h-10"
          />
        </div>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {sucesso && <p className="text-sm text-status-green">Senha alterada com sucesso!</p>}

      <Button
        type="submit"
        disabled={salvando || !senha || !confirmacao}
        className="h-10 bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {salvando ? 'Salvando...' : 'Alterar senha'}
      </Button>
    </form>
  )
}

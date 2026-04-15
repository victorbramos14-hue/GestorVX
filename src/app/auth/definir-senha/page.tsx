'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function PaginaDefinirSenha() {
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [concluido, setConcluido] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')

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
      setErro('Erro ao definir senha. O link de convite pode ter expirado.')
    } else {
      setConcluido(true)
      setTimeout(() => router.push('/dashboard'), 2000)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md bg-card border border-border rounded-[14px] p-10 shadow-sm">

        <div className="mb-8 text-center">
          <span className="text-3xl font-semibold tracking-tight text-primary">MUDA.LOG</span>
          <p className="mt-1 text-sm text-muted-foreground">Bem-vindo ao Gestor</p>
        </div>

        {concluido ? (
          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-medium text-foreground">Acesso configurado com sucesso!</p>
            <p className="text-xs text-muted-foreground">Redirecionando para o painel...</p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-[10px] bg-primary/8 border border-primary/20 px-4 py-3 text-sm text-foreground">
              Você foi convidado para o painel da <strong>Muda.log</strong>.<br />
              Crie sua senha para acessar o sistema.
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Criar senha</label>
                <Input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Confirmar senha</label>
                <Input
                  type="password"
                  placeholder="Repita a senha"
                  value={confirmacao}
                  onChange={e => setConfirmacao(e.target.value)}
                  required
                  className="h-11"
                />
              </div>

              {erro && <p className="text-sm text-destructive">{erro}</p>}

              <Button
                type="submit"
                disabled={salvando || !senha || !confirmacao}
                className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
              >
                {salvando ? 'Salvando...' : 'Confirmar e entrar'}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

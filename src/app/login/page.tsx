'use client'

import { useState } from 'react'
import { fazerLogin } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const ADMIN_EMAIL = 'victorbramos14@gmail.com'

export default function PaginaLogin() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [esqueceuSenha, setEsqueceuSenha] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)

    const resultado = await fazerLogin(email, senha)

    setCarregando(false)

    if (resultado?.erro) {
      setErro(resultado.erro)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md bg-card border border-border rounded-[14px] p-10 shadow-sm">

        {/* Logo */}
        <div className="mb-8 text-center">
          <span className="text-3xl font-semibold tracking-tight text-primary">
            MUDA.LOG
          </span>
          <p className="mt-1 text-sm text-muted-foreground">
            Painel de Gestão do Projeto
          </p>
        </div>

        {esqueceuSenha ? (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
            <h2 className="text-lg font-medium text-foreground">Esqueceu a senha?</h2>
            <p className="text-sm text-muted-foreground">
              Entre em contato com o administrador do sistema:
            </p>
            <a
              href={`mailto:${ADMIN_EMAIL}`}
              className="inline-block text-sm font-medium text-primary hover:text-primary/80 transition-colors"
            >
              {ADMIN_EMAIL}
            </a>
            <div className="pt-2">
              <Button
                variant="ghost"
                onClick={() => setEsqueceuSenha(false)}
                className="text-sm text-muted-foreground"
              >
                Voltar ao login
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                E-mail
              </label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="senha" className="text-sm font-medium text-foreground">
                Senha
              </label>
              <Input
                id="senha"
                type="password"
                placeholder="••••••••"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
                className="h-11"
              />
            </div>

            {erro && <p className="text-sm text-destructive">{erro}</p>}

            <Button
              type="submit"
              disabled={carregando || !email || !senha}
              className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            >
              {carregando ? 'Entrando...' : 'Entrar'}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setEsqueceuSenha(true)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Esqueci minha senha
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { enviarMagicLink } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function PaginaLogin() {
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setCarregando(true)

    const resultado = await enviarMagicLink(email)

    setCarregando(false)

    if (resultado.erro) {
      setErro('Não foi possível enviar o link. Verifique o e-mail.')
    } else {
      setEnviado(true)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div
        className="w-full max-w-md bg-card border border-border rounded-[14px] p-10 shadow-sm"
      >
        {/* Logo */}
        <div className="mb-8 text-center">
          <span className="text-3xl font-semibold tracking-tight text-primary">
            MUDA.LOG
          </span>
          <p className="mt-1 text-sm text-muted-foreground">
            Painel de Gestão do Projeto
          </p>
        </div>

        {enviado ? (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-lg font-medium text-foreground">Link enviado!</h2>
            <p className="text-sm text-muted-foreground">
              Verifique seu e-mail <strong className="text-foreground">{email}</strong> e
              clique no link para acessar o painel.
            </p>
            <Button
              variant="link"
              onClick={() => { setEnviado(false); setEmail('') }}
              className="text-sm text-primary p-0 h-auto"
            >
              Usar outro e-mail
            </Button>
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

            {erro && (
              <p className="text-sm text-destructive">{erro}</p>
            )}

            <Button
              type="submit"
              disabled={carregando || !email}
              className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            >
              {carregando ? 'Enviando...' : 'Entrar com magic link'}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Você receberá um link de acesso no seu e-mail.
              <br />Não é necessário senha.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}

import { redirect } from 'next/navigation'
import { Mail, Clock, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { InviteForm } from '@/components/configuracoes/InviteForm'
import { AlterarSenha } from '@/components/configuracoes/AlterarSenha'
import { cancelarConvite } from './actions'
import { USER_ROLE_LABELS, type UserProfile, type UserRole, type Invite } from '@/types'

function iniciais(nome: string) {
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default async function PaginaConfiguracoes() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const companyId = await getUserCompanyId(supabase, user.id)

  // Função do usuário atual na empresa
  const { data: ucAtual } = await supabase
    .from('user_companies')
    .select('role_in_company')
    .eq('user_id', user.id)
    .eq('company_id', companyId)
    .single()

  const ehAdmin = ucAtual?.role_in_company === 'admin'

  // Usuários com acesso
  const { data: usuariosVinculo } = await supabase
    .from('user_companies')
    .select('user_id, role_in_company')
    .eq('company_id', companyId)

  const userIds = (usuariosVinculo ?? []).map(u => u.user_id)
  const { data: perfis } = userIds.length > 0
    ? await supabase.from('users').select('id, name, email').in('id', userIds)
    : { data: [] }

  const usuarios = (perfis ?? []) as (UserProfile & { role_in_company?: UserRole })[]
  const usuariosComRole = usuarios.map(u => ({
    ...u,
    role_in_company: usuariosVinculo?.find(v => v.user_id === u.id)?.role_in_company as UserRole,
  }))

  // Convites (apenas para admins)
  const { data: convites } = ehAdmin
    ? await supabase
        .from('invites')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false })
    : { data: [] }

  const listaConvites = (convites ?? []) as Invite[]
  const convitesPendentes = listaConvites.filter(c => !c.accepted_at)
  const convitesAceitos = listaConvites.filter(c => c.accepted_at)

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Configurações</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Acesso ao painel e gerenciamento de usuários
        </p>
      </div>

      {/* Alterar senha */}
      <Card className="rounded-[14px] border border-border shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium text-foreground">Alterar Senha</CardTitle>
          <p className="text-xs text-muted-foreground">
            Defina uma nova senha para a sua conta.
          </p>
        </CardHeader>
        <CardContent>
          <AlterarSenha />
        </CardContent>
      </Card>

      {/* Convidar usuário (admin only) */}
      {ehAdmin && (
        <Card className="rounded-[14px] border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-medium text-foreground">
              Convidar Usuário
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              O usuário receberá um e-mail com link de acesso. O sistema de convites exige{' '}
              <code className="bg-muted px-1 py-0.5 rounded text-[11px]">SUPABASE_SERVICE_ROLE_KEY</code>{' '}
              configurada nas variáveis de ambiente.
            </p>
          </CardHeader>
          <CardContent>
            <InviteForm />
          </CardContent>
        </Card>
      )}

      {/* Usuários com acesso */}
      <Card className="rounded-[14px] border border-border shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium text-foreground">
            Usuários com Acesso
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {usuariosComRole.length === 0 ? (
            <p className="text-sm text-muted-foreground px-6 pb-6">Nenhum usuário encontrado.</p>
          ) : (
            <ul className="divide-y divide-border">
              {usuariosComRole.map(u => (
                <li key={u.id} className="flex items-center gap-3 px-6 py-3">
                  <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                    <span className="text-[11px] font-medium text-primary">
                      {iniciais(u.name ?? u.email)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {u.name ?? u.email}
                      {u.id === user.id && (
                        <span className="ml-1.5 text-[11px] text-muted-foreground font-normal">(você)</span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {USER_ROLE_LABELS[u.role_in_company]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Convites pendentes (admin only) */}
      {ehAdmin && (convitesPendentes.length > 0 || convitesAceitos.length > 0) && (
        <Card className="rounded-[14px] border border-border shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-medium text-foreground">
              Histórico de Convites
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {convitesPendentes.map(convite => (
                <li key={convite.id} className="flex items-center gap-3 px-6 py-3">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{convite.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Enviado em {formatarData(convite.created_at)} · {USER_ROLE_LABELS[convite.role]}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      Pendente
                    </div>
                    <form
                      action={async () => {
                        'use server'
                        await cancelarConvite(convite.id)
                      }}
                    >
                      <button
                        type="submit"
                        className="text-xs text-destructive hover:text-destructive/80 transition-colors"
                      >
                        Cancelar
                      </button>
                    </form>
                  </div>
                </li>
              ))}
              {convitesAceitos.map(convite => (
                <li key={convite.id} className="flex items-center gap-3 px-6 py-3 opacity-60">
                  <div className="w-8 h-8 rounded-full bg-status-green/15 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="h-4 w-4 text-status-green" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{convite.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Aceito em {formatarData(convite.accepted_at!)} · {USER_ROLE_LABELS[convite.role]}
                    </p>
                  </div>
                  <span className="text-xs text-status-green flex-shrink-0">Aceito</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

import { redirect } from 'next/navigation'
import { Mail, Phone } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { Card, CardContent } from '@/components/ui/card'
import { MEMBER_TYPE_LABELS, type TeamMember, type MemberType } from '@/types'

const TYPE_COLORS: Record<MemberType, string> = {
  internal: 'bg-primary/15 text-primary',
  pj:       'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  pf:       'bg-purple-500/15 text-purple-600 dark:text-purple-400',
}

function iniciais(nome: string) {
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

const AVATAR_COLORS = ['#E87A1E', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981']

export default async function PaginaEquipe() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const companyId = await getUserCompanyId(supabase, user.id)

  const { data: membros } = await supabase
    .from('team_members')
    .select('*')
    .eq('company_id', companyId)
    .order('name')

  const lista = (membros ?? []) as TeamMember[]

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Equipe</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {lista.length} {lista.length === 1 ? 'membro' : 'membros'} · equipe e fornecedores do projeto
        </p>
      </div>

      {/* Grid de cards */}
      {lista.length === 0 ? (
        <div className="rounded-[14px] border border-border bg-card p-12 text-center">
          <p className="text-sm text-muted-foreground">Nenhum membro cadastrado ainda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {lista.map((membro, idx) => (
            <Card key={membro.id} className="rounded-[14px] border border-border shadow-none">
              <CardContent className="p-5">
                {/* Avatar + badge tipo */}
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${AVATAR_COLORS[idx % AVATAR_COLORS.length]}20` }}
                  >
                    <span
                      className="text-sm font-semibold"
                      style={{ color: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                    >
                      {iniciais(membro.name)}
                    </span>
                  </div>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${TYPE_COLORS[membro.type]}`}>
                    {MEMBER_TYPE_LABELS[membro.type]}
                  </span>
                </div>

                {/* Nome e função */}
                <div className="mb-3">
                  <p className="text-sm font-medium text-foreground leading-tight">{membro.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{membro.role}</p>
                </div>

                {/* Contatos */}
                <div className="space-y-1.5">
                  {membro.email && (
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      <a
                        href={`mailto:${membro.email}`}
                        className="text-xs text-muted-foreground hover:text-primary transition-colors truncate"
                      >
                        {membro.email}
                      </a>
                    </div>
                  )}
                  {membro.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      <span className="text-xs text-muted-foreground">{membro.phone}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

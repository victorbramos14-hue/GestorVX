import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserCompanyId } from '@/lib/supabase/queries'
import { EquipeCliente } from '@/components/equipe/EquipeCliente'
import type { TeamMember } from '@/types'

export default async function PaginaEquipe() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const companyId = await getUserCompanyId(supabase, user.id)

  const [{ data: membros }, { data: uc }] = await Promise.all([
    supabase
      .from('team_members')
      .select('*')
      .eq('company_id', companyId)
      .order('name'),
    supabase
      .from('user_companies')
      .select('role_in_company')
      .eq('user_id', user.id)
      .eq('company_id', companyId)
      .single(),
  ])

  const ehAdmin = uc?.role_in_company === 'admin'

  return (
    <EquipeCliente
      membros={(membros ?? []) as TeamMember[]}
      ehAdmin={ehAdmin}
    />
  )
}

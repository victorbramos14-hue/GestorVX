import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/Sidebar'
import { ThemeToggle } from '@/components/layout/ThemeToggle'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Buscar perfil do usuário
  const { data: perfil } = await supabase
    .from('users')
    .select('name, email')
    .eq('id', user.id)
    .single()

  const nomeUsuario = perfil?.name ?? user.email?.split('@')[0] ?? 'Usuário'
  const emailUsuario = perfil?.email ?? user.email ?? ''

  return (
    <div className="min-h-screen bg-background">
      <Sidebar nomeUsuario={nomeUsuario} emailUsuario={emailUsuario} />

      {/* Área de conteúdo principal */}
      <div className="pl-[230px]">
        {/* Barra superior */}
        <header className="sticky top-0 z-30 flex items-center justify-end gap-2 px-6 py-3 bg-background/80 backdrop-blur-sm border-b border-border">
          <ThemeToggle />
        </header>

        {/* Conteúdo da página */}
        <main className="p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

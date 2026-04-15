'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  CalendarDays,
  Wallet,
  Users,
  Settings,
  LogOut,
  Building2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { sair } from '@/app/login/actions'

interface SidebarProps {
  nomeUsuario: string
  emailUsuario: string
}

const itensMenu = [
  { href: '/dashboard',     label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/cronograma',    label: 'Cronograma',   icon: CalendarDays },
  { href: '/financeiro',    label: 'Financeiro',   icon: Wallet },
  { href: '/equipe',        label: 'Equipe',        icon: Users },
  { href: '/configuracoes', label: 'Configurações', icon: Settings },
]

function iniciais(nome: string) {
  return nome
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()
}

export function Sidebar({ nomeUsuario, emailUsuario }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-[230px] flex flex-col bg-sidebar border-r border-sidebar-border">
      {/* Seletor de empresa */}
      <div className="px-4 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: '#E87A1E' }}
          >
            <Building2 className="h-4 w-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-500 text-sidebar-foreground truncate">Muda.log</p>
            <p className="text-[11px] text-muted-foreground">Projeto FAPERJ</p>
          </div>
        </div>
      </div>

      {/* Navegação */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {itensMenu.map(item => {
          const ativo = pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm transition-colors',
                ativo
                  ? 'bg-accent text-primary font-medium'
                  : 'text-sidebar-foreground hover:bg-accent/50 hover:text-sidebar-foreground'
              )}
            >
              <Icon
                className={cn('h-4 w-4 flex-shrink-0', ativo ? 'text-primary' : 'text-muted-foreground')}
              />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Perfil do usuário */}
      <div className="px-3 py-4 border-t border-sidebar-border space-y-1">
        <div className="flex items-center gap-2.5 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <span className="text-[11px] font-medium text-white">{iniciais(nomeUsuario)}</span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{nomeUsuario}</p>
            <p className="text-[11px] text-muted-foreground truncate">{emailUsuario}</p>
          </div>
        </div>
        <form action={sair}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-[10px] text-sm text-muted-foreground hover:bg-accent/50 hover:text-sidebar-foreground transition-colors"
          >
            <LogOut className="h-4 w-4 flex-shrink-0" />
            Sair
          </button>
        </form>
      </div>
    </aside>
  )
}

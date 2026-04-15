'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2, Mail, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { MembroModal } from './MembroModal'
import { removerMembro } from '@/app/(dashboard)/equipe/actions'
import { MEMBER_TYPE_LABELS, type TeamMember, type MemberType } from '@/types'

interface EquipeClienteProps {
  membros: TeamMember[]
  ehAdmin: boolean
}

const TYPE_COLORS: Record<MemberType, string> = {
  internal: 'bg-primary/15 text-primary',
  pj:       'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  pf:       'bg-purple-500/15 text-purple-600 dark:text-purple-400',
}

const AVATAR_COLORS = ['#E87A1E', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981']

function iniciais(nome: string) {
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

export function EquipeCliente({ membros, ehAdmin }: EquipeClienteProps) {
  const [modalAberto, setModalAberto] = useState(false)
  const [membroSelecionado, setMembroSelecionado] = useState<TeamMember | null>(null)

  function abrirNovo() {
    setMembroSelecionado(null)
    setModalAberto(true)
  }

  function abrirEditar(membro: TeamMember) {
    setMembroSelecionado(membro)
    setModalAberto(true)
  }

  async function handleRemover(id: string) {
    if (!confirm('Remover este membro da equipe?')) return
    await removerMembro(id)
  }

  return (
    <>
      <div className="space-y-6">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Equipe</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {membros.length} {membros.length === 1 ? 'membro' : 'membros'} · equipe e fornecedores do projeto
            </p>
          </div>
          {ehAdmin && (
            <Button
              onClick={abrirNovo}
              className="h-9 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Novo membro
            </Button>
          )}
        </div>

        {/* Grid de cards */}
        {membros.length === 0 ? (
          <div className="rounded-[14px] border border-border bg-card p-12 text-center">
            <p className="text-sm text-muted-foreground">Nenhum membro cadastrado ainda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {membros.map((membro, idx) => (
              <Card key={membro.id} className="rounded-[14px] border border-border shadow-none group">
                <CardContent className="p-5">
                  {/* Avatar + badge + ações */}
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
                    <div className="flex items-center gap-1">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${TYPE_COLORS[membro.type]}`}>
                        {MEMBER_TYPE_LABELS[membro.type]}
                      </span>
                      {ehAdmin && (
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity ml-1">
                          <button
                            onClick={() => abrirEditar(membro)}
                            className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                            title="Editar"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleRemover(membro.id)}
                            className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                            title="Remover"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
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

      <MembroModal
        membro={membroSelecionado}
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
      />
    </>
  )
}

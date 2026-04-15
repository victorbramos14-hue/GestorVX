export default function PaginaEquipe() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Equipe</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Membros da equipe e fornecedores do projeto.
        </p>
      </div>

      <div className="rounded-[14px] border border-border bg-card p-12 text-center">
        <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mx-auto mb-4">
          <span className="text-xl">👥</span>
        </div>
        <h2 className="text-base font-medium text-foreground mb-1">Em breve</h2>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">
          A página de equipe estará disponível na Fase 2 do desenvolvimento.
          Aqui você poderá gerenciar membros, contatos e histórico de pagamentos.
        </p>
      </div>
    </div>
  )
}

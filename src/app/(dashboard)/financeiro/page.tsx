export default function PaginaFinanceiro() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Financeiro</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Orçamento FAPERJ, despesas e comprovantes de pagamento.
        </p>
      </div>

      <div className="rounded-[14px] border border-border bg-card p-12 text-center">
        <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mx-auto mb-4">
          <span className="text-xl">💰</span>
        </div>
        <h2 className="text-base font-medium text-foreground mb-1">Em breve</h2>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto">
          A página financeira estará disponível na Fase 2 do desenvolvimento.
          Aqui você poderá registrar despesas, upload de comprovantes e ver gráficos de orçamento.
        </p>
      </div>
    </div>
  )
}

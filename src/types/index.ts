// ============================================================
// Tipos do Gestor Muda.log
// ============================================================

export type CompanyStatus = 'active' | 'dev' | 'proposals'
export type UserRole = 'admin' | 'partner' | 'viewer'
export type TaskCategory =
  | 'estrutura_ia'
  | 'dev_backend'
  | 'dev_frontend'
  | 'ux_ui'
  | 'marketing'
  | 'social_media'
  | 'marca'
export type TaskPhase = 'fase2' | 'fase3'
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type BudgetCategory = 'pj' | 'pf' | 'subsistence'
export type MemberType = 'pj' | 'pf' | 'internal'

export interface Company {
  id: string
  name: string
  slug: string
  color: string
  status: CompanyStatus
  description: string | null
  created_at: string
}

export interface UserProfile {
  id: string
  email: string
  name: string
  role: UserRole
  avatar_url: string | null
  created_at: string
}

export interface UserCompany {
  user_id: string
  company_id: string
  role_in_company: UserRole
}

export interface Task {
  id: string
  company_id: string
  number: number
  title: string
  description: string | null
  category: TaskCategory
  budget_item: string | null
  phase: TaskPhase
  planned_months: number[]
  status: TaskStatus
  progress: number
  created_at: string
  updated_at: string
}

export interface BudgetItem {
  id: string
  company_id: string
  category: BudgetCategory
  description: string
  phase: TaskPhase
  planned_amount: number
  paid_amount: number
  supplier: string | null
  created_at: string
}

export interface Expense {
  id: string
  company_id: string
  budget_item_id: string
  description: string
  amount: number
  date: string
  proof_url: string | null
  nf_url: string | null
  registered_by: string | null
  created_at: string
}

export interface TeamMember {
  id: string
  company_id: string
  name: string
  role: string
  type: MemberType
  email: string | null
  phone: string | null
}

export interface Invite {
  id: string
  company_id: string
  email: string
  role: UserRole
  invited_by: string | null
  accepted_at: string | null
  created_at: string
}

// ============================================================
// Helpers de exibição
// ============================================================

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  estrutura_ia: 'Estrutura IA',
  dev_backend: 'Dev Backend',
  dev_frontend: 'Dev Frontend',
  ux_ui: 'UX/UI',
  marketing: 'Marketing',
  social_media: 'Social Mídia',
  marca: 'Marca',
}

export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  estrutura_ia: '#E87A1E',
  dev_backend:  '#3B82F6',
  dev_frontend: '#8B5CF6',
  ux_ui:        '#EC4899',
  marketing:    '#F59E0B',
  social_media: '#10B981',
  marca:        '#6366F1',
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo:        'A fazer',
  in_progress: 'Em andamento',
  done:        'Concluído',
}

export const PHASE_LABELS: Record<TaskPhase, string> = {
  fase2: 'Fase 2 (meses 1–5)',
  fase3: 'Fase 3 (meses 6–13)',
}

export const BUDGET_CATEGORY_LABELS: Record<BudgetCategory, string> = {
  pj:          'Serviços PJ',
  pf:          'Serviços PF',
  subsistence: 'Subsistência',
}

export const MEMBER_TYPE_LABELS: Record<MemberType, string> = {
  pj:       'PJ',
  pf:       'PF',
  internal: 'Interno',
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin:   'Admin',
  partner: 'Parceiro',
  viewer:  'Visualizador',
}

export const BUDGET_CATEGORY_COLORS: Record<BudgetCategory, string> = {
  pj:          '#3B82F6',
  pf:          '#8B5CF6',
  subsistence: '#F59E0B',
}

export function formatarReais(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// Classes CSS para badge de status de tarefa
const STATUS_BADGE_BASE = 'inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full'
const STATUS_BADGE_VARIANTS: Record<TaskStatus, string> = {
  done:        'bg-status-green/15 text-status-green',
  in_progress: 'bg-primary/15 text-primary',
  todo:        'bg-muted text-muted-foreground',
}

export function getStatusBadgeClass(status: TaskStatus, includeBase = true): string {
  const variant = STATUS_BADGE_VARIANTS[status]
  return includeBase ? `${STATUS_BADGE_BASE} ${variant}` : variant
}

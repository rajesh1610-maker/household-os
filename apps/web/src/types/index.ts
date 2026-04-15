// ─── Core User & Auth ────────────────────────────────────────────────────────

export interface User {
  id: number
  email: string
  first_name: string
  last_name: string
  display_name: string
  avatar_url?: string | null
  created_at: string
  updated_at: string
}

export interface RegisterData {
  email: string
  password: string
  first_name: string
  last_name: string
  household_name: string
}

// ─── Household & Membership ───────────────────────────────────────────────────

export interface Household {
  id: number
  name: string
  address?: string | null
  city?: string | null
  state?: string | null
  zip?: string | null
  timezone: string
  owner_id: number
  created_at: string
  updated_at: string
}

export type MemberRole = 'owner' | 'admin' | 'member' | 'guest'

export interface Membership {
  id: number
  household_id: number
  user_id: number
  role: MemberRole
  joined_at: string
  user?: User
}

// ─── Locations ────────────────────────────────────────────────────────────────

export type LocationType = 'room' | 'closet' | 'cabinet' | 'shelf' | 'zone' | 'garage' | 'outdoor'

export interface Location {
  id: number
  household_id: number
  name: string
  type: LocationType
  parent_id?: number | null
  description?: string | null
  item_count?: number
  created_at: string
  updated_at: string
}

// ─── Item Categories ──────────────────────────────────────────────────────────

export interface ItemCategory {
  id: number
  name: string
  icon?: string | null
  color?: string | null
  parent_id?: number | null
}

// ─── Inventory ────────────────────────────────────────────────────────────────

export type ItemCondition = 'new' | 'excellent' | 'good' | 'fair' | 'poor' | 'broken'

export interface InventoryItem {
  id: number
  household_id: number
  name: string
  description?: string | null
  category_id?: number | null
  category?: ItemCategory | null
  location_id?: number | null
  location?: Location | null
  brand?: string | null
  model?: string | null
  serial_number?: string | null
  condition: ItemCondition
  purchase_price?: number | null
  purchase_date?: string | null
  purchase_location?: string | null
  notes?: string | null
  photo_url?: string | null
  is_insured: boolean
  created_at: string
  updated_at: string
}

// ─── Receipts ────────────────────────────────────────────────────────────────

export interface Receipt {
  id: number
  household_id: number
  item_id?: number | null
  store_name?: string | null
  amount?: number | null
  purchase_date?: string | null
  receipt_url?: string | null
  notes?: string | null
  created_at: string
}

// ─── Documents ───────────────────────────────────────────────────────────────

export type DocumentCategory = 'receipt' | 'warranty' | 'manual' | 'insurance' | 'id' | 'contract' | 'other'

export interface Document {
  id: number
  household_id: number
  item_id?: number | null
  name: string
  category: DocumentCategory
  file_url?: string | null
  file_size?: number | null
  file_type?: string | null
  tags?: string[]
  notes?: string | null
  created_at: string
  updated_at: string
}

// ─── Warranties ───────────────────────────────────────────────────────────────

export type WarrantyCoverage = 'full' | 'limited' | 'extended' | 'manufacturer'

export interface Warranty {
  id: number
  household_id: number
  item_id?: number | null
  item?: InventoryItem | null
  provider_name?: string | null
  coverage_type: WarrantyCoverage
  start_date?: string | null
  expiration_date?: string | null
  purchase_price?: number | null
  contact_phone?: string | null
  contact_email?: string | null
  notes?: string | null
  document_url?: string | null
  created_at: string
  updated_at: string
}

// ─── Maintenance ─────────────────────────────────────────────────────────────

export type MaintenanceInterval = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'biannual' | 'annual' | 'custom'
export type MaintenanceStatus = 'active' | 'paused' | 'completed'

export interface MaintenancePlan {
  id: number
  household_id: number
  item_id?: number | null
  item?: InventoryItem | null
  name: string
  description?: string | null
  interval: MaintenanceInterval
  interval_days?: number | null
  last_completed?: string | null
  next_due?: string | null
  assigned_to?: number | null
  assigned_user?: User | null
  estimated_cost?: number | null
  status: MaintenanceStatus
  notes?: string | null
  created_at: string
  updated_at: string
}

export interface MaintenanceOccurrence {
  id: number
  plan_id: number
  completed_by?: number | null
  completed_at: string
  notes?: string | null
  cost?: number | null
}

// ─── Tasks ────────────────────────────────────────────────────────────────────

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: number
  household_id: number
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date?: string | null
  assigned_to?: number | null
  assigned_user?: User | null
  item_id?: number | null
  tags?: string[]
  completed_at?: string | null
  created_by: number
  created_at: string
  updated_at: string
}

// ─── Subscriptions ────────────────────────────────────────────────────────────

export type BillingInterval = 'weekly' | 'monthly' | 'quarterly' | 'annual'
export type SubscriptionStatus = 'active' | 'paused' | 'cancelled'
export type SubscriptionCategory =
  | 'streaming'
  | 'utilities'
  | 'insurance'
  | 'software'
  | 'fitness'
  | 'food'
  | 'news'
  | 'security'
  | 'other'

export interface Subscription {
  id: number
  household_id: number
  name: string
  provider?: string | null
  category: SubscriptionCategory
  amount: number
  billing_interval: BillingInterval
  next_billing_date?: string | null
  start_date?: string | null
  status: SubscriptionStatus
  notes?: string | null
  url?: string | null
  created_at: string
  updated_at: string
}

export interface SubscriptionSummary {
  monthly_total: number
  annual_total: number
  by_category: Record<string, number>
  active_count: number
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationSeverity = 'info' | 'warning' | 'alert' | 'critical'
export type NotificationType =
  | 'maintenance_due'
  | 'warranty_expiring'
  | 'subscription_renewal'
  | 'task_due'
  | 'task_assigned'
  | 'member_joined'
  | 'item_added'
  | 'system'

export interface Notification {
  id: number
  household_id: number
  user_id?: number | null
  type: NotificationType
  severity: NotificationSeverity
  title: string
  body?: string | null
  is_read: boolean
  action_url?: string | null
  created_at: string
}

// ─── Audit ────────────────────────────────────────────────────────────────────

export interface AuditEvent {
  id: number
  household_id: number
  user_id?: number | null
  user?: User | null
  entity_type: string
  entity_id?: number | null
  action: string
  description: string
  created_at: string
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardStats {
  total_items: number
  maintenance_due: number
  expiring_warranties: number
  pending_tasks: number
  monthly_subscriptions: number
  overdue_tasks: number
  active_members: number
}

export type UpcomingItemType = 'maintenance' | 'warranty' | 'subscription' | 'task'

export interface UpcomingItem {
  id: number
  type: UpcomingItemType
  title: string
  due_date: string
  severity: NotificationSeverity
  item_name?: string | null
}

// ─── API Helpers ──────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  pages: number
}

export interface SearchResult {
  id: number
  type: 'item' | 'document' | 'task' | 'maintenance' | 'warranty' | 'subscription'
  title: string
  subtitle?: string | null
  url: string
}

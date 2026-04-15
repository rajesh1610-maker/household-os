import type {
  User,
  RegisterData,
  Household,
  Membership,
  DashboardStats,
  AuditEvent,
  UpcomingItem,
  InventoryItem,
  Location,
  Document,
  Warranty,
  MaintenancePlan,
  Task,
  Subscription,
  Notification,
  SearchResult,
} from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// ─── Auth Helpers ─────────────────────────────────────────────────────────────

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('hos_token')
}

export function setToken(token: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem('hos_token', token)
}

export function removeToken(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem('hos_token')
  localStorage.removeItem('hos_user')
}

export function isAuthenticated(): boolean {
  return !!getToken()
}

// ─── Base Fetch ───────────────────────────────────────────────────────────────

export async function apiFetch(path: string, options: RequestInit = {}): Promise<unknown> {
  const token = getToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {}),
  }
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })

  if (!res.ok) {
    let message = `API error ${res.status}`
    try {
      const body = await res.json()
      message = body.detail ?? body.message ?? message
    } catch {
      // ignore
    }
    throw new Error(message)
  }

  if (res.status === 204) return null
  return res.json()
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<{ access_token: string; user: User }> {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }) as Promise<{ access_token: string; user: User }>
}

export async function register(data: RegisterData): Promise<{ access_token: string; user: User }> {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }) as Promise<{ access_token: string; user: User }>
}

export async function getMe(): Promise<User> {
  return apiFetch('/users/me') as Promise<User>
}

export async function updateMe(data: Partial<User>): Promise<User> {
  return apiFetch('/users/me', { method: 'PATCH', body: JSON.stringify(data) }) as Promise<User>
}

// ─── Households ───────────────────────────────────────────────────────────────

export async function getHouseholds(): Promise<Household[]> {
  return apiFetch('/households') as Promise<Household[]>
}

export async function createHousehold(data: Partial<Household>): Promise<Household> {
  return apiFetch('/households', { method: 'POST', body: JSON.stringify(data) }) as Promise<Household>
}

export async function getHousehold(id: number): Promise<Household> {
  return apiFetch(`/households/${id}`) as Promise<Household>
}

export async function updateHousehold(id: number, data: Partial<Household>): Promise<Household> {
  return apiFetch(`/households/${id}`, { method: 'PATCH', body: JSON.stringify(data) }) as Promise<Household>
}

export async function getHouseholdMembers(id: number): Promise<Membership[]> {
  return apiFetch(`/households/${id}/members`) as Promise<Membership[]>
}

export async function addMember(householdId: number, data: { email: string; role: string }): Promise<Membership> {
  return apiFetch(`/households/${householdId}/members`, {
    method: 'POST',
    body: JSON.stringify(data),
  }) as Promise<Membership>
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function getDashboardStats(householdId: number): Promise<DashboardStats> {
  return apiFetch(`/households/${householdId}/dashboard/stats`) as Promise<DashboardStats>
}

export async function getRecentActivity(householdId: number): Promise<AuditEvent[]> {
  return apiFetch(`/households/${householdId}/activity`) as Promise<AuditEvent[]>
}

export async function getUpcoming(householdId: number): Promise<UpcomingItem[]> {
  return apiFetch(`/households/${householdId}/upcoming`) as Promise<UpcomingItem[]>
}

// ─── Inventory ────────────────────────────────────────────────────────────────

export async function getInventoryItems(householdId: number, params?: Record<string, string>): Promise<InventoryItem[]> {
  const qs = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiFetch(`/households/${householdId}/items${qs}`) as Promise<InventoryItem[]>
}

export async function getInventoryItem(id: number): Promise<InventoryItem> {
  return apiFetch(`/items/${id}`) as Promise<InventoryItem>
}

export async function createInventoryItem(data: Partial<InventoryItem>): Promise<InventoryItem> {
  return apiFetch('/items', { method: 'POST', body: JSON.stringify(data) }) as Promise<InventoryItem>
}

export async function updateInventoryItem(id: number, data: Partial<InventoryItem>): Promise<InventoryItem> {
  return apiFetch(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(data) }) as Promise<InventoryItem>
}

export async function deleteInventoryItem(id: number): Promise<void> {
  await apiFetch(`/items/${id}`, { method: 'DELETE' })
}

// ─── Locations ────────────────────────────────────────────────────────────────

export async function getLocations(householdId: number): Promise<Location[]> {
  return apiFetch(`/households/${householdId}/locations`) as Promise<Location[]>
}

export async function createLocation(data: Partial<Location>): Promise<Location> {
  return apiFetch('/locations', { method: 'POST', body: JSON.stringify(data) }) as Promise<Location>
}

export async function updateLocation(id: number, data: Partial<Location>): Promise<Location> {
  return apiFetch(`/locations/${id}`, { method: 'PATCH', body: JSON.stringify(data) }) as Promise<Location>
}

export async function deleteLocation(id: number): Promise<void> {
  await apiFetch(`/locations/${id}`, { method: 'DELETE' })
}

// ─── Documents ────────────────────────────────────────────────────────────────

export async function getDocuments(householdId: number, params?: Record<string, string>): Promise<Document[]> {
  const qs = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiFetch(`/households/${householdId}/documents${qs}`) as Promise<Document[]>
}

export async function createDocument(data: Partial<Document>): Promise<Document> {
  return apiFetch('/documents', { method: 'POST', body: JSON.stringify(data) }) as Promise<Document>
}

export async function deleteDocument(id: number): Promise<void> {
  await apiFetch(`/documents/${id}`, { method: 'DELETE' })
}

// ─── Warranties ───────────────────────────────────────────────────────────────

export async function getWarranties(householdId: number, params?: Record<string, string>): Promise<Warranty[]> {
  const qs = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiFetch(`/households/${householdId}/warranties${qs}`) as Promise<Warranty[]>
}

export async function createWarranty(data: Partial<Warranty>): Promise<Warranty> {
  return apiFetch('/warranties', { method: 'POST', body: JSON.stringify(data) }) as Promise<Warranty>
}

export async function updateWarranty(id: number, data: Partial<Warranty>): Promise<Warranty> {
  return apiFetch(`/warranties/${id}`, { method: 'PATCH', body: JSON.stringify(data) }) as Promise<Warranty>
}

export async function deleteWarranty(id: number): Promise<void> {
  await apiFetch(`/warranties/${id}`, { method: 'DELETE' })
}

// ─── Maintenance ──────────────────────────────────────────────────────────────

export async function getMaintenancePlans(householdId: number, params?: Record<string, string>): Promise<MaintenancePlan[]> {
  const qs = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiFetch(`/households/${householdId}/maintenance${qs}`) as Promise<MaintenancePlan[]>
}

export async function createMaintenancePlan(data: Partial<MaintenancePlan>): Promise<MaintenancePlan> {
  return apiFetch('/maintenance', { method: 'POST', body: JSON.stringify(data) }) as Promise<MaintenancePlan>
}

export async function updateMaintenancePlan(id: number, data: Partial<MaintenancePlan>): Promise<MaintenancePlan> {
  return apiFetch(`/maintenance/${id}`, { method: 'PATCH', body: JSON.stringify(data) }) as Promise<MaintenancePlan>
}

export async function completeMaintenance(planId: number, data: { notes?: string; cost?: number }): Promise<unknown> {
  return apiFetch(`/maintenance/${planId}/complete`, { method: 'POST', body: JSON.stringify(data) })
}

// ─── Tasks ────────────────────────────────────────────────────────────────────

export async function getTasks(householdId: number, params?: Record<string, string>): Promise<Task[]> {
  const qs = params ? '?' + new URLSearchParams(params).toString() : ''
  return apiFetch(`/households/${householdId}/tasks${qs}`) as Promise<Task[]>
}

export async function createTask(data: Partial<Task>): Promise<Task> {
  return apiFetch('/tasks', { method: 'POST', body: JSON.stringify(data) }) as Promise<Task>
}

export async function updateTask(id: number, data: Partial<Task>): Promise<Task> {
  return apiFetch(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }) as Promise<Task>
}

export async function completeTask(id: number): Promise<Task> {
  return apiFetch(`/tasks/${id}/complete`, { method: 'POST' }) as Promise<Task>
}

export async function deleteTask(id: number): Promise<void> {
  await apiFetch(`/tasks/${id}`, { method: 'DELETE' })
}

// ─── Subscriptions ────────────────────────────────────────────────────────────

export async function getSubscriptions(householdId: number): Promise<Subscription[]> {
  return apiFetch(`/households/${householdId}/subscriptions`) as Promise<Subscription[]>
}

export async function createSubscription(data: Partial<Subscription>): Promise<Subscription> {
  return apiFetch('/subscriptions', { method: 'POST', body: JSON.stringify(data) }) as Promise<Subscription>
}

export async function updateSubscription(id: number, data: Partial<Subscription>): Promise<Subscription> {
  return apiFetch(`/subscriptions/${id}`, { method: 'PATCH', body: JSON.stringify(data) }) as Promise<Subscription>
}

export async function deleteSubscription(id: number): Promise<void> {
  await apiFetch(`/subscriptions/${id}`, { method: 'DELETE' })
}

export async function getSubscriptionSummary(householdId: number): Promise<unknown> {
  return apiFetch(`/households/${householdId}/subscriptions/summary`)
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function getNotifications(householdId: number): Promise<Notification[]> {
  return apiFetch(`/households/${householdId}/notifications`) as Promise<Notification[]>
}

export async function getUnreadCount(householdId: number): Promise<number> {
  const result = await apiFetch(`/households/${householdId}/notifications/unread-count`)
  return (result as { count: number }).count
}

export async function markNotificationRead(id: number): Promise<void> {
  await apiFetch(`/notifications/${id}/read`, { method: 'POST' })
}

export async function markAllRead(householdId: number): Promise<void> {
  await apiFetch(`/households/${householdId}/notifications/read-all`, { method: 'POST' })
}

// ─── Search ───────────────────────────────────────────────────────────────────

export async function globalSearch(householdId: number, query: string): Promise<SearchResult[]> {
  return apiFetch(`/households/${householdId}/search?q=${encodeURIComponent(query)}`) as Promise<SearchResult[]>
}

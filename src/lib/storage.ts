export type StoredUser = {
  id: string
  email: string
  name?: string | null
}

const USER_KEY = 'simplyui:user'
let memoryUser: StoredUser | null = null

export function safeGetUser(): StoredUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(USER_KEY)
    if (!raw) return memoryUser
    const parsed = JSON.parse(raw) as StoredUser
    memoryUser = parsed
    return parsed
  } catch {
    return memoryUser
  }
}

export function safeSetUser(user: StoredUser): void {
  memoryUser = user
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    // Ignore SecurityError when storage is restricted (e.g. Safari strict/sandboxed context)
  }
}

export function safeClearUser(): void {
  memoryUser = null
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(USER_KEY)
  } catch {
    // Ignore SecurityError when storage is restricted
  }
}

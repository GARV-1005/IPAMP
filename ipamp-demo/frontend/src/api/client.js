
const BASE_URL = ''

// sessionStorage is per-tab: each tab can hold a different signed-in user.

export function saveToken(token) {
  sessionStorage.setItem('token', token)
}
export function getToken() {
  return sessionStorage.getItem('token')
}
export function clearToken() {
  sessionStorage.removeItem('token')
}

async function request(method, url, body = null) {
  const token = sessionStorage.getItem('token')

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const text = await res.text()

  let data
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    throw new Error('Invalid JSON response from server')
  }

  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`)
  }

  return data
}

export async function registerUser(username, email, password) {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, email, password }),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || 'Registration failed')
  }

  return data
}

export async function loginUser(username, password) {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || 'Login failed')
  }

  return data
}

export const getProfile = () =>
  request('GET', '/api/profile')

// Admin  → sees ALL projects
// Manager → sees only their own projects (owner_id = me)
// Employee → sees only projects where they have a task

export const getProjects = () =>
  request('GET', '/api/projects')

export const createProject = (data) =>
  request('POST', '/api/projects', data)

export const getProject = (id) =>
  request('GET', `/api/projects/${id}`)

export const updateProject = (id, data) =>
  request('PATCH', `/api/projects/${id}`, data)

export const deleteProject = (id) =>
  request('DELETE', `/api/projects/${id}`)

// ⚠️ assigned_to must be a user_id (number), NOT a username string
// Valid statuses: "pending", "in_progress", "done"

export const getMyTasks = () =>
  request('GET', '/api/tasks')

export const getProjectTasks = (pid) =>
  request('GET', `/api/projects/${pid}/tasks`)

export const createTask = (pid, data) =>
  request('POST', `/api/projects/${pid}/tasks`, data)

export const updateTask = (tid, data) =>
  request('PATCH', `/api/tasks/${tid}`, data)

export const deleteTask = (tid) =>
  request('DELETE', `/api/tasks/${tid}`)

export const getDocuments = (pid) =>
  request('GET', `/api/projects/${pid}/documents`)

// FormData, not JSON — the backend reads request.files["file"].
export async function uploadDocument(pid, file) {
  const token = getToken()
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`/api/projects/${pid}/documents`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Upload failed: ${res.status}`)
  return data
}

export async function downloadDocument(pid, doc) {
  const token = getToken()
  const res = await fetch(`/api/projects/${pid}/documents/${doc.id}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) throw new Error(`Download failed: ${res.status}`)

  const url = URL.createObjectURL(await res.blob())
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = doc.filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const getAdminDashboard = () =>
  request('GET', '/api/admin/dashboard')

export const getAdminUsers = () =>
  request('GET', '/api/admin/users')

export const getAdminUser = (id) =>
  request('GET', `/api/admin/users/${id}`)

export const searchAdminUsers = (q) =>
  request('GET', `/api/admin/search-users?q=${encodeURIComponent(q)}`)

export const searchAdminProjects = (q) =>
  request('GET', `/api/admin/search-projects?q=${encodeURIComponent(q)}`)

// Body: { roles: ["manager", "admin"] }  ← must be an ARRAY
export const updateUserRoles = (userId, roles) =>
  request('PATCH', `/api/admin/users/${userId}/roles`, { roles })

export const updateUserStatus = (userId, status) =>
  request('PATCH', `/api/admin/users/${userId}/status`, { status: status })
export const deleteUser = (id) =>
  request('DELETE', `/api/admin/users/${id}`)

// ⚠️ Backend restricts this to "super_admin" role only, not regular "admin"
export const getAuditLogs = () =>
  request('GET', '/api/admin/audit-logs')

export const runAttackLab = () =>
  request('POST', '/api/admin/attack-lab/run')

export const getLabEvents = (since = 0) =>
  request('GET', `/api/lab/events?since=${since}`)

export const getMode = () =>
  request('GET', '/api/lab/mode')

export const setMode = (mode) =>
  request('POST', '/api/lab/mode', { mode })

const configuredApiUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "/api/v1"
const normalizedApiUrl = configuredApiUrl.trim().replace(/\/+$/, "")
const API_BASE_URL = normalizedApiUrl.endsWith("/api/v1")
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api/v1`
let accessToken = null
let refreshInFlight = null

export class ApiError extends Error {
  constructor(status, code, message, details, options) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
    this.name = "ApiError"
    if (options?.cause) this.cause = options.cause
  }
}

async function fetchResponse(url, options, path) {
  try {
    return await fetch(url, options)
  } catch (cause) {
    console.warn("SecretLy API request returned no HTTP response", { path, reason: cause?.name || "NetworkError" })
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Не удалось связаться с Backend. Проверьте, что FastAPI запущен на 127.0.0.1:8000 и Frontend открыт на localhost:5173.",
      undefined,
      { cause },
    )
  }
}

async function parseSuccess(response) {
  if (response.status === 204) return null
  const body = await response.text()
  if (!body.trim()) return null
  try {
    return JSON.parse(body)
  } catch (cause) {
    throw new ApiError(response.status, "INVALID_RESPONSE", "Backend вернул ответ в неожиданном формате.", undefined, { cause })
  }
}

async function request(path, { method = "GET", body, auth = false, csrf = false, retry = true } = {}) {
  const headers = new Headers()
  if (body !== undefined) headers.set("Content-Type", "application/json")
  if (auth && accessToken) headers.set("Authorization", `Bearer ${accessToken}`)
  if (csrf) {
    const response = await fetchResponse(`${API_BASE_URL}/auth/csrf`, { credentials: "include" }, "/auth/csrf")
    if (!response.ok) throw await parseError(response)
    const bootstrap = await parseSuccess(response)
    if (!bootstrap?.csrf_token) throw new ApiError(500, "INVALID_RESPONSE", "Backend не вернул CSRF-токен.")
    headers.set("X-CSRF-Token", bootstrap.csrf_token)
  }

  let response = await fetchResponse(`${API_BASE_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  }, path)
  if (response.status === 401 && auth && retry && path !== "/auth/refresh") {
    try {
      await refreshAccessToken()
    } catch (error) {
      accessToken = null
      throw error
    }
    headers.set("Authorization", `Bearer ${accessToken}`)
    response = await fetchResponse(`${API_BASE_URL}${path}`, { method, headers, credentials: "include", ...(body !== undefined ? { body: JSON.stringify(body) } : {}) }, path)
  }
  if (!response.ok) throw await parseError(response)
  return parseSuccess(response)
}

async function parseError(response) {
  let payload = {}
  try { payload = await response.json() } catch { /* Empty/non-JSON error response. */ }
  const error = payload.error || {}
  const detail = typeof payload.detail === "string" ? payload.detail : ""
  const code = error.code || detail || "REQUEST_FAILED"
  const messages = {
    NETWORK_ERROR: "Не удалось связаться с Backend. Проверьте адрес сервера и настройки соединения.",
    INVALID_RESPONSE: "Backend вернул ответ в неожиданном формате.",
    EMAIL_EXISTS: "Аккаунт с такой почтой уже существует.",
    INVALID_CREDENTIALS: "Проверьте почту и пароль.",
    SESSION_INVALID: "Сессия завершилась. Войдите снова.",
    UNAUTHENTICATED: "Войдите, чтобы продолжить.",
    CSRF_INVALID: "Не удалось подтвердить запрос. Обновите страницу и попробуйте снова.",
    VALIDATION_ERROR: "Проверьте введённые данные.",
    NOT_FOUND: "Запрошенная запись не найдена или недоступна.",
    FORBIDDEN: "У вас нет прав для этого действия.",
    GROUP_LOCKED: "Изменения недоступны после жеребьёвки.",
    GROUP_SIZE_LIMIT: "В группе достигнут лимит участников.",
    GROUP_NOT_READY: "Для жеребьёвки нужно не менее трёх участников.",
    DRAW_ALREADY_EXISTS: "Жеребьёвка уже проведена.",
    DRAW_NOT_POSSIBLE: "Для текущих ограничений невозможно составить жеребьёвку.",
    SELF_EXCLUSION: "Нельзя исключить себя из списка получателей.",
    INVALID_EXCLUSION: "Выберите участника этой группы.",
    EMPTY_MESSAGE: "Введите текст сообщения.",
  }
  const validation = payload.detail?.[0]?.msg
  const statusMessages = {
    400: "Проверьте данные запроса и попробуйте снова.",
    401: "Сессия завершилась. Войдите снова.",
    403: "Запрос не прошёл проверку безопасности или у вас нет доступа.",
    422: "Проверьте введённые данные.",
    500: "На сервере произошла ошибка. Попробуйте позже.",
  }
  return new ApiError(response.status, code, messages[code] || validation || statusMessages[response.status] || error.message || "Не удалось выполнить запрос. Попробуйте позже.", error.details)
}

async function refreshAccessToken() {
  if (!refreshInFlight) {
    refreshInFlight = request("/auth/refresh", { method: "POST", csrf: true, retry: false })
      .then((session) => { accessToken = session.access_token; return session })
      .finally(() => { refreshInFlight = null })
  }
  return refreshInFlight
}

export async function signIn(email, password) {
  const session = await request("/auth/login", { method: "POST", body: { email, password } })
  accessToken = session.access_token
  rememberRealMode()
  return session.user
}

export async function signUp({ email, password, displayName }) {
  const session = await request("/auth/register", { method: "POST", body: { email, password, display_name: displayName } })
  accessToken = session.access_token
  rememberRealMode()
  return session.user
}

function rememberRealMode() {
  try { window.localStorage.setItem("secretly-auth-mode", "real") } catch { /* Session still works in this tab. */ }
}

export async function getCurrentUser() {
  if (!accessToken) await refreshAccessToken()
  try {
    return await request("/auth/me", { auth: true })
  } catch (error) {
    if (error.status === 401) accessToken = null
    throw error
  }
}

export async function signOut() {
  try {
    await request("/auth/logout", { method: "POST", csrf: true, retry: false })
    try { window.localStorage.removeItem("secretly-auth-mode") } catch { /* Storage may be disabled. */ }
  }
  finally { accessToken = null }
}

export const api = {
  health: () => request("/health"),
  healthReady: () => request("/health/ready"),
  listGroups: () => request("/groups", { auth: true }),
  getGroup: (groupId) => request(`/groups/${encodeURIComponent(groupId)}`, { auth: true }),
  createGroup: (data) => request("/groups", { method: "POST", body: data, auth: true }),
  updateGroup: (groupId, data) => request(`/groups/${encodeURIComponent(groupId)}`, { method: "PATCH", body: data, auth: true }),
  listMembers: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/members`, { auth: true }),
  createInvite: (groupId, data = {}) => request(`/groups/${encodeURIComponent(groupId)}/invite`, { method: "POST", body: data, auth: true }),
  joinGroup: (groupId, token) => request(`/groups/${encodeURIComponent(groupId)}/join`, { method: "POST", body: { token }, auth: true }),
  getWishlist: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/wishlist`, { auth: true }),
  addWishlistItem: (groupId, data) => request(`/groups/${encodeURIComponent(groupId)}/wishlist`, { method: "POST", body: data, auth: true }),
  updateWishlistItem: (itemId, data) => request(`/wishlist/${encodeURIComponent(itemId)}`, { method: "PATCH", body: data, auth: true }),
  deleteWishlistItem: (itemId) => request(`/wishlist/${encodeURIComponent(itemId)}`, { method: "DELETE", auth: true }),
  getExclusions: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/exclusions`, { auth: true }),
  setExclusions: (groupId, receiverUserIds) => request(`/groups/${encodeURIComponent(groupId)}/exclusions`, { method: "PUT", body: { receiver_user_ids: receiverUserIds }, auth: true }),
  runDraw: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/draw`, { method: "POST", auth: true }),
  getDrawStatus: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/draw/status`, { auth: true }),
  getMyAssignment: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/draw/my-assignment`, { auth: true }),
  listConversations: () => request("/conversations", { auth: true }),
  getMessages: (conversationId, { limit = 50, before } = {}) => {
    const query = new URLSearchParams({ limit: String(limit) })
    if (before) query.set("before", before)
    return request(`/conversations/${encodeURIComponent(conversationId)}/messages?${query}`, { auth: true })
  },
  sendMessage: (conversationId, body) => request(`/conversations/${encodeURIComponent(conversationId)}/messages`, { method: "POST", body: { body }, auth: true }),
  getGiftStatus: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/gift/status`, { auth: true }),
  markGiftPurchased: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/gift/purchased`, { method: "POST", auth: true }),
  markGiftReceived: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/gift/received`, { method: "POST", auth: true }),
  getGroupProgress: (groupId) => request(`/groups/${encodeURIComponent(groupId)}/progress`, { auth: true }),
}

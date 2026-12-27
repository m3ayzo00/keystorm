/**
 * The only place that talks to the network.
 *
 * Login works with a cookie that JavaScript cannot read. For every change we send a second
 * value, the CSRF token, which proves that the request comes from our own page.
 */

export class ApiError extends Error {
  /** 0 means that the server could not be reached. */
  readonly status: number
  readonly code: string | undefined
  readonly fields: Record<string, string[]>

  constructor(status: number, message: string, body?: { code?: string; errors?: Record<string, string[]> }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = body?.code
    this.fields = body?.errors ?? {}
  }
}

type QueryValue = string | number | boolean | undefined

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, QueryValue>
  signal?: AbortSignal
  /** Set for everything that depends on the visitor: cart, account, orders. */
  session?: boolean
}

function csrfToken(): string | undefined {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie && decodeURIComponent(cookie.slice('XSRF-TOKEN='.length))
}

let sessionRequest: Promise<unknown> | null = null

/** Starts one session on the first visit, also when several parts of the page ask at once. */
function startSession(): Promise<unknown> {
  sessionRequest ??= fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' }).finally(() => {
    sessionRequest = null
  })
  return sessionRequest
}

async function send(path: string, { method = 'GET', body, query = {}, signal }: Options): Promise<Response> {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(name, String(value))
  }
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-XSRF-TOKEN'] = csrfToken() ?? ''

  return fetch(`/api${path}${params.size > 0 ? `?${params}` : ''}`, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })
}

export async function request<T>(path: string, options: Options = {}): Promise<T> {
  let response: Response
  try {
    if (options.session && !csrfToken()) await startSession()
    response = await send(path, options)

    // 419: the CSRF token is too old. Get a new one and try once more.
    if (response.status === 419) {
      await startSession()
      response = await send(path, options)
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'We cannot reach the shop. Check your connection and try again.')
  }

  const body = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, errorMessage(response.status, body?.message), body)

  return body as T
}

function errorMessage(status: number, message?: string): string {
  if (status === 401) return 'Your session has ended. Log in again to continue.'
  if (status === 429) return 'That was a bit fast. Wait a minute and try again.'
  if (status >= 500 || !message) return 'Something went wrong on our side. Please try again.'
  return message
}

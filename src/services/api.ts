const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

type ApiResponse<T> = { data: T; pesan: string }

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  return callApi<T>(path, options, sessionStorage.getItem('dolan-token'))
}

export async function arenaApi<T>(path: string, options: RequestInit = {}): Promise<T> {
  return callApi<T>(path, options, sessionStorage.getItem('dolan-arena-token'))
}

async function callApi<T>(path: string, options: RequestInit, token: string | null): Promise<T> {
  const response = await fetch(`${BASE_URL}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const result = (await response.json()) as ApiResponse<T>
  if (!response.ok) throw new Error(result.pesan || 'Permintaan API gagal')
  return result.data
}

export const apiUrl = BASE_URL

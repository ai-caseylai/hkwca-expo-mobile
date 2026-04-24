import { SUPABASE_ANON_KEY, SUPABASE_FUNCTIONS_URL, SUPABASE_REST_URL } from '../constants/supabase';
import { getAccessToken } from './authToken';

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function buildHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    ...(extra || {}),
  };

  const token = getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  return headers;
}

export async function functionsFetch<T>(
  path: string,
  options?: { method?: string; body?: unknown; headers?: Record<string, string> }
): Promise<T> {
  const url = `${SUPABASE_FUNCTIONS_URL}${path.startsWith('/') ? '' : '/'}${path}`;

  const res = await fetch(url, {
    method: options?.method || 'GET',
    headers: buildHeaders(options?.headers),
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data?.error || data?.message || `HTTP ${res.status}`, res.status);
  }

  return data as T;
}

export async function restFetch<T>(
  pathAndQuery: string,
  options?: { method?: string; body?: unknown; headers?: Record<string, string> }
): Promise<T> {
  const url = `${SUPABASE_REST_URL}${pathAndQuery.startsWith('/') ? '' : '/'}${pathAndQuery}`;

  const res = await fetch(url, {
    method: options?.method || 'GET',
    headers: buildHeaders(options?.headers),
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(text);
      message = parsed?.message || parsed?.error || message;
      
      // 检测 JWT 过期错误
      if (message.includes('JWT') && (message.includes('expired') || message.includes('Expired'))) {
        throw new ApiError('登入憑證已過期，請重新登入', 401);
      }
    } catch (e) {
      if (e instanceof ApiError) throw e;
      // ignore parse errors
    }
    throw new ApiError(message, res.status);
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    // Some endpoints may return empty response.
    return undefined as T;
  }
}

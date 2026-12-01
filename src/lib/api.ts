import { API_BASE_URL, REQUEST_TIMEOUT_MS, STORAGE_KEYS } from '../constants/config';
import { getSecureItem } from './storage';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  auth?: boolean;
};

/**
 * Single entry point for talking to the Aido Care backend.
 * Adds the bearer token, a timeout, and turns API errors into readable messages.
 */
export async function apiRequest<T = any>(path: string, { method = 'GET', body, token, auth = true }: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const bearer = token ?? (auth ? await getSecureItem(STORAGE_KEYS.TOKEN) : null);
  if (bearer) headers.Authorization = `Bearer ${bearer}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error: any) {
    clearTimeout(timeout);
    if (error?.name === 'AbortError') {
      throw new ApiError('The server took too long to respond. Check your connection and try again.', 0, 'TIMEOUT');
    }
    throw new ApiError('Can’t reach Aido Care right now. Check your internet connection and try again.', 0, 'NETWORK');
  }
  clearTimeout(timeout);

  let data: any = {};
  try {
    data = await response.json();
  } catch {
    // Some responses have no JSON body.
  }

  if (!response.ok) {
    const message = data?.error?.message || data?.message || `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, data?.error?.code);
  }

  return data as T;
}

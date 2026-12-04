// In-memory session token fallback (never stored in localStorage or sessionStorage)
let visitorBearerToken = '';
let ownerBearerToken = '';

export function setVisitorBearerToken(token: string): void {
  visitorBearerToken = token;
}

export function setOwnerBearerToken(token: string): void {
  ownerBearerToken = token;
}

export interface ApiError extends Error {
  status: number;
  data?: Record<string, unknown>;
}

export async function apiRequest<T>(
  url: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    authScope?: 'none' | 'visitor' | 'owner';
    isFormData?: boolean;
  } = {}
): Promise<T> {
  const { method = 'GET', body, authScope = 'none', isFormData = false } = options;
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (authScope === 'visitor' && visitorBearerToken) {
    headers.Authorization = `Bearer ${visitorBearerToken}`;
  } else if (authScope === 'owner' && ownerBearerToken) {
    headers.Authorization = `Bearer ${ownerBearerToken}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    credentials: 'include',
    body: body === undefined ? undefined : isFormData ? (body as BodyInit) : JSON.stringify(body),
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const err = new Error(
      typeof data === 'object' && data && 'error' in data ? String((data as Record<string, unknown>).error) : 'Request failed'
    ) as ApiError;
    err.status = res.status;
    if (typeof data === 'object' && data) {
      err.data = data as Record<string, unknown>;
    }
    throw err;
  }

  return data as T;
}

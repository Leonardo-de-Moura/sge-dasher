import type { ApiResponse } from '../types/common';
import { tokenStore } from './tokenStore';
import { handleMockRequest } from './mockAdapter';

export class ApiError extends Error {
  errors: string[];
  statusCode: number;

  constructor(message: string, errors: string[] = [], statusCode = 400) {
    super(message);
    this.name = 'ApiError';
    this.errors = errors;
    this.statusCode = statusCode;
  }
}

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_BASE_URL ||
  '/api'
).replace(/\/$/, '');

export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK === 'true';

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        tokenStore.clear();
        return null;
      }
      const payload = (await response.json()) as ApiResponse<{ token?: string }>;
      const nextToken = payload?.data?.token ?? null;
      if (nextToken) {
        tokenStore.set(nextToken);
        return nextToken;
      }
      tokenStore.clear();
      return null;
    } catch {
      tokenStore.clear();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function buildUrl(endpoint: string): string {
  const clean = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${clean}`;
}

export async function httpRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  allowRefresh = true
): Promise<T> {
  if (USE_MOCK_API) {
    try {
      return await handleMockRequest<T>(endpoint, options);
    } catch (err: unknown) {
      const e = err as { message?: string; errors?: string[]; statusCode?: number };
      throw new ApiError(e.message || 'Erro no adaptador mock', e.errors || [], e.statusCode || 400);
    }
  }

  const token = tokenStore.get();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const isAuthEndpoint =
    endpoint.startsWith('/auth/login') ||
    endpoint.startsWith('/auth/refresh') ||
    endpoint.startsWith('/auth/admin-bootstrap');

  let response: Response;
  try {
    response = await fetch(buildUrl(endpoint), {
      ...options,
      credentials: 'include',
      headers,
    });
  } catch (err) {
    throw new ApiError(
      (err as Error).message || 'Falha ao conectar com o servidor',
      [],
      500
    );
  }

  if (response.status === 401 && allowRefresh && !isAuthEndpoint) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return httpRequest<T>(endpoint, options, false);
    }
    window.dispatchEvent(new CustomEvent('sge_unauthorized'));
  } else if (response.status === 401 && !isAuthEndpoint) {
    tokenStore.clear();
    window.dispatchEvent(new CustomEvent('sge_unauthorized'));
  }

  if (response.status === 403) {
    const payload = (await response.json().catch(() => null)) as ApiResponse<unknown> | null;
    const msg =
      payload?.message || 'Você não possui permissão para realizar esta ação.';
    window.dispatchEvent(new CustomEvent('sge_forbidden', { detail: { message: msg } }));
    throw new ApiError(msg, payload?.errors || [msg], 403);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (!response.ok) {
      throw new ApiError(`Erro HTTP ${response.status}: ${response.statusText}`, [], response.status);
    }
    return (await response.text()) as unknown as T;
  }

  const data = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !data.success) {
    const errMsg =
      data.message ||
      (data.errors && data.errors.length > 0 ? data.errors[0] : 'Erro na requisição');
    throw new ApiError(errMsg, data.errors || [], response.status);
  }

  return data.data;
}

export async function httpDownloadBlob(
  endpoint: string,
  filename: string,
  expectedContentTypes: string[] = ['application/pdf']
): Promise<void> {
  if (USE_MOCK_API) {
    if (endpoint.includes('/events/dashboard/export')) {
      const csv = '\uFEFFTítulo;Categoria;Situação\nEvento demonstrativo;Congresso;Aberto';
      const blob = new Blob([csv], {
        type: endpoint.includes('format=csv')
          ? 'text/csv;charset=utf-8'
          : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      triggerBlobDownload(blob, filename);
      return;
    }

    const content = `SGE-IFCE Certificado Digital\nArquivo: ${filename}`;
    const blob = new Blob([content], { type: 'application/pdf' });
    triggerBlobDownload(blob, filename);
    return;
  }

  const doFetch = async (): Promise<Response> => {
    const token = tokenStore.get();
    return fetch(buildUrl(endpoint), {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  };

  let response = await doFetch();
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      response = await doFetch();
    } else {
      window.dispatchEvent(new CustomEvent('sge_unauthorized'));
    }
  }

  if (response.status === 403) {
    throw new ApiError('Você não tem permissão para baixar este documento.', [], 403);
  }

  if (!response.ok) {
    throw new ApiError(`Falha ao baixar o arquivo (HTTP ${response.status}).`, [], response.status);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!expectedContentTypes.some((expected) => contentType.toLowerCase().includes(expected))) {
    throw new ApiError('O servidor retornou um formato de arquivo inesperado.', [], 422);
  }

  const blob = await response.blob();
  triggerBlobDownload(blob, filename);
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

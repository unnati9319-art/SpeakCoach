const DEFAULT_PROD_API = 'https://fluent-ai-1efi.onrender.com';
const DEFAULT_DEV_API = 'http://localhost:5000';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? DEFAULT_DEV_API : DEFAULT_PROD_API)
).replace(/\/+$/, '');

/**
 * Build a full backend API URL from an endpoint path.
 */
export function apiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

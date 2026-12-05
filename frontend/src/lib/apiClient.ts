export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured !== 'string') return '';
  return configured.trim().replace(/\/+$/, '');
}

export function buildApiUrl(endpointPath: string): string {
  const normalized = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalized}` : normalized;
}

export type ProductStatus = 'draft' | 'published' | 'archived';
export type ProductInput = {
  name: string;
  description: string | null;
  price_cents: number;
  image_url: string | null;
  status: ProductStatus;
};
export type Product = ProductInput & { id: number; created_at: string; updated_at: string };
export type ProductPage = { data: Product[]; pagination: { page: number; limit: number; total: number } };

export class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export async function api<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch('/api/v1' + endpoint, {
    ...options,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  if (response.status === 204) return undefined as T;
  const json = await response.json().catch(() => null);
  if (!response.ok || !json) {
    const detail = json?.error?.details?.[0]?.message;
    throw new ApiError(response.status, detail ?? json?.error?.message ?? 'Não foi possível concluir a solicitação.');
  }
  return json as T;
}

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export function formatPrice(cents: number) {
  const whole = Math.trunc(cents / 100);
  const fraction = String(cents % 100).padStart(2, '0');
  return reais.formatToParts(whole).map(part => part.type === 'fraction' ? fraction : part.value).join('');
}

export const productStatuses: Record<ProductStatus, string> = {
  draft: 'Rascunho',
  published: 'Publicado',
  archived: 'Arquivado',
};

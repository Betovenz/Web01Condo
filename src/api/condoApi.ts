import type { CondoFormData, CondoListing } from '../types/condo';

export interface ListingFilters {
  type?: 'all' | 'sale' | 'rent';
  q?: string;
  minPrice?: string;
  maxPrice?: string;
  bedrooms?: string;
  zone?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc';
}

export async function fetchListings(filters: ListingFilters = {}): Promise<CondoListing[]> {
  const params = new URLSearchParams();
  if (filters.type && filters.type !== 'all') params.set('type', filters.type);
  if (filters.q) params.set('q', filters.q);
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  if (filters.bedrooms && filters.bedrooms !== 'all') params.set('bedrooms', filters.bedrooms);
  if (filters.zone && filters.zone !== 'all') params.set('zone', filters.zone);
  if (filters.sort) params.set('sort', filters.sort);

  const query = params.toString();
  const res = await fetch(`/api/listings${query ? `?${query}` : ''}`);
  if (!res.ok) {
    throw new Error('ไม่สามารถโหลดรายการคอนโดได้');
  }
  return res.json();
}

export async function createListing(
  data: CondoFormData & { ownerToken: string }
): Promise<CondoListing> {
  const res = await fetch('/api/listings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'ไม่สามารถสร้างประกาศได้');
  }
  return res.json();
}

export async function updateListing(
  id: string,
  data: Partial<CondoListing>
): Promise<CondoListing> {
  const res = await fetch(`/api/listings/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'ไม่สามารถอัปเดตประกาศได้');
  }
  return res.json();
}

export async function deleteListing(id: string): Promise<void> {
  const res = await fetch(`/api/listings/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'ไม่สามารถลบประกาศได้');
  }
}

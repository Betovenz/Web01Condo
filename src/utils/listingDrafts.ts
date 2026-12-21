import type { CondoListing, ListingType } from '../types/condo';
import { ZONE_OPTIONS } from '../types/condo';

export interface ListingFields {
  type: ListingType;
  title: string;
  projectName: string;
  price: string;
  areaSqm: string;
  bedrooms: string;
  bathrooms: string;
  floor: string;
  zone: string;
  nearStation: string;
  address: string;
  description: string;
  amenities: string[];
  images: string[];
  contactName: string;
  contactPhone: string;
  contactLine: string;
}

export interface ListingDraft {
  id: string;
  sellerId: string;
  listingId?: string;
  fields: ListingFields;
  savedAt: string;
}

export const listingDraftId = (sellerId: string, listingId?: string) => JSON.stringify([sellerId, listingId ?? null]);

export function getListingFields(listing?: CondoListing | null): ListingFields {
  return {
    type: listing?.type ?? 'sale', title: listing?.title ?? '', projectName: listing?.projectName ?? '',
    price: listing ? String(listing.price) : '', areaSqm: listing ? String(listing.areaSqm) : '30',
    bedrooms: String(listing?.bedrooms ?? 1), bathrooms: String(listing?.bathrooms ?? 1), floor: String(listing?.floor ?? 10),
    zone: listing?.zone ?? ZONE_OPTIONS[0], nearStation: listing?.nearStation ?? '', address: listing?.address ?? '',
    description: listing?.description ?? '', amenities: listing?.amenities ?? [], images: listing?.images ?? [],
    contactName: listing?.contact.name ?? '', contactPhone: listing?.contact.phone ?? '', contactLine: listing?.contact.lineId ?? '',
  };
}

function openDraftStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('condohub-listing-drafts', 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore('drafts', { keyPath: 'id' });
      store.createIndex('sellerId', 'sellerId');
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function draftTransaction<T>(mode: IDBTransactionMode, execute: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await openDraftStore();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction('drafts', mode);
      const request = execute(transaction.objectStore('drafts'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally {
    database.close();
  }
}

export function readListingDrafts(sellerId: string): Promise<ListingDraft[]> {
  return draftTransaction('readonly', (store) => store.index('sellerId').getAll(sellerId));
}

export function saveListingDraft(draft: ListingDraft) {
  return draftTransaction('readwrite', (store) => store.put(draft));
}

export function removeListingDraft(id: string) {
  return draftTransaction('readwrite', (store) => store.delete(id));
}

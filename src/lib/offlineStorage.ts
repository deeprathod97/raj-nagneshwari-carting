import { Party, CartEntry, Payment } from './supabase';

const STORAGE_KEYS = {
  PARTIES: 'jay_nagneshwari_parties',
  CART_ENTRIES: 'jay_nagneshwari_entries',
  PAYMENTS: 'jay_nagneshwari_payments',
  PENDING_SYNC: 'jay_nagneshwari_pending_sync',
  LAST_SYNC: 'jay_nagneshwari_last_sync'
};

export interface PendingSync {
  id: string;
  type: 'party' | 'entry' | 'payment';
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: number;
}

export const offlineStorage = {
  saveParties: (parties: Party[]) => {
    localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(parties));
  },

  getParties: (): Party[] => {
    const data = localStorage.getItem(STORAGE_KEYS.PARTIES);
    return data ? JSON.parse(data) : [];
  },

  saveEntries: (entries: CartEntry[]) => {
    localStorage.setItem(STORAGE_KEYS.CART_ENTRIES, JSON.stringify(entries));
  },

  getEntries: (): CartEntry[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CART_ENTRIES);
    return data ? JSON.parse(data) : [];
  },

  savePayments: (payments: Payment[]) => {
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
  },

  getPayments: (): Payment[] => {
    const data = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
    return data ? JSON.parse(data) : [];
  },

  addPendingSync: (sync: Omit<PendingSync, 'id' | 'timestamp'>) => {
    const pending = offlineStorage.getPendingSync();
    const newSync: PendingSync = {
      ...sync,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    pending.push(newSync);
    localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, JSON.stringify(pending));
    return newSync;
  },

  getPendingSync: (): PendingSync[] => {
    const data = localStorage.getItem(STORAGE_KEYS.PENDING_SYNC);
    return data ? JSON.parse(data) : [];
  },

  clearPendingSync: () => {
    localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, JSON.stringify([]));
  },

  removePendingSync: (id: string) => {
    const pending = offlineStorage.getPendingSync();
    const filtered = pending.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.PENDING_SYNC, JSON.stringify(filtered));
  },

  setLastSync: (timestamp: number) => {
    localStorage.setItem(STORAGE_KEYS.LAST_SYNC, timestamp.toString());
  },

  getLastSync: (): number => {
    const data = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
    return data ? parseInt(data) : 0;
  },

  isOnline: (): boolean => {
    return navigator.onLine;
  }
};

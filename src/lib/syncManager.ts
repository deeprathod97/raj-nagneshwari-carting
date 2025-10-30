import { supabase } from './supabase';
import { offlineStorage, PendingSync } from './offlineStorage';

export class SyncManager {
  static async syncAll() {
    if (!offlineStorage.isOnline()) {
      console.log('Offline - sync skipped');
      return false;
    }

    try {
      await SyncManager.pullFromServer();
      await SyncManager.pushToServer();
      offlineStorage.setLastSync(Date.now());
      return true;
    } catch (error) {
      console.error('Sync failed:', error);
      return false;
    }
  }

  static async pullFromServer() {
    const { data: parties } = await supabase.from('parties').select('*');
    if (parties) offlineStorage.saveParties(parties);

    const { data: entries } = await supabase.from('cart_entries').select('*');
    if (entries) offlineStorage.saveEntries(entries);

    const { data: payments } = await supabase.from('payments').select('*');
    if (payments) offlineStorage.savePayments(payments);
  }

  static async pushToServer() {
    const pending = offlineStorage.getPendingSync();

    for (const sync of pending) {
      try {
        await SyncManager.processPendingSync(sync);
        offlineStorage.removePendingSync(sync.id);
      } catch (error) {
        console.error('Failed to sync:', sync, error);
      }
    }
  }

  static async processPendingSync(sync: PendingSync) {
    const table = sync.type === 'party' ? 'parties'
                : sync.type === 'entry' ? 'cart_entries'
                : 'payments';

    switch (sync.action) {
      case 'create':
        await supabase.from(table).insert([sync.data]);
        break;
      case 'update':
        await supabase.from(table).update(sync.data).eq('id', sync.data.id);
        break;
      case 'delete':
        await supabase.from(table).delete().eq('id', sync.data.id);
        break;
    }
  }

  static startAutoSync(intervalMs: number = 30000) {
    setInterval(() => {
      if (offlineStorage.isOnline()) {
        SyncManager.syncAll();
      }
    }, intervalMs);

    window.addEventListener('online', () => {
      console.log('Back online - syncing...');
      SyncManager.syncAll();
    });
  }
}

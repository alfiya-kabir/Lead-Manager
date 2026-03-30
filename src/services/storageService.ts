// Unified Storage Service - Universal Lead Management Platform
// Centralized service for data persistence and storage operations

export interface StorageOptions {
  encrypt?: boolean;
  compress?: boolean;
  expiresAt?: Date;
}

export interface StoredItem<T> {
  data: T;
  timestamp: number;
  expiresAt?: number;
  encrypted?: boolean;
  compressed?: boolean;
}

class StorageService {
  private readonly prefix = 'universal_leads_';

  // Get item from localStorage with automatic parsing and validation
  get<T>(key: string, defaultValue?: T): T | null {
    try {
      const fullKey = this.getFullKey(key);
      const rawValue = localStorage.getItem(fullKey);
      
      if (!rawValue) {
        return defaultValue || null;
      }

      const storedItem: StoredItem<T> = JSON.parse(rawValue);

      // Check if item has expired
      if (storedItem.expiresAt && Date.now() > storedItem.expiresAt) {
        this.remove(key);
        return defaultValue || null;
      }

      // TODO: Implement decryption if needed
      // TODO: Implement decompression if needed

      return storedItem.data;
    } catch (error) {
      console.error(`Error getting item from storage: ${key}`, error);
      return defaultValue || null;
    }
  }

  // Set item in localStorage with options
  set<T>(key: string, value: T, options?: StorageOptions): boolean {
    try {
      const fullKey = this.getFullKey(key);
      
      const storedItem: StoredItem<T> = {
        data: value,
        timestamp: Date.now(),
        expiresAt: options?.expiresAt?.getTime(),
        encrypted: options?.encrypt,
        compressed: options?.compress
      };

      // TODO: Implement encryption if needed
      // TODO: Implement compression if needed

      const serialized = JSON.stringify(storedItem);
      
      // Check storage quota
      if (!this.hasStorageSpace(serialized.length)) {
        console.warn('Storage quota exceeded, attempting cleanup');
        this.cleanup();
        
        if (!this.hasStorageSpace(serialized.length)) {
          throw new Error('Insufficient storage space');
        }
      }

      localStorage.setItem(fullKey, serialized);
      return true;
    } catch (error) {
      console.error(`Error setting item in storage: ${key}`, error);
      return false;
    }
  }

  // Remove item from localStorage
  remove(key: string): boolean {
    try {
      const fullKey = this.getFullKey(key);
      localStorage.removeItem(fullKey);
      return true;
    } catch (error) {
      console.error(`Error removing item from storage: ${key}`, error);
      return false;
    }
  }

  // Check if key exists in localStorage
  has(key: string): boolean {
    try {
      const fullKey = this.getFullKey(key);
      return localStorage.getItem(fullKey) !== null;
    } catch (error) {
      console.error(`Error checking item existence: ${key}`, error);
      return false;
    }
  }

  // Get all keys with the app prefix
  getKeys(): string[] {
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          keys.push(key.substring(this.prefix.length));
        }
      }
      return keys;
    } catch (error) {
      console.error('Error getting storage keys', error);
      return [];
    }
  }

  // Clear all app data from localStorage
  clear(): boolean {
    try {
      const keys = this.getKeys();
      keys.forEach(key => this.remove(key));
      return true;
    } catch (error) {
      console.error('Error clearing storage', error);
      return false;
    }
  }

  // Get storage usage information
  getStorageInfo(): {
    used: number;
    available: number;
    total: number;
    usagePercentage: number;
    itemCount: number;
  } {
    try {
      let used = 0;
      const keys = this.getKeys();
      
      keys.forEach(key => {
        const fullKey = this.getFullKey(key);
        const value = localStorage.getItem(fullKey);
        if (value) {
          used += value.length;
        }
      });

      // Estimate total localStorage capacity (usually 5-10MB)
      const total = 5 * 1024 * 1024; // 5MB estimate
      const available = total - used;
      const usagePercentage = (used / total) * 100;

      return {
        used,
        available,
        total,
        usagePercentage,
        itemCount: keys.length
      };
    } catch (error) {
      console.error('Error getting storage info', error);
      return {
        used: 0,
        available: 0,
        total: 0,
        usagePercentage: 0,
        itemCount: 0
      };
    }
  }

  // Cleanup expired items and perform storage optimization
  cleanup(): void {
    try {
      const keys = this.getKeys();
      let cleanedCount = 0;

      keys.forEach(key => {
        try {
          const fullKey = this.getFullKey(key);
          const rawValue = localStorage.getItem(fullKey);
          
          if (rawValue) {
            const storedItem: StoredItem<any> = JSON.parse(rawValue);
            
            // Remove expired items
            if (storedItem.expiresAt && Date.now() > storedItem.expiresAt) {
              localStorage.removeItem(fullKey);
              cleanedCount++;
            }
          }
        } catch (error) {
          // Remove corrupted items
          console.warn(`Removing corrupted storage item: ${key}`, error);
          this.remove(key);
          cleanedCount++;
        }
      });

      console.log(`Storage cleanup completed. Removed ${cleanedCount} items.`);
    } catch (error) {
      console.error('Error during storage cleanup', error);
    }
  }

  // Backup data to a JSON file
  backup(): string {
    try {
      const keys = this.getKeys();
      const backup: Record<string, any> = {};

      keys.forEach(key => {
        const value = this.get(key);
        if (value !== null) {
          backup[key] = value;
        }
      });

      return JSON.stringify({
        timestamp: new Date().toISOString(),
        version: '1.0',
        data: backup
      }, null, 2);
    } catch (error) {
      console.error('Error creating backup', error);
      throw new Error('Failed to create backup');
    }
  }

  // Restore data from backup
  restore(backupData: string): boolean {
    try {
      const backup = JSON.parse(backupData);
      
      if (!backup.data || typeof backup.data !== 'object') {
        throw new Error('Invalid backup format');
      }

      // Clear existing data
      this.clear();

      // Restore data
      Object.entries(backup.data).forEach(([key, value]) => {
        this.set(key, value);
      });

      console.log('Data restored successfully from backup');
      return true;
    } catch (error) {
      console.error('Error restoring backup', error);
      return false;
    }
  }

  // Export specific data type
  export<T>(keys: string[]): Record<string, T> {
    try {
      const exportData: Record<string, T> = {};
      
      keys.forEach(key => {
        const value = this.get<T>(key);
        if (value !== null) {
          exportData[key] = value;
        }
      });

      return exportData;
    } catch (error) {
      console.error('Error exporting data', error);
      return {};
    }
  }

  // Import specific data type
  import<T>(data: Record<string, T>, overwrite = false): boolean {
    try {
      Object.entries(data).forEach(([key, value]) => {
        if (overwrite || !this.has(key)) {
          this.set(key, value);
        }
      });

      return true;
    } catch (error) {
      console.error('Error importing data', error);
      return false;
    }
  }

  // Set item with TTL (time to live) in seconds
  setWithTTL<T>(key: string, value: T, ttlSeconds: number): boolean {
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    return this.set(key, value, { expiresAt });
  }

  // Get remaining TTL for an item in seconds
  getTTL(key: string): number | null {
    try {
      const fullKey = this.getFullKey(key);
      const rawValue = localStorage.getItem(fullKey);
      
      if (!rawValue) {
        return null;
      }

      const storedItem: StoredItem<any> = JSON.parse(rawValue);
      
      if (!storedItem.expiresAt) {
        return null; // No expiration set
      }

      const remainingMs = storedItem.expiresAt - Date.now();
      return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
    } catch (error) {
      console.error(`Error getting TTL for: ${key}`, error);
      return null;
    }
  }

  // Private helper methods
  private getFullKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  private hasStorageSpace(bytesNeeded: number): boolean {
    try {
      const storageInfo = this.getStorageInfo();
      return storageInfo.available >= bytesNeeded;
    } catch (error) {
      return false;
    }
  }
}

// Create singleton instance
export const storageService = new StorageService();

// Convenience methods for common data types
export const storage = {
  // Forms data
  forms: {
    get: () => storageService.get('forms_data', []),
    set: (forms: any[]) => storageService.set('forms_data', forms),
    clear: () => storageService.remove('forms_data')
  },

  // Form submissions
  submissions: {
    get: () => storageService.get('form_submissions', []),
    set: (submissions: any[]) => storageService.set('form_submissions', submissions),
    clear: () => storageService.remove('form_submissions')
  },

  // Analytics data
  analytics: {
    get: () => storageService.get('form_analytics', {}),
    set: (analytics: any) => storageService.set('form_analytics', analytics),
    clear: () => storageService.remove('form_analytics')
  },

  // User preferences
  preferences: {
    get: () => storageService.get('user_preferences', {}),
    set: (prefs: any) => storageService.set('user_preferences', prefs),
    clear: () => storageService.remove('user_preferences')
  },

  // Session data
  session: {
    get: () => storageService.get('session_data', null),
    set: (session: any) => storageService.setWithTTL('session_data', session, 8 * 60 * 60), // 8 hours
    clear: () => storageService.remove('session_data')
  },

  // Cache with TTL
  cache: {
    get: (key: string) => storageService.get(`cache_${key}`),
    set: (key: string, value: any, ttlSeconds = 3600) => storageService.setWithTTL(`cache_${key}`, value, ttlSeconds),
    remove: (key: string) => storageService.remove(`cache_${key}`),
    clear: () => {
      const keys = storageService.getKeys().filter(k => k.startsWith('cache_'));
      keys.forEach(key => storageService.remove(key));
    }
  }
};

export default storageService;
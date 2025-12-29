/**
 * Slot Persistence
 * Handles user code storage and progress tracking via IndexedDB
 */

export class SlotPersistence {
  constructor() {
    this.dbName = 'scrapstack-slots';
    this.dbVersion = 1;
    this.db = null;
  }

  /**
   * Initialize IndexedDB connection
   */
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        console.error('IndexedDB error:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB initialized');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Store user code per slot
        if (!db.objectStoreNames.contains('slot_code')) {
          const codeStore = db.createObjectStore('slot_code', { keyPath: 'slotId' });
          codeStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Store completion status
        if (!db.objectStoreNames.contains('slot_progress')) {
          const progressStore = db.createObjectStore('slot_progress', { keyPath: 'slotId' });
          progressStore.createIndex('completed', 'completed', { unique: false });
        }

        console.log('IndexedDB schema created');
      };
    });
  }

  /**
   * Save user code for a specific slot
   * @param {number} slotId - Slot ID
   * @param {string} code - User's code
   */
  async saveCode(slotId, code) {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_code', 'readwrite');
      const store = tx.objectStore('slot_code');

      const data = {
        slotId,
        code,
        updatedAt: new Date().toISOString()
      };

      const request = store.put(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Load user code for a specific slot
   * @param {number} slotId - Slot ID
   * @returns {Promise<string|null>} - User's code or null if not found
   */
  async loadCode(slotId) {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_code', 'readonly');
      const store = tx.objectStore('slot_code');
      const request = store.get(slotId);

      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.code : null);
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Mark slot as completed
   * @param {number} slotId - Slot ID
   */
  async markCompleted(slotId) {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_progress', 'readwrite');
      const store = tx.objectStore('slot_progress');

      const data = {
        slotId,
        completed: true,
        completedAt: new Date().toISOString()
      };

      const request = store.put(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Mark slot as incomplete
   * @param {number} slotId - Slot ID
   */
  async markIncomplete(slotId) {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_progress', 'readwrite');
      const store = tx.objectStore('slot_progress');

      const data = {
        slotId,
        completed: false,
        completedAt: null
      };

      const request = store.put(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Check if slot is completed
   * @param {number} slotId - Slot ID
   * @returns {Promise<boolean>}
   */
  async isCompleted(slotId) {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_progress', 'readonly');
      const store = tx.objectStore('slot_progress');
      const request = store.get(slotId);

      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.completed : false);
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all completed slot IDs
   * @returns {Promise<number[]>}
   */
  async getCompletedSlots() {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_progress', 'readonly');
      const store = tx.objectStore('slot_progress');
      const request = store.getAll();

      request.onsuccess = () => {
        const all = request.result;
        const completed = all
          .filter(item => item.completed)
          .map(item => item.slotId);
        resolve(completed);
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get count of completed slots
   * @returns {Promise<number>}
   */
  async getCompletedCount() {
    const completed = await this.getCompletedSlots();
    return completed.length;
  }

  /**
   * Clear all user data (for testing or reset)
   */
  async clearAll() {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(['slot_code', 'slot_progress'], 'readwrite');

      const codeStore = tx.objectStore('slot_code');
      const progressStore = tx.objectStore('slot_progress');

      const clearCode = codeStore.clear();
      const clearProgress = progressStore.clear();

      tx.oncomplete = () => {
        console.log('All slot data cleared');
        resolve();
      };

      tx.onerror = () => reject(tx.error);
    });
  }
}

// Export a singleton instance
export const persistence = new SlotPersistence();

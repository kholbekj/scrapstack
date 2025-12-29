/**
 * Slot Persistence
 * Handles user code storage, progress tracking, and language selection via IndexedDB
 */

export class SlotPersistence {
  constructor() {
    this.dbName = 'scrapstack-slots';
    this.dbVersion = 2;  // Bumped for language support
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

        // Store user code per language+slot
        if (!db.objectStoreNames.contains('slot_code')) {
          const codeStore = db.createObjectStore('slot_code', { keyPath: 'key' });
          codeStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Store completion status per language+slot
        if (!db.objectStoreNames.contains('slot_progress')) {
          const progressStore = db.createObjectStore('slot_progress', { keyPath: 'key' });
          progressStore.createIndex('completed', 'completed', { unique: false });
        }

        // Store user preferences (selected language, etc.)
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences', { keyPath: 'key' });
        }

        console.log('IndexedDB schema created/upgraded');
      };
    });
  }

  /**
   * Create a composite key for language+slot
   */
  _makeKey(language, slotId) {
    return `${language}:${slotId}`;
  }

  /**
   * Save selected language
   */
  async saveLanguage(language) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('preferences', 'readwrite');
      const store = tx.objectStore('preferences');
      const request = store.put({ key: 'selectedLanguage', value: language });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Load selected language
   */
  async loadLanguage() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('preferences', 'readonly');
      const store = tx.objectStore('preferences');
      const request = store.get('selectedLanguage');
      request.onsuccess = () => resolve(request.result?.value || null);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Save user code for a specific language+slot
   */
  async saveCode(language, slotId, code) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_code', 'readwrite');
      const store = tx.objectStore('slot_code');

      const data = {
        key: this._makeKey(language, slotId),
        language,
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
   * Load user code for a specific language+slot
   */
  async loadCode(language, slotId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_code', 'readonly');
      const store = tx.objectStore('slot_code');
      const request = store.get(this._makeKey(language, slotId));

      request.onsuccess = () => resolve(request.result?.code || null);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Mark slot as completed for a language
   */
  async markCompleted(language, slotId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_progress', 'readwrite');
      const store = tx.objectStore('slot_progress');

      const data = {
        key: this._makeKey(language, slotId),
        language,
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
   * Mark slot as incomplete for a language
   */
  async markIncomplete(language, slotId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_progress', 'readwrite');
      const store = tx.objectStore('slot_progress');

      const data = {
        key: this._makeKey(language, slotId),
        language,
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
   * Check if slot is completed for a language
   */
  async isCompleted(language, slotId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_progress', 'readonly');
      const store = tx.objectStore('slot_progress');
      const request = store.get(this._makeKey(language, slotId));

      request.onsuccess = () => resolve(request.result?.completed || false);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all completed slot IDs for a language
   */
  async getCompletedSlots(language) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('slot_progress', 'readonly');
      const store = tx.objectStore('slot_progress');
      const request = store.getAll();

      request.onsuccess = () => {
        const all = request.result;
        const completed = all
          .filter(item => item.language === language && item.completed)
          .map(item => item.slotId);
        resolve(completed);
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Clear all user data (for testing or reset)
   */
  async clearAll() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(['slot_code', 'slot_progress', 'preferences'], 'readwrite');

      tx.objectStore('slot_code').clear();
      tx.objectStore('slot_progress').clear();
      tx.objectStore('preferences').clear();

      tx.oncomplete = () => {
        console.log('All slot data cleared');
        resolve();
      };

      tx.onerror = () => reject(tx.error);
    });
  }

  /**
   * Clear progress for a specific language only
   */
  async clearLanguageProgress(language) {
    if (!this.db) throw new Error('Database not initialized');

    const completed = await this.getCompletedSlots(language);

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(['slot_code', 'slot_progress'], 'readwrite');
      const codeStore = tx.objectStore('slot_code');
      const progressStore = tx.objectStore('slot_progress');

      // Delete all entries for this language
      const codeRequest = codeStore.getAll();
      codeRequest.onsuccess = () => {
        codeRequest.result
          .filter(item => item.language === language)
          .forEach(item => codeStore.delete(item.key));
      };

      const progressRequest = progressStore.getAll();
      progressRequest.onsuccess = () => {
        progressRequest.result
          .filter(item => item.language === language)
          .forEach(item => progressStore.delete(item.key));
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

// Export a singleton instance
export const persistence = new SlotPersistence();

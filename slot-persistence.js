/**
 * Slot Persistence
 * Handles user code storage, progress tracking, and language selection via IndexedDB
 */

export class SlotPersistence {
  constructor() {
    this.dbName = 'scrapstack-slots';
    this.dbVersion = 5;  // Bumped for seen_peers
    this.db = null;
  }

  /**
   * Initialize IndexedDB connection (safe to call multiple times)
   */
  async init() {
    // Already initialized
    if (this.db) {
      return;
    }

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

        // Store user scripts
        if (!db.objectStoreNames.contains('user_scripts')) {
          const scriptsStore = db.createObjectStore('user_scripts', { keyPath: 'id' });
          scriptsStore.createIndex('language', 'language', { unique: false });
          scriptsStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Store compositions (visual block layouts)
        if (!db.objectStoreNames.contains('compositions')) {
          const compStore = db.createObjectStore('compositions', { keyPath: 'id' });
          compStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Store seen peers for P2P messaging
        if (!db.objectStoreNames.contains('seen_peers')) {
          const peersStore = db.createObjectStore('seen_peers', { keyPath: 'peerId' });
          peersStore.createIndex('lastSeen', 'lastSeen', { unique: false });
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
   * Save my own nickname preference (for display before P2P syncs)
   */
  async saveMyNickname(nickname) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('preferences', 'readwrite');
      const store = tx.objectStore('preferences');
      const request = store.put({ key: 'myNickname', value: nickname });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Load my nickname preference
   */
  async loadMyNickname() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('preferences', 'readonly');
      const store = tx.objectStore('preferences');
      const request = store.get('myNickname');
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

  /**
   * Generate a unique script ID
   */
  _generateScriptId() {
    return `script_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Save a new script or update existing
   */
  async saveScript(script) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('user_scripts', 'readwrite');
      const store = tx.objectStore('user_scripts');

      // Ensure ID and timestamps
      if (!script.id) {
        script.id = this._generateScriptId();
        script.createdAt = new Date().toISOString();
      }
      script.updatedAt = new Date().toISOString();

      const request = store.put(script);
      request.onsuccess = () => resolve(script);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get a script by ID
   */
  async getScript(id) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('user_scripts', 'readonly');
      const store = tx.objectStore('user_scripts');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all scripts, sorted by updatedAt desc
   */
  async getAllScripts() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('user_scripts', 'readonly');
      const store = tx.objectStore('user_scripts');
      const request = store.getAll();

      request.onsuccess = () => {
        const scripts = request.result || [];
        // Sort by updatedAt descending (most recent first)
        scripts.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        resolve(scripts);
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update a script partially (code, name, or language)
   */
  async updateScript(id, updates) {
    if (!this.db) throw new Error('Database not initialized');

    const script = await this.getScript(id);
    if (!script) throw new Error('Script not found');

    // Apply updates
    if (updates.code !== undefined) script.code = updates.code;
    if (updates.name !== undefined) script.name = updates.name;
    if (updates.language !== undefined) script.language = updates.language;

    return this.saveScript(script);
  }

  /**
   * Delete a script by ID
   */
  async deleteScript(id) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('user_scripts', 'readwrite');
      const store = tx.objectStore('user_scripts');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // ==================== COMPOSITIONS ====================

  /**
   * Generate a unique composition ID
   */
  _generateCompositionId() {
    return `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Save a composition
   */
  async saveComposition(composition) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('compositions', 'readwrite');
      const store = tx.objectStore('compositions');

      if (!composition.id) {
        composition.id = this._generateCompositionId();
        composition.createdAt = new Date().toISOString();
      }
      composition.updatedAt = new Date().toISOString();

      const request = store.put(composition);
      request.onsuccess = () => resolve(composition);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get a composition by ID
   */
  async getComposition(id) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('compositions', 'readonly');
      const store = tx.objectStore('compositions');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all compositions
   */
  async getAllCompositions() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('compositions', 'readonly');
      const store = tx.objectStore('compositions');
      const request = store.getAll();

      request.onsuccess = () => {
        const compositions = request.result || [];
        compositions.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        resolve(compositions);
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete a composition
   */
  async deleteComposition(id) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('compositions', 'readwrite');
      const store = tx.objectStore('compositions');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // ==================== SEEN PEERS ====================

  /**
   * Save or update a seen peer
   */
  async saveSeenPeer(peer) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('seen_peers', 'readwrite');
      const store = tx.objectStore('seen_peers');

      peer.lastSeen = new Date().toISOString();
      const request = store.put(peer);

      request.onsuccess = () => resolve(peer);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get a seen peer by ID
   */
  async getSeenPeer(peerId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('seen_peers', 'readonly');
      const store = tx.objectStore('seen_peers');
      const request = store.get(peerId);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all seen peers, sorted by lastSeen descending
   */
  async getAllSeenPeers() {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('seen_peers', 'readonly');
      const store = tx.objectStore('seen_peers');
      const request = store.getAll();

      request.onsuccess = () => {
        const peers = request.result || [];
        peers.sort((a, b) => new Date(b.lastSeen) - new Date(a.lastSeen));
        resolve(peers);
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update a peer's nickname
   */
  async updatePeerNickname(peerId, nickname) {
    const peer = await this.getSeenPeer(peerId) || { peerId };
    peer.nickname = nickname;
    return this.saveSeenPeer(peer);
  }

  /**
   * Delete a seen peer
   */
  async deleteSeenPeer(peerId) {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const tx = this.db.transaction('seen_peers', 'readwrite');
      const store = tx.objectStore('seen_peers');
      const request = store.delete(peerId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

// Export a singleton instance
export const persistence = new SlotPersistence();

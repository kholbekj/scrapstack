/**
 * ScrapStack - P2P Presence and Messaging
 * Shows connected peer count and enables peer-to-peer messaging using Ledger
 */

import { Ledger } from '@drifting-ink/ledger';
import { persistence } from './slot-persistence.js?v=2';

// Static room token for P2P presence
const ROOM_TOKEN = 'scrapstack-default-room';
const SIGNALING_URL = 'wss://drifting.ink/ws/signal';

// Export db for use in composer
export let db = null;
let dbReady = false;
let peerCount = 0;

/**
 * Initialize P2P connection and show peer count
 */
export async function initP2P() {
  try {
    console.log('[P2P] Initializing...');

    // Ensure persistence is initialized (safe to call multiple times)
    await persistence.init();

    // Create minimal database (v2 to clear stale CRDT state)
    db = new Ledger({ dbName: 'scrapstack-presence-v2' });
    await db.init();
    console.log('[P2P] Database initialized');

    // Create presence table (required for sync)
    await db.exec(`
      CREATE TABLE IF NOT EXISTS presence (
        id TEXT PRIMARY KEY NOT NULL,
        timestamp TEXT DEFAULT (datetime('now'))
      )
    `);
    console.log('[P2P] Presence table created');

    // Create peer_messages table for P2P messaging (if it doesn't exist)
    await db.exec(`
      CREATE TABLE IF NOT EXISTS peer_messages (
        id TEXT PRIMARY KEY NOT NULL,
        from_peer TEXT,
        to_peer TEXT,
        content TEXT,
        created_at TEXT,
        read INTEGER DEFAULT 0
      )
    `);
    console.log('[P2P] Messages table ready');

    // Create nicknames table for broadcasting self-chosen names
    await db.exec(`
      CREATE TABLE IF NOT EXISTS nicknames (
        peer_id TEXT PRIMARY KEY NOT NULL,
        nickname TEXT,
        updated_at TEXT DEFAULT (datetime('now'))
      )
    `);
    console.log('[P2P] Nicknames table ready');

    // Enable sync for all tables
    await db.enableSync('presence');
    await db.enableSync('peer_messages');
    await db.enableSync('nicknames');
    console.log('[P2P] Sync enabled');

    // Listen for peer changes
    db.on('peer-ready', async (peerId) => {
      console.log('[P2P] Peer ready:', peerId);
      peerCount = db.getPeers().length;
      console.log('[P2P] Connected peers:', db.getPeers());
      updatePeerDisplay();

      // Track this peer in seen_peers
      try {
        await persistence.saveSeenPeer({ peerId });
        console.log('[P2P] Saved seen peer:', peerId);
      } catch (err) {
        console.error('[P2P] Failed to save seen peer:', err);
      }
    });

    db.on('peer-leave', (peerId) => {
      console.log('[P2P] Peer left:', peerId);
      peerCount = db.getPeers().length;
      console.log('[P2P] Connected peers:', db.getPeers());
      updatePeerDisplay();
    });

    db.on('connected', () => {
      console.log('[P2P] Connected!');
      console.log('[P2P] My node ID:', db.getNodeId());
      const peers = db.getPeers();
      console.log('[P2P] getPeers() returned:', peers);
      peerCount = peers.length;
      updatePeerDisplay();
    });

    // Connect to signaling server
    console.log('[P2P] Connecting to signaling server...');
    await db.connect(SIGNALING_URL, ROOM_TOKEN);
    dbReady = true;
    console.log('[P2P] Connection complete');

  } catch (err) {
    console.error('[P2P] Initialization failed:', err);
  }
}

/**
 * Update peer count display in UI
 */
function updatePeerDisplay() {
  const peerElement = document.getElementById('peer-count');
  console.log('[P2P] updatePeerDisplay called, peerCount:', peerCount);
  console.log('[P2P] peer-count element:', peerElement);
  if (peerElement) {
    const text = `${peerCount} peer${peerCount !== 1 ? 's' : ''} connected`;
    console.log('[P2P] Setting text to:', text);
    peerElement.textContent = text;
  } else {
    console.error('[P2P] peer-count element not found!');
  }
}

/**
 * Get current peer count
 */
export function getPeerCount() {
  return peerCount;
}

/**
 * Get this peer's node ID
 */
export function getNodeId() {
  if (!dbReady) return null;
  return db?.getNodeId() || null;
}

/**
 * Get all connected peer IDs
 */
export function getConnectedPeers() {
  if (!dbReady) return [];
  return db?.getPeers() || [];
}

/**
 * Send a message to a specific peer
 */
export async function sendToPeer(targetPeerId, content) {
  if (!db) throw new Error('P2P not initialized');

  const msgId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const fromPeer = db.getNodeId();
  const createdAt = new Date().toISOString();

  await db.exec(`
    INSERT INTO peer_messages (id, from_peer, to_peer, content, created_at)
    VALUES ('${msgId}', '${fromPeer}', '${targetPeerId}', '${JSON.stringify(content).replace(/'/g, "''")}', '${createdAt}')
  `);

  console.log('[P2P] Message sent:', msgId, 'to:', targetPeerId, 'content:', content);
  return msgId;
}

/**
 * Convert query result rows to objects
 */
function rowsToObjects(result) {
  if (!result || !result.columns || !result.rows) return [];
  return result.rows.map(row => {
    const obj = {};
    result.columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj;
  });
}

/**
 * Get all messages for this peer
 */
export async function getMyMessages() {
  if (!db) return [];

  const myId = db.getNodeId();
  const result = await db.exec(`
    SELECT * FROM peer_messages
    WHERE to_peer = '${myId}'
    ORDER BY created_at DESC
  `);

  return rowsToObjects(result);
}

/**
 * Get unread messages for this peer
 */
export async function getUnreadMessages() {
  if (!db) return [];

  const myId = db.getNodeId();
  console.log('[P2P] Checking messages for:', myId);

  const result = await db.exec(`
    SELECT * FROM peer_messages
    WHERE to_peer = '${myId}' AND read = 0
    ORDER BY created_at ASC
  `);

  const messages = rowsToObjects(result);
  console.log('[P2P] Found unread messages:', messages.length, messages);

  return messages;
}

/**
 * Mark a message as read
 */
export async function markMessageRead(msgId) {
  if (!db) return;

  await db.exec(`UPDATE peer_messages SET read = 1 WHERE id = '${msgId}'`);
  console.log('[P2P] Message marked read:', msgId);
}

/**
 * Delete a message
 */
export async function deleteMessage(msgId) {
  if (!db) return;

  await db.exec(`DELETE FROM peer_messages WHERE id = '${msgId}'`);
  console.log('[P2P] Message deleted:', msgId);
}

/**
 * Clear all read messages for this peer
 */
export async function clearReadMessages() {
  if (!db) return;

  const myId = db.getNodeId();
  await db.exec(`DELETE FROM peer_messages WHERE to_peer = '${myId}' AND read = 1`);
  console.log('[P2P] Cleared read messages');
}

/**
 * Debug: Get all messages in the table (regardless of recipient)
 */
export async function debugGetAllMessages() {
  if (!db) return [];

  const result = await db.exec(`SELECT * FROM peer_messages ORDER BY created_at DESC`);
  const messages = rowsToObjects(result);
  console.log('[P2P DEBUG] All messages in table:', messages);
  return messages;
}

// ==================== NICKNAMES ====================

/**
 * Set my own broadcast nickname (visible to all peers)
 */
export async function setMyNickname(nickname) {
  if (!dbReady) throw new Error('P2P not initialized');

  const myId = db.getNodeId();
  const updatedAt = new Date().toISOString();
  const escapedNickname = nickname ? nickname.replace(/'/g, "''") : '';

  await db.exec(`
    INSERT OR REPLACE INTO nicknames (peer_id, nickname, updated_at)
    VALUES ('${myId}', '${escapedNickname}', '${updatedAt}')
  `);

  console.log('[P2P] Broadcast nickname set:', nickname);
}

/**
 * Get a peer's broadcast nickname
 */
export async function getBroadcastNickname(peerId) {
  if (!dbReady) return null;

  const result = await db.exec(`
    SELECT nickname FROM nicknames WHERE peer_id = '${peerId}'
  `);
  const rows = rowsToObjects(result);
  return rows[0]?.nickname || null;
}

/**
 * Get all broadcast nicknames as a map { peerId: nickname }
 */
export async function getAllBroadcastNicknames() {
  if (!dbReady) return {};

  const result = await db.exec(`SELECT peer_id, nickname FROM nicknames`);
  const rows = rowsToObjects(result);
  const map = {};
  rows.forEach(r => {
    if (r.nickname) {
      map[r.peer_id] = r.nickname;
    }
  });
  return map;
}

/**
 * Get my own broadcast nickname
 */
export async function getMyBroadcastNickname() {
  if (!dbReady) return null;
  const myId = db.getNodeId();
  return getBroadcastNickname(myId);
}

// Auto-initialize when module loads
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', initP2P);
}

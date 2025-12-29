/**
 * ScrapStack - Minimal P2P Presence
 * Shows connected peer count using Ledger
 */

import { Ledger } from '@drifting-ink/ledger';

// Static room token for P2P presence
const ROOM_TOKEN = 'scrapstack-default-room';
const SIGNALING_URL = 'wss://drifting.ink/ws/signal';

let db = null;
let peerCount = 0;

/**
 * Initialize P2P connection and show peer count
 */
export async function initP2P() {
  try {
    console.log('[P2P] Initializing...');

    // Create minimal database
    db = new Ledger({ dbName: 'scrapstack-presence' });
    await db.init();
    console.log('[P2P] Database initialized');

    // Create minimal table (required for sync)
    await db.exec(`
      CREATE TABLE IF NOT EXISTS presence (
        id TEXT PRIMARY KEY NOT NULL,
        timestamp TEXT DEFAULT (datetime('now'))
      )
    `);
    console.log('[P2P] Table created');

    // Enable sync
    await db.enableSync('presence');
    console.log('[P2P] Sync enabled');

    // Listen for peer changes
    db.on('peer-ready', (peerId) => {
      console.log('[P2P] Peer ready:', peerId);
      peerCount = db.getPeers().length;
      console.log('[P2P] Connected peers:', db.getPeers());
      updatePeerDisplay();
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

// Auto-initialize when module loads
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', initP2P);
}

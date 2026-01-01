/**
 * Peer Display Name Resolution
 * Priority: local nickname > broadcast nickname > truncated peer ID
 */

import { persistence } from '../slot-persistence.js?v=2';
import { getBroadcastNickname, getAllBroadcastNicknames, getNodeId } from '../app.js?v=2';

/**
 * Truncate peer ID for display
 */
export function truncatePeerId(peerId) {
  if (!peerId) return 'Unknown';
  if (peerId.length <= 12) return peerId;
  return peerId.substring(0, 8) + '...';
}

/**
 * Get display info for a single peer
 * @param {string} peerId - The peer's ID
 * @param {Object} options - Optional cached data { seenPeer, broadcastName }
 * @returns {Promise<{displayName: string, broadcastName: string|null, localName: string|null, peerId: string}>}
 */
export async function getPeerDisplayInfo(peerId, options = {}) {
  // Get local nickname from seen_peers store
  const seenPeer = options.seenPeer ?? await persistence.getSeenPeer(peerId);
  const localName = seenPeer?.nickname || null;

  // Get broadcast nickname from Ledger
  const broadcastName = options.broadcastName ?? await getBroadcastNickname(peerId);

  // Resolve display name with priority: local > broadcast > truncated ID
  const displayName = localName || broadcastName || truncatePeerId(peerId);

  return {
    displayName,
    broadcastName,
    localName,
    peerId
  };
}

/**
 * Get display info for all peers (both online and offline)
 * @param {string[]} connectedPeerIds - Currently connected peer IDs
 * @returns {Promise<{online: Array, offline: Array}>}
 */
export async function getAllPeerDisplayInfo(connectedPeerIds) {
  const [seenPeers, broadcastNicknames] = await Promise.all([
    persistence.getAllSeenPeers(),
    getAllBroadcastNicknames()
  ]);

  const connectedSet = new Set(connectedPeerIds);
  const myId = getNodeId();
  const online = [];
  const offline = [];

  // Process all seen peers
  for (const peer of seenPeers) {
    // Skip self
    if (peer.peerId === myId) continue;

    const localName = peer.nickname || null;
    const broadcastName = broadcastNicknames[peer.peerId] || null;

    const info = {
      peerId: peer.peerId,
      localName,
      broadcastName,
      displayName: localName || broadcastName || truncatePeerId(peer.peerId),
      lastSeen: peer.lastSeen,
      isOnline: connectedSet.has(peer.peerId)
    };

    if (info.isOnline) {
      online.push(info);
    } else {
      offline.push(info);
    }
  }

  // Add any connected peers not yet in seen_peers
  for (const peerId of connectedPeerIds) {
    // Skip self
    if (peerId === myId) continue;

    if (!seenPeers.some(p => p.peerId === peerId)) {
      const broadcastName = broadcastNicknames[peerId] || null;
      online.push({
        peerId,
        localName: null,
        broadcastName,
        displayName: broadcastName || truncatePeerId(peerId),
        lastSeen: new Date().toISOString(),
        isOnline: true
      });
    }
  }

  return { online, offline };
}

/**
 * Set local nickname for a peer (overrides their broadcast name in your view)
 */
export async function setLocalNickname(peerId, nickname) {
  await persistence.updatePeerNickname(peerId, nickname);
}

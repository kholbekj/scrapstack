/**
 * Peer Panel Component
 * Collapsible panel for managing nicknames and viewing peers
 */

import { persistence } from '../slot-persistence.js?v=2';
import { db, setMyNickname, getConnectedPeers, getNodeId } from '../app.js?v=2';
import { getAllPeerDisplayInfo, setLocalNickname, truncatePeerId } from './peer-utils.js?v=2';

let panelElement = null;
let isOpen = false;
let debounceTimer = null;

/**
 * Create and inject the panel HTML into the document
 */
function createPanelHTML() {
  const panel = document.createElement('div');
  panel.className = 'peer-panel';
  panel.id = 'peer-panel';
  panel.innerHTML = `
    <div class="peer-panel-header">
      <h3>Peers</h3>
      <button class="peer-panel-close" id="peer-panel-close">&times;</button>
    </div>

    <div class="peer-panel-section">
      <label class="peer-section-label">My Nickname</label>
      <input type="text" class="peer-nickname-input" id="my-nickname-input"
             placeholder="Enter your nickname...">
      <div class="peer-id-display" id="my-peer-id"></div>
    </div>

    <div class="peer-panel-section">
      <label class="peer-section-label">Online (<span id="online-count">0</span>)</label>
      <div class="peer-list" id="online-peer-list">
        <div class="peer-empty">No peers connected</div>
      </div>
    </div>

    <div class="peer-panel-section">
      <label class="peer-section-label">Previously Seen</label>
      <div class="peer-list peer-list-offline" id="offline-peer-list">
        <div class="peer-empty">No previous peers</div>
      </div>
    </div>
  `;
  return panel;
}

/**
 * Create a single peer item element
 */
function createPeerItem(peerInfo) {
  const item = document.createElement('div');
  item.className = 'peer-item';
  item.dataset.peerId = peerInfo.peerId;

  const statusClass = peerInfo.isOnline ? 'online' : '';
  const broadcastLabel = peerInfo.broadcastName && peerInfo.broadcastName !== peerInfo.localName
    ? `<div class="peer-broadcast-name">${peerInfo.broadcastName}</div>`
    : '';

  item.innerHTML = `
    <div class="peer-status ${statusClass}"></div>
    <div class="peer-info">
      <div class="peer-display-name">${peerInfo.displayName}</div>
      ${broadcastLabel}
      <div class="peer-id-small">${truncatePeerId(peerInfo.peerId)}</div>
      <input type="text" class="peer-local-nickname"
             placeholder="Set local nickname..."
             value="${peerInfo.localName || ''}"
             data-peer-id="${peerInfo.peerId}">
    </div>
  `;

  // Handle local nickname changes
  const nicknameInput = item.querySelector('.peer-local-nickname');
  nicknameInput.addEventListener('input', (e) => {
    handleLocalNicknameChange(peerInfo.peerId, e.target.value);
  });

  return item;
}

/**
 * Handle local nickname input with debounce
 */
function handleLocalNicknameChange(peerId, nickname) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    await setLocalNickname(peerId, nickname || null);
    // Refresh to update display names
    await refreshPeerList();
  }, 500);
}

/**
 * Handle my nickname input with debounce
 */
let myNicknameDebounce = null;
function handleMyNicknameChange(nickname) {
  clearTimeout(myNicknameDebounce);
  myNicknameDebounce = setTimeout(async () => {
    // Save locally
    await persistence.saveMyNickname(nickname);
    // Broadcast to peers
    await setMyNickname(nickname);
  }, 500);
}

/**
 * Refresh the peer list display
 */
async function refreshPeerList() {
  if (!panelElement) return;

  const connectedPeers = getConnectedPeers();
  const { online, offline } = await getAllPeerDisplayInfo(connectedPeers);

  // Update online count
  const onlineCountEl = panelElement.querySelector('#online-count');
  if (onlineCountEl) {
    onlineCountEl.textContent = online.length;
  }

  // Update online peer list
  const onlineList = panelElement.querySelector('#online-peer-list');
  if (onlineList) {
    if (online.length === 0) {
      onlineList.innerHTML = '<div class="peer-empty">No peers connected</div>';
    } else {
      onlineList.innerHTML = '';
      online.forEach(peer => {
        onlineList.appendChild(createPeerItem(peer));
      });
    }
  }

  // Update offline peer list
  const offlineList = panelElement.querySelector('#offline-peer-list');
  if (offlineList) {
    if (offline.length === 0) {
      offlineList.innerHTML = '<div class="peer-empty">No previous peers</div>';
    } else {
      offlineList.innerHTML = '';
      offline.forEach(peer => {
        offlineList.appendChild(createPeerItem(peer));
      });
    }
  }

  // Update toggle button badge
  updateToggleBadge(online.length);
}

/**
 * Update the toggle button badge with peer count
 */
function updateToggleBadge(count) {
  const badge = document.getElementById('peer-panel-badge');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline' : 'none';
  }

  // Also update the original peer-count element if it exists
  const peerCount = document.getElementById('peer-count');
  if (peerCount) {
    peerCount.textContent = `${count} peer${count !== 1 ? 's' : ''} connected`;
  }
}

/**
 * Toggle panel open/close
 */
function togglePanel() {
  isOpen = !isOpen;
  if (panelElement) {
    panelElement.classList.toggle('open', isOpen);
  }
  if (isOpen) {
    refreshPeerList();
  }
}

/**
 * Close the panel
 */
function closePanel() {
  isOpen = false;
  if (panelElement) {
    panelElement.classList.remove('open');
  }
}

/**
 * Create and add toggle button to the top bar
 */
function createToggleButton() {
  const btn = document.createElement('button');
  btn.className = 'peer-panel-toggle-btn';
  btn.id = 'peer-panel-toggle-btn';
  btn.title = 'Peers';
  btn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
    <span class="peer-panel-badge" id="peer-panel-badge">0</span>
  `;
  btn.addEventListener('click', togglePanel);
  return btn;
}

/**
 * Initialize the peer panel
 * Call this after P2P is initialized
 */
export async function initPeerPanel() {
  // Create and inject panel
  panelElement = createPanelHTML();
  document.body.appendChild(panelElement);

  // Add close button handler
  const closeBtn = panelElement.querySelector('#peer-panel-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', closePanel);
  }

  // Add toggle button to top bar
  const topBar = document.querySelector('.top-bar');
  if (topBar) {
    const toggleBtn = createToggleButton();
    // Insert before the last element or append
    const lastChild = topBar.lastElementChild;
    if (lastChild) {
      topBar.insertBefore(toggleBtn, lastChild);
    } else {
      topBar.appendChild(toggleBtn);
    }
  }

  // Load saved nickname
  const myNickname = await persistence.loadMyNickname();
  const nicknameInput = panelElement.querySelector('#my-nickname-input');
  if (nicknameInput && myNickname) {
    nicknameInput.value = myNickname;
  }

  // Handle my nickname input
  if (nicknameInput) {
    nicknameInput.addEventListener('input', (e) => {
      handleMyNicknameChange(e.target.value);
    });
  }

  // Display my peer ID
  const myPeerIdEl = panelElement.querySelector('#my-peer-id');
  if (myPeerIdEl) {
    const myId = getNodeId();
    myPeerIdEl.textContent = myId ? `ID: ${truncatePeerId(myId)}` : 'Connecting...';
  }

  // Setup P2P event listeners
  setupP2PListeners();

  // Initial refresh
  await refreshPeerList();
}

/**
 * Setup P2P event listeners for automatic refresh
 */
function setupP2PListeners() {
  if (!db) {
    // Retry if P2P not ready
    setTimeout(setupP2PListeners, 500);
    return;
  }

  db.on('peer-ready', async () => {
    await refreshPeerList();
  });

  db.on('peer-leave', async () => {
    await refreshPeerList();
  });

  db.on('sync', async () => {
    await refreshPeerList();
    // Update my peer ID display if needed
    const myPeerIdEl = document.querySelector('#my-peer-id');
    if (myPeerIdEl) {
      const myId = getNodeId();
      myPeerIdEl.textContent = myId ? `ID: ${truncatePeerId(myId)}` : 'Connecting...';
    }
  });

  db.on('connected', async () => {
    // Update my peer ID display
    const myPeerIdEl = document.querySelector('#my-peer-id');
    if (myPeerIdEl) {
      const myId = getNodeId();
      myPeerIdEl.textContent = myId ? `ID: ${truncatePeerId(myId)}` : 'Connecting...';
    }
    await refreshPeerList();
  });
}

/**
 * Manually trigger a refresh (can be called externally)
 */
export async function refreshPeers() {
  await refreshPeerList();
}

/**
 * Check if panel is currently open
 */
export function isPanelOpen() {
  return isOpen;
}

# ScrapStack - Agent Guide

## Project Overview

ScrapStack is a slot-based coding challenge platform with:
- **Lua interpreter** (Fengari) running in the browser
- **Slot system**: Each slot is a challenge with multiple test cases
- **P2P presence**: Shows connected peers using Ledger (WebRTC + CRDT)
- **Local persistence**: IndexedDB for code and progress

## Current Architecture

### Active Files

**Core Slot System:**
- `slot-config.js` - Challenge definitions with `inputs` arrays and `validate(index, output)` functions
- `slot-engine.js` - Executes Lua code and validates against test cases
- `slot-persistence.js` - IndexedDB wrapper for saving code/progress
- `shared/lua-runtime.js` - Lua interpreter wrapper

**UI:**
- `index.html` - Landing page with slot grid
- `slot-template.html` - Single slot page (loads via `?slot=N`)
- `shared/styles.css` - Styling

**P2P:**
- `app.js` - Minimal P2P presence (shows peer count)

### Deprecated Files

- `demo-scripts.js` - Old chat bot scripts (not used)
- `app.js` originally had full P2P chat system, now simplified

## Key Technical Details

### Ledger API (from ../rtc_battery)

**Events:**
- `'connected'` - Connected to signaling server
- `'peer-ready'` - Peer WebRTC connection established (use this, not `peer-join`)
- `'peer-leave'` - Peer disconnected
- `'sync'` - Received changes from peer

**Methods:**
- `db.getNodeId()` - Get this peer's ID (not `db.peerId`)
- `db.getPeers()` - Get array of connected peer IDs (not `db.peers.size`)
- `db.isConnected()` - Check connection status

**Important:** Use `'peer-ready'` event for counting peers, as `'peer-join'` fires before WebRTC data channel is established.

### Slot Configuration Format

```javascript
{
  id: 1,
  title: "Challenge Name",
  description: "What to do",
  difficulty: "beginner|intermediate|advanced",
  inputs: ["test1", "test2", "test3"],  // Array of test inputs
  validate: function(index, output) {
    const input = this.inputs[index];
    return output === expectedValue;  // Return true/false
  },
  starterCode: `-- Lua starter code`,
  hint: "Helpful hint",
  tags: ["strings", "logic"]
}
```

### Important Patterns

1. **Always read sibling library READMEs first** before guessing APIs
2. **Check Ledger source** at `../rtc_battery/src/` for implementation details
3. **Use correct event names**: Check event type definitions in source
4. **Import maps**: Use `https://esm.sh/@drifting-ink/ledger` (no version)

## Common Issues

### P2P Peer Counting

- ❌ Don't use `db.peerId` (doesn't exist) → ✅ Use `db.getNodeId()`
- ❌ Don't use `db.peers.size` (doesn't exist) → ✅ Use `db.getPeers().length`
- ❌ Don't use `'peer-joined'` event → ✅ Use `'peer-ready'` event
- ❌ Don't use `'peer-left'` event → ✅ Use `'peer-leave'` event

### File Structure

```
scrapstack/
├── index.html              # Landing page
├── slot-template.html      # Slot UI (loads via ?slot=N)
├── slot-config.js          # Challenge definitions
├── slot-engine.js          # Test execution
├── slot-persistence.js     # IndexedDB wrapper
├── app.js                  # P2P presence (minimal)
├── demo-scripts.js         # Deprecated
├── shared/
│   ├── styles.css          # Styling
│   └── lua-runtime.js      # Lua wrapper
└── README.md              # User documentation
```

## Development Workflow

1. **Adding a new slot**: Edit `slot-config.js` and add a new object to the `SLOTS` array
2. **Testing P2P**: Open multiple tabs, should see peer count increment
3. **Debugging Lua**: Use `log(value)` in user code to debug

## External Dependencies

- **Ledger**: P2P CRDT database (`../rtc_battery`)
- **Fengari**: Lua 5.3 interpreter for JS (CDN)
- **Signaling server**: `wss://drifting.ink/ws/signal`

## Notes

- P2P uses static token `scrapstack-default-room`
- All data stored locally in IndexedDB (no backend)
- Slot progress tracked per browser

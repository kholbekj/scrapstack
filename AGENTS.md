# ScrapStack - Agent Guide

## Project Overview

ScrapStack is a slot-based coding challenge platform with:
- **Multi-language support**: Clojure (SCI), Lua (Fengari) running in the browser
- **Slot system**: Each slot is a challenge with multiple test cases
- **P2P presence**: Shows connected peers using Ledger (WebRTC + CRDT)
- **Local persistence**: IndexedDB for code and progress

## Current Architecture

### Core Files

**Language System:**
- `shared/language-registry.js` - Language abstraction layer
- `shared/languages/clojure.js` - Clojure runtime (SCI)
- `shared/languages/lua.js` - Lua runtime (Fengari)

**Slot System:**
- `slot-config.js` - Challenge definitions with `language` field
- `slot-engine.js` - Executes code via language registry, validates tests
- `slot-persistence.js` - IndexedDB wrapper for saving code/progress

**UI:**
- `index.html` - Landing page with slot grid
- `slot-template.html` - Single slot page (loads via `?slot=N`)
- `shared/styles.css` - Styling

**P2P:**
- `app.js` - Minimal P2P presence (shows peer count)

### Deprecated Files

- `demo-scripts.js` - Old chat bot scripts (not used)
- `shared/lua-runtime.js` - Old Lua runtime (replaced by languages/lua.js)

## Adding a New Language

1. Create `shared/languages/yourlang.js` implementing the interface:
```javascript
export const yourlang = {
  name: 'yourlang',           // Used in slot config
  displayName: 'Your Lang',   // Shown in UI
  fileExtension: '.yl',

  async init(onLog) { ... },  // Initialize runtime
  isReady() { ... },          // Check if ready
  async execute(code, context) {
    // context = { input, slot_id }
    return { success: true/false, output: any, error: string|null }
  }
};
```

2. Register in `slot-template.html`:
```javascript
import { yourlang } from './shared/languages/yourlang.js';
registerLanguage(yourlang);
```

3. Add CDN script if needed in `<head>`

## Slot Configuration Format

```javascript
{
  id: 1,
  title: "Challenge Name",
  description: "What to do",
  difficulty: "beginner|intermediate|advanced",
  language: "clojure",  // or "lua"
  inputs: ["test1", "test2", "test3"],
  validate: function(index, output) {
    const input = this.inputs[index];
    return output === expectedValue;
  },
  starterCode: `; Clojure starter code`,
  hint: "Helpful hint",
  tags: ["strings", "logic"]
}
```

## Ledger API (from ../rtc_battery)

**Events:**
- `'connected'` - Connected to signaling server
- `'peer-ready'` - Peer WebRTC connection established
- `'peer-leave'` - Peer disconnected

**Methods:**
- `db.getNodeId()` - Get this peer's ID
- `db.getPeers()` - Get array of connected peer IDs
- `db.isConnected()` - Check connection status

## Common Issues

### P2P Peer Counting
- Use `'peer-ready'` event (not `'peer-join'`)
- Use `db.getPeers().length` (not `db.peers.size`)
- Use `db.getNodeId()` (not `db.peerId`)

### URL Handling
- Use clean URLs without `.html` extension (serve uses cleanUrls)
- Link to `slot-template?slot=N` not `slot-template.html?slot=N`

## File Structure

```
scrapstack/
├── index.html              # Landing page
├── slot-template.html      # Slot UI (loads via ?slot=N)
├── slot-config.js          # Challenge definitions
├── slot-engine.js          # Test execution
├── slot-persistence.js     # IndexedDB wrapper
├── app.js                  # P2P presence
├── shared/
│   ├── styles.css          # Styling
│   ├── language-registry.js # Language abstraction
│   └── languages/
│       ├── clojure.js      # SCI runtime
│       └── lua.js          # Fengari runtime
└── README.md               # User documentation
```

## External Dependencies

- **Ledger**: P2P CRDT database (`../rtc_battery`)
- **SCI**: Clojure interpreter for JS (CDN)
- **Fengari**: Lua 5.3 interpreter for JS (CDN)
- **Signaling server**: `wss://drifting.ink/ws/signal`

## Development Workflow

1. **Adding a new slot**: Edit `slot-config.js`, set `language` field
2. **Adding a language**: See "Adding a New Language" section
3. **Testing P2P**: Open multiple tabs, peer count should increment
4. **Debugging code**: Use `(log value)` in Clojure or `log(value)` in Lua

/**
 * ScrapStack - DEPRECATED Demo Scripts
 *
 * These demo scripts were for the old P2P chat + scripting system
 * and are NOT used in the current slot-based system.
 *
 * This file is kept for reference only.
 */

// Example Lua script for old system (not used):
window.DEMO_SCRIPTS = [
  {
    name: 'Echo Bot (Legacy)',
    trigger: 'on_message',
    code: `-- This was an example chat bot script
-- Not used in current slot-based system
local content = current_message[4] or ""
if string.find(string.lower(content), "hello") then
  send_message("Hi there!")
end`
  }
];

console.log('[DEPRECATED] demo-scripts.js is not used in slot-based system');

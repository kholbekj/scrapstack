# ScrapStack

An interactive coding challenge platform with an embedded Lua interpreter and P2P peer presence. Master programming through hands-on challenges with instant feedback!

## Features

- **Interactive Slot-Based Challenges** - Each slot is a self-contained coding exercise
- **Embedded Lua Interpreter** - Write and execute Lua code in your browser
- **Multiple Test Cases** - Each challenge has several test inputs to validate your solution
- **Instant Validation** - Get immediate feedback with visual indicators (✓/✗)
- **Progress Tracking** - Your code and completion status are saved locally
- **P2P Presence** - See how many peers are online in real-time
- **No Backend Needed** - Everything runs in the browser

## Quick Start

### 1. Running Locally

```bash
# Serve the files with any static server
npx serve .

# Or use Python
python3 -m http.server 3000

# Then open http://localhost:3000
```

### 2. Getting Started

1. Open http://localhost:3000 in your browser
2. You'll see a grid of coding challenges (slots)
3. Click on any slot to start coding
4. Each slot shows:
   - A description of the challenge
   - Multiple test cases with expected behavior
   - A code editor pre-filled with starter code
   - A console for output and debugging

### 3. Solving Challenges

1. Read the challenge description and test cases
2. Write Lua code in the editor
3. Click **"Run Code"** (or press Ctrl+Enter / Cmd+Enter)
4. Your code will run against all test cases
5. See results:
   - ✓ Green checkmarks for passing tests
   - ✗ Red X's for failing tests
   - Detailed output in the console

## Using ScrapStack

### Writing Lua Code

Your code has access to:
- `input` - The test input value (changes for each test case)
- `log(message)` - Print debug messages to the console

Your code must `return` a value that will be validated against the expected output.

**Example: Hello World (Slot 1)**
```lua
-- Just return "world" - ignore the input
return "world"
```

**Example: String Reversal (Slot 2)**
```lua
-- Reverse the input string
return string.reverse(input)
```

**Example: Number Doubling (Slot 3)**
```lua
-- Double the input number
return input * 2
```

**Example: List Sum (Slot 4)**
```lua
-- Sum all numbers in input list
-- Lua tables are 1-indexed
local sum = 0
for i = 1, #input do
  sum = sum + input[i]
end
return sum
```

### Navigating Slots

- Use **Prev/Next** buttons to move between slots
- Click **Slot List** to return to the main page
- Your progress is automatically saved

### P2P Presence

- See how many peers are online in the top bar
- Open multiple tabs to see the count increment
- Uses WebRTC for direct peer-to-peer connections

### Tips

- Use `log(message)` to debug your code
- Check the console output for detailed test results
- Read the hint if you're stuck (💡 button)
- All tests must pass to complete a slot
- Your code is auto-saved as you type

## Adding New Slots

Want to create your own challenges? Edit `slot-config.js`:

```javascript
{
  id: 6,
  title: "Your Challenge",
  description: "What the user needs to do",
  difficulty: "intermediate",
  inputs: ["test1", "test2", "test3"],  // Array of test inputs
  validate: function(index, output) {
    // Return true if output is correct for inputs[index]
    const input = this.inputs[index];
    return output === /* expected output */;
  },
  starterCode: `-- Starter code here
return input`,
  hint: "Optional hint text",
  tags: ["strings", "logic"]
}
```

The `validate` function is called once per test input. Return `true` if the output matches what you expect, `false` otherwise.

## Technical Details

### Architecture

- **Fengari** - Lua 5.3 interpreter compiled to JavaScript
- **IndexedDB** - Local storage for user code and progress
- **Ledger** - P2P presence system (WebRTC + CRDT)
- **Slot Engine** - Runs tests and validates outputs

### Data Storage

**IndexedDB: `scrapstack-slots`**
- `slot_code` - User's code for each slot
- `slot_progress` - Completion status (completed: true/false)

All data is stored locally in your browser. Nothing is synced to a server.

### File Structure

```
scrapstack/
├── index.html              # Landing page with slot grid
├── slot-template.html      # Single slot UI (loads via ?slot=N)
├── slot-config.js          # Challenge definitions
├── slot-engine.js          # Execution and validation engine
├── slot-persistence.js     # IndexedDB wrapper
├── app.js                  # P2P presence (minimal)
├── demo-scripts.js         # Deprecated
├── shared/
│   ├── styles.css          # Styling
│   └── lua-runtime.js      # Lua interpreter wrapper
├── README.md               # This file
└── AGENTS.md               # Developer/AI agent guide
```

## Customization

### Changing Difficulty Levels

Edit slot configs in `slot-config.js`:
- `difficulty: "beginner"` - Green badge
- `difficulty: "intermediate"` - Yellow badge
- `difficulty: "advanced"` - Red badge

### Styling

Modify `shared/styles.css`:
- Top bar colors: `.top-bar`
- Success/error colors: `.status-display.status-passed`, `.status-display.status-failed`
- Test indicators: `.test-status.passed`, `.test-status.failed`

## Troubleshooting

### Code Not Running

- Check the console for Lua syntax errors
- Ensure your code has a `return` statement
- Try the hint (💡 button) for guidance

### Tests Failing

- Read the test case inputs carefully
- Use `log(input)` to see what you're receiving
- Check if you're handling edge cases (empty arrays, zero, etc.)

### Code Not Saving

- Check browser DevTools console for errors
- Verify IndexedDB is enabled
- Try a different browser if issues persist

### P2P Not Working

- Check browser console for connection errors
- Ensure you're not blocking WebRTC
- Signaling server is at `wss://drifting.ink/ws/signal`

## Development

### Running Tests

Open any slot and try these edge cases:
- Empty inputs (`""`, `[]`)
- Single elements
- Large inputs
- Negative numbers

### Adding Complex Validation

For advanced slots, validation functions can do more than simple equality:

```javascript
validate: function(index, output) {
  const input = this.inputs[index];

  // Check type
  if (!Array.isArray(output)) return false;

  // Check length
  if (output.length !== input.length) return false;

  // Check specific properties
  return output.every((item, i) => {
    return /* your validation logic */;
  });
}
```

## P2P Implementation

ScrapStack uses Ledger (from `../rtc_battery`) for peer presence:
- Static room token: `scrapstack-default-room`
- Signaling server: `wss://drifting.ink/ws/signal`
- Shows real-time peer count in top bar
- No data syncing yet, just presence

Future P2P features:
- Share solutions with peers
- Live collaborative coding
- Leaderboards and competitions
- Sync progress across devices

## License

MIT

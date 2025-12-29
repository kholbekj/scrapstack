# ScrapStack

An interactive coding platform with embedded language interpreters, visual script composition, and P2P peer presence. Write scripts, connect them visually, and learn programming through hands-on challenges!

## Features

- **Scripts** - Create and manage your own scripts with a tree-based file browser
- **Visual Composer** - Connect scripts as blocks with visual node-based programming
- **Multi-Language Support** - Choose between Clojure and Lua
- **Lesson-Based Learning** - Progressive challenges with tutorials
- **Interactive Execution** - Write and run code directly in your browser
- **Chain Execution** - Connect script outputs to inputs, run entire pipelines
- **Progress Tracking** - Code and completion status saved locally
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
2. You'll see the **Scripts** view - your personal script workspace
3. Create scripts, run them, and manage your code
4. Click **Composer** to visually connect scripts
5. Click **Lessons** to learn with progressive challenges

## Scripts

The main view is a script editor with a tree-based file browser.

### Creating Scripts

1. Click the **+** button in the sidebar
2. Enter a name and choose a language (Clojure or Lua)
3. Write your code in the editor
4. Scripts auto-save as you type

### Running Scripts

1. Enter an input value (optional) - can be text or JSON
2. Click **Run** or press `Cmd/Ctrl + Enter`
3. Your code receives the input as the `input` variable
4. Output appears in the panel below

### Script Structure

```clojure
; Clojure - transform input
(str/upper-case input)
```

```lua
-- Lua - transform input
return string.upper(input)
```

## Composer

The Composer lets you connect scripts visually as a data flow pipeline.

### Creating Compositions

1. Click **Composer** in the top bar
2. Drag scripts from the sidebar onto the canvas
3. Each script becomes a block with input/output ports

### Built-in Blocks

- **Text Input** (📥) - Enter a value to start the chain
- **Text Output** (📤) - Display the final result

### Connecting Blocks

1. Drag from an **output port** (green) to an **input port** (blue)
2. Connections show as curved Bezier lines
3. Click a connection to delete it

### Running Chains

1. Click **▶** on any block to run it
2. Data flows downstream automatically
3. Each block receives the previous block's output as `input`

### Example Pipeline

```
[Text Input: "hello"] → [Script: uppercase] → [Text Output: "HELLO"]
```

## Lessons

Progressive coding challenges to learn Clojure and Lua.

### Learning Flow

Each slot has two parts:

1. **Lesson** - Read the tutorial explaining concepts with code examples
2. **Challenge** - Apply what you learned to solve a problem

## Language Tracks

### Clojure Track

Functional programming with immutable data structures:

1. **Expressions & Values** - Literals and prefix notation
2. **Arithmetic** - Math with prefix operators
3. **Vectors & First** - Collections and accessing elements
4. **Apply & Reduce** - Aggregating values
5. **Filter** - Keeping elements with predicates
6. **Map** - Transforming collections

Example:
```clojure
; Double each number
(map #(* % 2) [1 2 3])  ; => [2 4 6]
```

### Lua Track

Lightweight scripting with simple syntax:

1. **Values & Return** - Basic syntax and returning values
2. **Math Operators** - Arithmetic operations
3. **String Basics** - String manipulation
4. **Tables** - Lua's universal data structure
5. **Loops** - Iterating with for loops
6. **Accumulators** - Building results
7. **Conditionals** - If/else logic
8. **Filtering** - Selecting elements

Example:
```lua
-- Double a number
return input * 2
```

## Using ScrapStack

### Writing Code

Your code has access to:
- `input` - The test input value (changes for each test case)
- `log(value)` - Print debug messages to the console

Your code must return a value that will be validated against the expected output.

### Navigating

- Use **Prev/Next** buttons to move between slots
- Click **Slot List** to return to the main page
- Click **Change Language** to switch tracks
- Your progress is saved per language

### Tips

- Read the lesson before attempting the challenge
- Use `log(value)` to debug your code
- Check the console for detailed test results
- Use the hint button if stuck
- All tests must pass to complete a slot
- Your code is auto-saved as you type

## Adding New Content

### Adding a New Slot

Edit `slot-config.js` and add to the appropriate language array:

```javascript
{
  id: 7,
  title: "Your Challenge",
  description: "Brief description",
  difficulty: "intermediate",
  language: "clojure",
  lesson: `
# Lesson Title

Explain the concept here with examples:

\`\`\`clojure
(example-code)
\`\`\`

## Your Challenge
Describe what they need to do.
  `,
  inputs: ["test1", "test2"],
  validate: function(index, output) {
    const expected = /* calculate expected */;
    return output === expected;
  },
  starterCode: `; Starter code`,
  hint: "Helpful hint",
  tags: ["topic"]
}
```

### Adding a New Language

1. Create `shared/languages/yourlang.js`:
```javascript
export const yourlang = {
  name: 'yourlang',
  displayName: 'Your Lang',
  fileExtension: '.yl',
  async init(onLog) { /* init runtime */ },
  isReady() { return true; },
  async execute(code, context) {
    return { success: true, output: result, error: null };
  }
};
```

2. Add to `LANGUAGES` in `slot-config.js`
3. Register in `slot-template.html`
4. Add runtime CDN script if needed

## Technical Details

### Architecture

- **Scittle** - ClojureScript interpreter (SCI-based) for browser
- **Fengari** - Lua 5.3 interpreter compiled to JavaScript
- **Marked** - Markdown renderer for lessons
- **IndexedDB** - Local storage for code and progress
- **Ledger** - P2P presence system (WebRTC + CRDT)

### Data Storage

**IndexedDB: `scrapstack-slots` (version 4)**
- `slot_code` - User's code per language+slot
- `slot_progress` - Completion status per language+slot
- `preferences` - Selected language
- `user_scripts` - User's scripts (id, name, language, code)
- `compositions` - Visual compositions (id, name, blocks, connections)

### File Structure

```
scrapstack/
├── index.html              # Scripts view with tree browser + editor
├── composer.html           # Visual block composer
├── slot-template.html      # Lesson + challenge UI
├── slot-config.js          # Languages and lesson challenges
├── slot-engine.js          # Execution and validation
├── slot-persistence.js     # IndexedDB wrapper
├── app.js                  # P2P presence
├── shared/
│   ├── styles.css          # Styling (including lesson styles)
│   ├── language-registry.js # Language abstraction layer
│   └── languages/
│       ├── clojure.js      # Scittle runtime
│       └── lua.js          # Fengari runtime
├── README.md               # This file
└── CLAUDE.md               # Developer/AI agent guide
```

## Troubleshooting

### Code Not Running

- Check the console for syntax errors
- Ensure your code returns a value
- Try the hint for guidance

### Tests Failing

- Read the lesson carefully
- Use `log(input)` to see what you're receiving
- Check edge cases (empty arrays, zero, etc.)

### Clojure Lazy Sequences

If you see strange object output from `filter` or `map`, ensure the runtime properly converts lazy sequences (this is handled automatically).

### P2P Not Working

- Check browser console for connection errors
- Ensure WebRTC is not blocked
- Signaling server: `wss://drifting.ink/ws/signal`

## License

MIT

/**
 * Slot Configuration
 * Each slot has a lesson + challenge format
 */

export const LANGUAGES = {
  clojure: {
    name: 'clojure',
    displayName: 'Clojure',
    description: 'Functional programming with immutable data',
    icon: '(λ)'
  },
  lua: {
    name: 'lua',
    displayName: 'Lua',
    description: 'Lightweight scripting with simple syntax',
    icon: '🌙'
  }
};

export const SLOTS = {
  clojure: [
    {
      id: 1,
      title: "Expressions & Values",
      description: "Learn how Clojure expressions work",
      difficulty: "beginner",
      language: "clojure",
      lesson: `
# Expressions in Clojure

Everything in Clojure is an **expression** that returns a value.

## Literals
Simple values are just written as-is:
\`\`\`clojure
42        ; number
"hello"   ; string
true      ; boolean
\`\`\`

## Calling Functions
Functions use **prefix notation** with parentheses:
\`\`\`clojure
(+ 1 2)       ; => 3
(* 3 4)       ; => 12
(str "hi")    ; => "hi"
\`\`\`

The function name comes first, then the arguments.

## Your Challenge
Return the string \`"hello"\` — just write it as a literal!
      `,
      inputs: ["world", "there", "", "clojure"],
      validate: (index, output) => output === "hello",
      starterCode: `; Return the string "hello"
`,
      hint: "Just type: \"hello\"",
      tags: ["expressions", "literals"]
    },
    {
      id: 2,
      title: "Arithmetic",
      description: "Math with prefix notation",
      difficulty: "beginner",
      language: "clojure",
      lesson: `
# Arithmetic in Clojure

Math operators are just functions! They come **before** their arguments:

\`\`\`clojure
(+ 1 2)       ; => 3  (addition)
(- 10 3)      ; => 7  (subtraction)
(* 4 5)       ; => 20 (multiplication)
(/ 10 2)      ; => 5  (division)
\`\`\`

You can nest them:
\`\`\`clojure
(+ 1 (* 2 3)) ; => 7  (1 + (2 * 3))
\`\`\`

## Variables
The \`input\` variable contains your test input:
\`\`\`clojure
input         ; whatever was passed in
(* input 2)   ; double it
\`\`\`

## Your Challenge
Double the \`input\` number using multiplication.
      `,
      inputs: [5, 10, 0, -3, 100],
      validate: function(index, output) {
        return output === this.inputs[index] * 2;
      },
      starterCode: `; Double the input number
input`,
      hint: "Use (* input 2)",
      tags: ["math", "prefix-notation"]
    },
    {
      id: 3,
      title: "Vectors & First",
      description: "Working with lists of data",
      difficulty: "beginner",
      language: "clojure",
      lesson: `
# Vectors

Vectors are ordered collections, written with square brackets:

\`\`\`clojure
[1 2 3]           ; vector of numbers
["a" "b" "c"]     ; vector of strings
[]                ; empty vector
\`\`\`

## Getting Elements

Use \`first\` to get the first element:
\`\`\`clojure
(first [1 2 3])   ; => 1
(first ["a" "b"]) ; => "a"
\`\`\`

Use \`rest\` to get everything except the first:
\`\`\`clojure
(rest [1 2 3])    ; => (2 3)
\`\`\`

Use \`nth\` to get by index (0-based):
\`\`\`clojure
(nth [10 20 30] 0)  ; => 10
(nth [10 20 30] 2)  ; => 30
\`\`\`

## Your Challenge
Return the first element of \`input\` (a vector).
      `,
      inputs: [[1, 2, 3], ["a", "b"], [42], [10, 20, 30, 40]],
      validate: function(index, output) {
        return output === this.inputs[index][0];
      },
      starterCode: `; Get the first element of input
input`,
      hint: "Use (first input)",
      tags: ["vectors", "first"]
    },
    {
      id: 4,
      title: "Apply",
      description: "Spreading arguments to functions",
      difficulty: "intermediate",
      language: "clojure",
      lesson: `
# The + Function

\`+\` can take any number of arguments:
\`\`\`clojure
(+ 1 2)         ; => 3
(+ 1 2 3)       ; => 6
(+ 1 2 3 4 5)   ; => 15
(+)             ; => 0 (no args = identity)
\`\`\`

## The Problem
But what if your numbers are in a vector?
\`\`\`clojure
(+ [1 2 3])     ; ERROR! + expects numbers, not a vector
\`\`\`

## Apply to the Rescue

\`apply\` spreads a collection as arguments to a function:
\`\`\`clojure
(apply + [1 2 3])   ; => 6
; same as calling (+ 1 2 3)

(apply str ["a" "b" "c"])  ; => "abc"
; same as calling (str "a" "b" "c")
\`\`\`

## Your Challenge
Sum all numbers in \`input\` (a vector of numbers).
      `,
      inputs: [[1, 2, 3], [10, 20, 30], [], [5], [-1, 1, -1, 1]],
      validate: function(index, output) {
        return output === this.inputs[index].reduce((a, b) => a + b, 0);
      },
      starterCode: `; Sum all numbers in input
0`,
      hint: "Use (apply + input)",
      tags: ["apply", "reduce"]
    },
    {
      id: 5,
      title: "Filter",
      description: "Keeping elements that match",
      difficulty: "intermediate",
      language: "clojure",
      lesson: `
# Predicates

A predicate is a function that returns true or false:
\`\`\`clojure
(even? 4)      ; => true
(even? 3)      ; => false
(odd? 3)       ; => true
(pos? 5)       ; => true  (positive?)
(neg? -3)      ; => true  (negative?)
(zero? 0)      ; => true
\`\`\`

## Filter

\`filter\` keeps only elements where the predicate returns true:
\`\`\`clojure
(filter even? [1 2 3 4 5 6])
; => (2 4 6)

(filter pos? [-1 2 -3 4])
; => (2 4)
\`\`\`

## Your Challenge
Keep only the even numbers from \`input\`.
      `,
      inputs: [[1, 2, 3, 4, 5, 6], [1, 3, 5], [2, 4, 6], [], [7, 14, 21, 28]],
      validate: function(index, output) {
        const expected = this.inputs[index].filter(n => n % 2 === 0);
        if (!Array.isArray(output)) return false;
        return JSON.stringify(output) === JSON.stringify(expected);
      },
      starterCode: `; Keep only even numbers
input`,
      hint: "Use (filter even? input)",
      tags: ["filter", "predicates"]
    },
    {
      id: 6,
      title: "Map",
      description: "Transforming each element",
      difficulty: "intermediate",
      language: "clojure",
      lesson: `
# Map

\`map\` applies a function to every element:
\`\`\`clojure
(map inc [1 2 3])      ; => (2 3 4)
; inc adds 1 to a number

(map str [1 2 3])      ; => ("1" "2" "3")
; str converts to string
\`\`\`

## Anonymous Functions

For custom logic, use \`#(...)\` with \`%\` as the argument:
\`\`\`clojure
#(* % 2)              ; double a number
#(+ % 10)             ; add 10
#(str "hi " %)        ; prepend "hi "

(map #(* % 2) [1 2 3])    ; => (2 4 6)
(map #(* % %) [1 2 3])    ; => (1 4 9) - squaring
\`\`\`

## Your Challenge
Square each number in \`input\`. (Multiply it by itself)
      `,
      inputs: [[1, 2, 3], [4, 5], [0, 10], [-2, 2]],
      validate: function(index, output) {
        const expected = this.inputs[index].map(n => n * n);
        if (!Array.isArray(output)) return false;
        return JSON.stringify(output) === JSON.stringify(expected);
      },
      starterCode: `; Square each number in input
input`,
      hint: "Use (map #(* % %) input)",
      tags: ["map", "anonymous-functions"]
    }
  ],

  lua: [
    {
      id: 1,
      title: "Values & Return",
      description: "Learn basic Lua syntax",
      difficulty: "beginner",
      language: "lua",
      lesson: `
# Values in Lua

Lua has simple, familiar syntax:

## Literals
\`\`\`lua
42          -- number
"hello"     -- string
true        -- boolean
nil         -- null/nothing
\`\`\`

## Comments
\`\`\`lua
-- this is a comment
\`\`\`

## Return
Your code must \`return\` a value:
\`\`\`lua
return 42
return "hello"
return input    -- return whatever was passed in
\`\`\`

## Your Challenge
Return the string \`"hello"\`.
      `,
      inputs: ["world", "there", "", "lua"],
      validate: (index, output) => output === "hello",
      starterCode: `-- Return the string "hello"
return input`,
      hint: "Just type: return \"hello\"",
      tags: ["basics", "return"]
    },
    {
      id: 2,
      title: "Arithmetic",
      description: "Math operators in Lua",
      difficulty: "beginner",
      language: "lua",
      lesson: `
# Math in Lua

Standard operators, just like most languages:

\`\`\`lua
1 + 2       -- 3 (addition)
10 - 3      -- 7 (subtraction)
4 * 5       -- 20 (multiplication)
10 / 2      -- 5 (division)
10 % 3      -- 1 (modulo/remainder)
\`\`\`

## Variables
\`input\` contains your test value:
\`\`\`lua
input           -- the value passed in
input * 2       -- double it
input + 10      -- add 10
\`\`\`

## Your Challenge
Double the \`input\` number.
      `,
      inputs: [5, 10, 0, -3, 100],
      validate: function(index, output) {
        return output === this.inputs[index] * 2;
      },
      starterCode: `-- Double the input number
return input`,
      hint: "return input * 2",
      tags: ["math", "operators"]
    },
    {
      id: 3,
      title: "Strings",
      description: "String operations in Lua",
      difficulty: "beginner",
      language: "lua",
      lesson: `
# Strings in Lua

## Creating Strings
\`\`\`lua
"hello"           -- double quotes
'hello'           -- single quotes work too
\`\`\`

## String Functions
Lua has built-in string functions:
\`\`\`lua
string.reverse("hello")   -- "olleh"
string.upper("hello")     -- "HELLO"
string.lower("HELLO")     -- "hello"
string.len("hello")       -- 5
\`\`\`

## Concatenation
Use \`..\` to join strings:
\`\`\`lua
"hello" .. " " .. "world"   -- "hello world"
\`\`\`

## Your Challenge
Reverse the \`input\` string.
      `,
      inputs: ["hello", "world", "a", "", "lua"],
      validate: function(index, output) {
        return output === this.inputs[index].split('').reverse().join('');
      },
      starterCode: `-- Reverse the input string
return input`,
      hint: "return string.reverse(input)",
      tags: ["strings", "built-ins"]
    },
    {
      id: 4,
      title: "Tables & Loops",
      description: "Collections and iteration",
      difficulty: "intermediate",
      language: "lua",
      lesson: `
# Tables

Tables are Lua's only data structure — they're arrays AND dictionaries:

## As Arrays
\`\`\`lua
local nums = {1, 2, 3}    -- create a table
nums[1]                   -- 1 (Lua is 1-indexed!)
nums[2]                   -- 2
#nums                     -- 3 (length)
\`\`\`

## Building Tables
\`\`\`lua
local result = {}                    -- empty table
table.insert(result, 10)             -- {10}
table.insert(result, 20)             -- {10, 20}
\`\`\`

## For Loops
\`\`\`lua
for i = 1, 5 do
  -- i goes 1, 2, 3, 4, 5
end

for i = 1, #myTable do
  -- iterate over table indices
end
\`\`\`

## Your Challenge
Return a table of numbers from 1 to \`input\`.
If input is 3, return {1, 2, 3}.
      `,
      inputs: [3, 5, 1, 0, 4],
      validate: function(index, output) {
        const n = this.inputs[index];
        if (n <= 0) return Array.isArray(output) && output.length === 0;
        const expected = Array.from({length: n}, (_, i) => i + 1);
        if (!Array.isArray(output)) return false;
        return JSON.stringify(output) === JSON.stringify(expected);
      },
      starterCode: `-- Return {1, 2, ..., input}
local result = {}

return result`,
      hint: "for i = 1, input do table.insert(result, i) end",
      tags: ["tables", "loops"]
    },
    {
      id: 5,
      title: "Accumulator Pattern",
      description: "Building up a result in a loop",
      difficulty: "intermediate",
      language: "lua",
      lesson: `
# The Accumulator Pattern

A common pattern: start with a value, update it in a loop.

## Summing Numbers
\`\`\`lua
local sum = 0           -- start at 0
for i = 1, #input do
  sum = sum + input[i]  -- add each element
end
return sum
\`\`\`

## Counting Things
\`\`\`lua
local count = 0
for i = 1, #input do
  if input[i] > 10 then
    count = count + 1
  end
end
\`\`\`

## Building a String
\`\`\`lua
local result = ""
for i = 1, #input do
  result = result .. input[i]
end
\`\`\`

## Your Challenge
Sum all numbers in \`input\` (a table of numbers).
      `,
      inputs: [[1, 2, 3], [10, 20, 30], [], [5], [-1, 1, -1, 1]],
      validate: function(index, output) {
        return output === this.inputs[index].reduce((a, b) => a + b, 0);
      },
      starterCode: `-- Sum all numbers in input
local sum = 0
for i = 1, #input do
  -- add input[i] to sum
end
return sum`,
      hint: "sum = sum + input[i]",
      tags: ["accumulator", "loops"]
    },
    {
      id: 6,
      title: "Conditionals",
      description: "If/else logic",
      difficulty: "intermediate",
      language: "lua",
      lesson: `
# Conditionals

## If Statements
\`\`\`lua
if x > 10 then
  return "big"
end
\`\`\`

## If-Else
\`\`\`lua
if x > 10 then
  return "big"
else
  return "small"
end
\`\`\`

## Elseif Chain
\`\`\`lua
if x > 100 then
  return "huge"
elseif x > 10 then
  return "big"
else
  return "small"
end
\`\`\`

## Modulo
Use \`%\` to get the remainder:
\`\`\`lua
10 % 3    -- 1 (remainder of 10/3)
15 % 5    -- 0 (evenly divisible)
\`\`\`

## Your Challenge: FizzBuzz
- Return "Fizz" if divisible by 3
- Return "Buzz" if divisible by 5
- Return "FizzBuzz" if divisible by both
- Otherwise return the number as a string
      `,
      inputs: [3, 5, 15, 7, 30, 1],
      validate: function(index, output) {
        const n = this.inputs[index];
        let expected;
        if (n % 15 === 0) expected = "FizzBuzz";
        else if (n % 3 === 0) expected = "Fizz";
        else if (n % 5 === 0) expected = "Buzz";
        else expected = String(n);
        return output === expected;
      },
      starterCode: `-- FizzBuzz!
-- Check divisibility with %

return tostring(input)`,
      hint: "Check 15 first! if input % 15 == 0 then return \"FizzBuzz\" elseif ...",
      tags: ["conditionals", "fizzbuzz"]
    }
  ]
};

// Helper functions

export function getLanguages() {
  return Object.values(LANGUAGES);
}

export function getLanguage(name) {
  return LANGUAGES[name];
}

export function getSlotsForLanguage(language) {
  return SLOTS[language] || [];
}

export function getSlot(language, id) {
  const slots = SLOTS[language] || [];
  return slots.find(slot => slot.id === id);
}

export function getAllSlotIds(language) {
  return (SLOTS[language] || []).map(slot => slot.id);
}

export function getNextSlotId(language, currentId) {
  const slots = SLOTS[language] || [];
  const index = slots.findIndex(slot => slot.id === currentId);
  if (index === -1 || index === slots.length - 1) return null;
  return slots[index + 1].id;
}

export function getPreviousSlotId(language, currentId) {
  const slots = SLOTS[language] || [];
  const index = slots.findIndex(slot => slot.id === currentId);
  if (index <= 0) return null;
  return slots[index - 1].id;
}

export function getTotalSlots(language) {
  return (SLOTS[language] || []).length;
}

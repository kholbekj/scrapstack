/**
 * Slot Configuration
 * Each slot defines a coding challenge with multiple test inputs and validation
 */

export const SLOTS = [
  {
    id: 1,
    title: "Hello World",
    description: "Return the string 'world' regardless of input",
    difficulty: "beginner",
    language: "clojure",
    inputs: ["hello", "goodbye", "test", "anything"],
    validate: function(index, output) {
      return output === "world";
    },
    starterCode: `; Return "world" regardless of input
; Available: input, (log message)
(log input)
nil  ; Fix me!`,
    hint: "Simply return the string \"world\" - the input doesn't matter",
    tags: ["strings", "basics"]
  },

  {
    id: 2,
    title: "String Reversal",
    description: "Reverse any input string",
    difficulty: "beginner",
    language: "clojure",
    inputs: ["hello", "world", "a", "", "racecar"],
    validate: function(index, output) {
      const input = this.inputs[index];
      const expected = input.split('').reverse().join('');
      return output === expected;
    },
    starterCode: `; Reverse the input string
; Hint: Clojure has useful string functions
input  ; Fix me!`,
    hint: "Use (clojure.string/reverse s) or (apply str (reverse s))",
    tags: ["strings", "manipulation"]
  },

  {
    id: 3,
    title: "Number Doubling",
    description: "Double the input number",
    difficulty: "beginner",
    language: "clojure",
    inputs: [5, 10, 0, -3, 100],
    validate: function(index, output) {
      const input = this.inputs[index];
      return output === input * 2;
    },
    starterCode: `; Double the input number
input  ; Fix me!`,
    hint: "Use (* input 2) or (+ input input)",
    tags: ["math", "numbers"]
  },

  {
    id: 4,
    title: "List Sum",
    description: "Calculate the sum of all numbers in the input list",
    difficulty: "intermediate",
    language: "clojure",
    inputs: [
      [1, 2, 3, 4, 5],
      [10, 20, 30],
      [],
      [100],
      [-5, 5, 10]
    ],
    validate: function(index, output) {
      const input = this.inputs[index];
      const expected = input.reduce((sum, n) => sum + n, 0);
      return output === expected;
    },
    starterCode: `; Sum all numbers in the input list
; input is a vector like [1 2 3]
0  ; Fix me!`,
    hint: "Use (reduce + 0 input) or (apply + input)",
    tags: ["lists", "reduce", "math"]
  },

  {
    id: 5,
    title: "Filter Even Numbers",
    description: "Return only the even numbers from the input list",
    difficulty: "intermediate",
    language: "clojure",
    inputs: [
      [1, 2, 3, 4, 5, 6],
      [1, 3, 5],
      [2, 4, 6, 8],
      [],
      [10, 15, 20, 25]
    ],
    validate: function(index, output) {
      const input = this.inputs[index];
      const expected = input.filter(n => n % 2 === 0);

      if (!Array.isArray(output)) return false;
      if (output.length !== expected.length) return false;

      for (let i = 0; i < expected.length; i++) {
        if (output[i] !== expected[i]) return false;
      }

      return true;
    },
    starterCode: `; Filter even numbers from input list
; Return a new list with only even numbers
input  ; Fix me!`,
    hint: "Use (filter even? input) - even? is a built-in predicate",
    tags: ["lists", "filtering", "higher-order"]
  }
];

// Helper functions for slot navigation

export function getSlot(id) {
  return SLOTS.find(slot => slot.id === id);
}

export function getAllSlotIds() {
  return SLOTS.map(slot => slot.id);
}

export function getNextSlotId(currentId) {
  const index = SLOTS.findIndex(slot => slot.id === currentId);
  if (index === -1 || index === SLOTS.length - 1) return null;
  return SLOTS[index + 1].id;
}

export function getPreviousSlotId(currentId) {
  const index = SLOTS.findIndex(slot => slot.id === currentId);
  if (index <= 0) return null;
  return SLOTS[index - 1].id;
}

export function getTotalSlots() {
  return SLOTS.length;
}

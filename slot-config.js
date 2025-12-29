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
    inputs: ["hello", "goodbye", "test", "anything"],
    validate: function(index, output) {
      return output === "world";
    },
    starterCode: `-- Return 'world' regardless of input
-- Available: input, log(message)
log(input)
return nil  -- Fix me!`,
    hint: "Simply return the string 'world' - ignore the input",
    tags: ["strings", "basics"]
  },

  {
    id: 2,
    title: "String Reversal",
    description: "Reverse any input string",
    difficulty: "beginner",
    inputs: ["hello", "world", "a", "", "racecar"],
    validate: function(index, output) {
      const input = this.inputs[index];
      const expected = input.split('').reverse().join('');
      return output === expected;
    },
    starterCode: `-- Reverse the input string
-- Hint: Lua has built-in string functions
return input  -- Fix me!`,
    hint: "Lua provides string.reverse() function",
    tags: ["strings", "manipulation"]
  },

  {
    id: 3,
    title: "Number Doubling",
    description: "Double the input number",
    difficulty: "beginner",
    inputs: [5, 10, 0, -3, 100],
    validate: function(index, output) {
      const input = this.inputs[index];
      return output === input * 2;
    },
    starterCode: `-- Double the input number
-- input is a number
return input  -- Fix me!`,
    hint: "Multiply the input by 2",
    tags: ["math", "numbers"]
  },

  {
    id: 4,
    title: "List Sum",
    description: "Calculate the sum of all numbers in the input list",
    difficulty: "intermediate",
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
    starterCode: `-- Sum all numbers in input list
-- Lua tables are 1-indexed
-- Use #input for length
local sum = 0
for i = 1, #input do
  -- Add each number to sum
end
return sum`,
    hint: "Iterate through the list and accumulate the sum. Lua arrays are 1-indexed.",
    tags: ["lists", "iteration", "math"]
  },

  {
    id: 5,
    title: "Filter Even Numbers",
    description: "Return only the even numbers from the input list",
    difficulty: "intermediate",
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

      // Check if output is an array with the same elements
      if (!Array.isArray(output)) return false;
      if (output.length !== expected.length) return false;

      for (let i = 0; i < expected.length; i++) {
        if (output[i] !== expected[i]) return false;
      }

      return true;
    },
    starterCode: `-- Filter even numbers from input list
-- Use modulo operator (%) to check if even
local result = {}
for i = 1, #input do
  -- Check if input[i] is even, if so add to result
end
return result`,
    hint: "Use n % 2 == 0 to check if n is even. Use table.insert(result, value) to add items to the result list.",
    tags: ["lists", "filtering", "conditionals"]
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

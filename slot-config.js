/**
 * Slot Configuration
 * Each language has its own progression suited to its paradigm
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
      title: "Hello Clojure",
      description: "Return the string 'hello' regardless of input",
      difficulty: "beginner",
      language: "clojure",
      inputs: ["world", "there", "", "clojure"],
      validate: (index, output) => output === "hello",
      starterCode: `; Return the string "hello"
; The input doesn't matter for this one
input`,
      hint: "Just return a string literal: \"hello\"",
      tags: ["strings", "basics"]
    },
    {
      id: 2,
      title: "Double It",
      description: "Double the input number",
      difficulty: "beginner",
      language: "clojure",
      inputs: [5, 10, 0, -3, 100],
      validate: function(index, output) {
        return output === this.inputs[index] * 2;
      },
      starterCode: `; Double the input number
; Clojure uses prefix notation: (+ 1 2) = 3
input`,
      hint: "Use (* input 2) - multiplication comes first!",
      tags: ["math", "prefix-notation"]
    },
    {
      id: 3,
      title: "First Element",
      description: "Return the first element of the input list",
      difficulty: "beginner",
      language: "clojure",
      inputs: [[1, 2, 3], ["a", "b"], [42], [10, 20, 30, 40]],
      validate: function(index, output) {
        return output === this.inputs[index][0];
      },
      starterCode: `; Get the first element of the input vector
; input is something like [1 2 3]
input`,
      hint: "Use (first input) to get the first element",
      tags: ["lists", "first"]
    },
    {
      id: 4,
      title: "Sum a List",
      description: "Add up all numbers in the input list",
      difficulty: "intermediate",
      language: "clojure",
      inputs: [[1, 2, 3], [10, 20, 30], [], [5], [-1, 1, -1, 1]],
      validate: function(index, output) {
        return output === this.inputs[index].reduce((a, b) => a + b, 0);
      },
      starterCode: `; Sum all numbers in the input vector
; Hint: + can take multiple arguments
0`,
      hint: "Use (apply + input) - apply spreads the list as arguments to +",
      tags: ["lists", "apply", "reduce"]
    },
    {
      id: 5,
      title: "Keep the Evens",
      description: "Return only even numbers from the list",
      difficulty: "intermediate",
      language: "clojure",
      inputs: [[1, 2, 3, 4, 5, 6], [1, 3, 5], [2, 4, 6], [], [7, 14, 21, 28]],
      validate: function(index, output) {
        const expected = this.inputs[index].filter(n => n % 2 === 0);
        if (!Array.isArray(output)) return false;
        return JSON.stringify(output) === JSON.stringify(expected);
      },
      starterCode: `; Keep only even numbers from input
; Clojure has a built-in predicate for this
input`,
      hint: "Use (filter even? input) - even? checks if a number is even",
      tags: ["filter", "predicates", "higher-order"]
    },
    {
      id: 6,
      title: "Square Each",
      description: "Square every number in the list",
      difficulty: "intermediate",
      language: "clojure",
      inputs: [[1, 2, 3], [4, 5], [0, 10], [-2, 2]],
      validate: function(index, output) {
        const expected = this.inputs[index].map(n => n * n);
        if (!Array.isArray(output)) return false;
        return JSON.stringify(output) === JSON.stringify(expected);
      },
      starterCode: `; Square each number in the input vector
; Transform each element using a function
input`,
      hint: "Use (map #(* % %) input) - #(...) is an anonymous function, % is the argument",
      tags: ["map", "anonymous-functions", "higher-order"]
    }
  ],

  lua: [
    {
      id: 1,
      title: "Hello Lua",
      description: "Return the string 'hello' regardless of input",
      difficulty: "beginner",
      language: "lua",
      inputs: ["world", "there", "", "lua"],
      validate: (index, output) => output === "hello",
      starterCode: `-- Return the string "hello"
-- The input doesn't matter for this one
return input`,
      hint: "Just return a string literal: return \"hello\"",
      tags: ["strings", "basics"]
    },
    {
      id: 2,
      title: "Double It",
      description: "Double the input number",
      difficulty: "beginner",
      language: "lua",
      inputs: [5, 10, 0, -3, 100],
      validate: function(index, output) {
        return output === this.inputs[index] * 2;
      },
      starterCode: `-- Double the input number
return input`,
      hint: "Use input * 2",
      tags: ["math", "operators"]
    },
    {
      id: 3,
      title: "Reverse a String",
      description: "Reverse the input string",
      difficulty: "beginner",
      language: "lua",
      inputs: ["hello", "world", "a", "", "lua"],
      validate: function(index, output) {
        return output === this.inputs[index].split('').reverse().join('');
      },
      starterCode: `-- Reverse the input string
-- Lua has built-in string functions
return input`,
      hint: "Lua has string.reverse() built-in!",
      tags: ["strings", "built-ins"]
    },
    {
      id: 4,
      title: "Count to N",
      description: "Return a list of numbers from 1 to input",
      difficulty: "intermediate",
      language: "lua",
      inputs: [3, 5, 1, 0, 4],
      validate: function(index, output) {
        const n = this.inputs[index];
        if (n <= 0) return Array.isArray(output) && output.length === 0;
        const expected = Array.from({length: n}, (_, i) => i + 1);
        if (!Array.isArray(output)) return false;
        return JSON.stringify(output) === JSON.stringify(expected);
      },
      starterCode: `-- Return a list from 1 to input
-- If input is 3, return {1, 2, 3}
local result = {}
-- Use a for loop to build the list
return result`,
      hint: "Use: for i = 1, input do table.insert(result, i) end",
      tags: ["loops", "tables"]
    },
    {
      id: 5,
      title: "Sum a List",
      description: "Add up all numbers in the input list",
      difficulty: "intermediate",
      language: "lua",
      inputs: [[1, 2, 3], [10, 20, 30], [], [5], [-1, 1, -1, 1]],
      validate: function(index, output) {
        return output === this.inputs[index].reduce((a, b) => a + b, 0);
      },
      starterCode: `-- Sum all numbers in the input table
-- Lua tables are 1-indexed, #input gives the length
local sum = 0
for i = 1, #input do
  -- add input[i] to sum
end
return sum`,
      hint: "Inside the loop: sum = sum + input[i]",
      tags: ["loops", "accumulator"]
    },
    {
      id: 6,
      title: "FizzBuzz Single",
      description: "Return 'Fizz' if divisible by 3, 'Buzz' if by 5, 'FizzBuzz' if both, else the number as string",
      difficulty: "intermediate",
      language: "lua",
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
      starterCode: `-- Classic FizzBuzz for a single number
-- Return "Fizz", "Buzz", "FizzBuzz", or the number as string
-- Use % for modulo (remainder)
return tostring(input)`,
      hint: "Check divisible by 15 first! Use: if input % 15 == 0 then ... elseif input % 3 == 0 then ...",
      tags: ["conditionals", "modulo", "classic"]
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

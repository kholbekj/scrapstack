/**
 * Lua Runtime Module
 * Provides Lua interpreter functionality for slot execution
 */

let L = null; // Lua state
let consoleOutputCallback = null;

/**
 * Initialize Lua interpreter with slot-specific functions
 */
export function initLua(onConsoleOutput = null) {
  const fengari = window.fengari;
  const lua = fengari.lua;
  const lauxlib = fengari.lauxlib;
  const lualib = fengari.lualib;

  // Create new Lua state
  L = lauxlib.luaL_newstate();
  lualib.luaL_openlibs(L);

  // Store console output callback
  consoleOutputCallback = onConsoleOutput;

  // Register log() function
  lua.lua_pushcfunction(L, (L) => {
    const luaStr = lua.lua_tostring(L, 1);
    const message = fengari.to_jsstring(luaStr);
    if (consoleOutputCallback) {
      consoleOutputCallback(message);
    }
    return 0; // No return values
  });
  lua.lua_setglobal(L, fengari.to_luastring("log"));

  console.log('Lua initialized for slot execution');
  return L;
}

/**
 * Inject a value into Lua global namespace
 */
function injectGlobal(key, value) {
  if (!L) {
    throw new Error('Lua not initialized');
  }

  const fengari = window.fengari;
  const lua = fengari.lua;

  if (typeof value === 'string') {
    lua.lua_pushstring(L, fengari.to_luastring(value));
    lua.lua_setglobal(L, fengari.to_luastring(key));
  } else if (typeof value === 'number') {
    lua.lua_pushnumber(L, value);
    lua.lua_setglobal(L, fengari.to_luastring(key));
  } else if (Array.isArray(value)) {
    // Create Lua table from array
    lua.lua_newtable(L);
    value.forEach((item, index) => {
      lua.lua_pushnumber(L, index + 1); // Lua arrays are 1-indexed
      if (typeof item === 'string') {
        lua.lua_pushstring(L, fengari.to_luastring(item));
      } else if (typeof item === 'number') {
        lua.lua_pushnumber(L, item);
      } else if (Array.isArray(item)) {
        // Nested array
        lua.lua_newtable(L);
        item.forEach((subitem, subindex) => {
          lua.lua_pushnumber(L, subindex + 1);
          if (typeof subitem === 'string') {
            lua.lua_pushstring(L, fengari.to_luastring(subitem));
          } else if (typeof subitem === 'number') {
            lua.lua_pushnumber(L, subitem);
          } else {
            lua.lua_pushstring(L, fengari.to_luastring(String(subitem)));
          }
          lua.lua_settable(L, -3);
        });
      }
      lua.lua_settable(L, -3);
    });
    lua.lua_setglobal(L, fengari.to_luastring(key));
  } else {
    // Convert to string for other types
    lua.lua_pushstring(L, fengari.to_luastring(String(value)));
    lua.lua_setglobal(L, fengari.to_luastring(key));
  }
}

/**
 * Extract return value from Lua stack and convert to JavaScript
 */
function extractReturnValue() {
  const fengari = window.fengari;
  const lua = fengari.lua;

  // Check if there's a return value on the stack
  if (lua.lua_gettop(L) === 0) {
    return null;
  }

  const valueType = lua.lua_type(L, -1);

  let result;
  if (valueType === lua.LUA_TSTRING) {
    // String
    const luaStr = lua.lua_tostring(L, -1);
    result = fengari.to_jsstring(luaStr);
  } else if (valueType === lua.LUA_TNUMBER) {
    // Number
    result = lua.lua_tonumber(L, -1);
  } else if (valueType === lua.LUA_TBOOLEAN) {
    // Boolean
    result = lua.lua_toboolean(L, -1);
  } else if (valueType === lua.LUA_TTABLE) {
    // Table (convert to array or object)
    result = luaTableToJS(-1);
  } else {
    // Other types - convert to string
    const luaStr = lua.lua_tostring(L, -1);
    result = luaStr ? fengari.to_jsstring(luaStr) : null;
  }

  // Pop the value from stack
  lua.lua_pop(L, 1);

  return result;
}

/**
 * Convert Lua table to JavaScript array or object
 */
function luaTableToJS(index) {
  const fengari = window.fengari;
  const lua = fengari.lua;

  // Check if table is array-like (sequential numeric keys starting at 1)
  const len = lua.lua_rawlen(L, index);
  if (len > 0) {
    // Array-like table
    const arr = [];
    for (let i = 1; i <= len; i++) {
      lua.lua_rawgeti(L, index, i);
      const valueType = lua.lua_type(L, -1);

      if (valueType === lua.LUA_TSTRING) {
        const str = lua.lua_tostring(L, -1);
        arr.push(fengari.to_jsstring(str));
      } else if (valueType === lua.LUA_TNUMBER) {
        arr.push(lua.lua_tonumber(L, -1));
      } else if (valueType === lua.LUA_TBOOLEAN) {
        arr.push(lua.lua_toboolean(L, -1));
      } else if (valueType === lua.LUA_TTABLE) {
        arr.push(luaTableToJS(-1));
      }

      lua.lua_pop(L, 1);
    }
    return arr;
  } else {
    // Check if table is truly empty (no keys at all) -> return empty array
    lua.lua_pushnil(L);
    if (lua.lua_next(L, index < 0 ? index - 1 : index) === 0) {
      // Table is completely empty, treat as empty array
      return [];
    }
    // Table has keys but not sequential - pop key/value and iterate as object
    lua.lua_pop(L, 2);

    // Object-like table (has non-numeric or non-sequential keys)
    const obj = {};
    lua.lua_pushnil(L); // First key

    while (lua.lua_next(L, index < 0 ? index - 1 : index) !== 0) {
      // Key at -2, value at -1
      const keyType = lua.lua_type(L, -2);
      let key;

      if (keyType === lua.LUA_TSTRING) {
        key = fengari.to_jsstring(lua.lua_tostring(L, -2));
      } else if (keyType === lua.LUA_TNUMBER) {
        key = String(lua.lua_tonumber(L, -2));
      } else {
        lua.lua_pop(L, 1); // Pop value
        continue;
      }

      const valueType = lua.lua_type(L, -1);
      if (valueType === lua.LUA_TSTRING) {
        obj[key] = fengari.to_jsstring(lua.lua_tostring(L, -1));
      } else if (valueType === lua.LUA_TNUMBER) {
        obj[key] = lua.lua_tonumber(L, -1);
      } else if (valueType === lua.LUA_TBOOLEAN) {
        obj[key] = lua.lua_toboolean(L, -1);
      }

      lua.lua_pop(L, 1); // Pop value, keep key for next iteration
    }

    return obj;
  }
}

/**
 * Clear all globals (reset state between executions)
 */
function clearGlobals(globalsToClear = ['input', 'slot_id']) {
  if (!L) return;

  const fengari = window.fengari;
  const lua = fengari.lua;

  globalsToClear.forEach(key => {
    lua.lua_pushnil(L);
    lua.lua_setglobal(L, fengari.to_luastring(key));
  });
}

/**
 * Execute Lua code with context variables
 * @param {string} code - Lua code to execute
 * @param {object} context - Variables to inject (e.g., {input: "hello", slot_id: 1})
 * @returns {Promise<{success: boolean, output: any, error: string|null}>}
 */
export async function executeCode(code, context = {}) {
  if (!L) {
    throw new Error('Lua not initialized. Call initLua() first.');
  }

  try {
    const fengari = window.fengari;
    const lua = fengari.lua;
    const lauxlib = fengari.lauxlib;

    // Clear previous globals
    clearGlobals(Object.keys(context));

    // Inject context variables into Lua global namespace
    for (const [key, value] of Object.entries(context)) {
      injectGlobal(key, value);
    }

    // Execute the Lua code
    const status = lauxlib.luaL_dostring(L, fengari.to_luastring(code));

    if (status !== lua.LUA_OK) {
      // Lua execution error
      const err = lua.lua_tostring(L, -1);
      lua.lua_pop(L, 1);
      const errorMessage = fengari.to_jsstring(err);
      return {
        success: false,
        output: null,
        error: errorMessage
      };
    }

    // Extract return value if present
    const output = extractReturnValue();

    return {
      success: true,
      output: output,
      error: null
    };

  } catch (err) {
    return {
      success: false,
      output: null,
      error: err.message || err.toString()
    };
  }
}

/**
 * Get the current Lua state (for advanced usage)
 */
export function getLuaState() {
  return L;
}

/**
 * Reset Lua state (reinitialize from scratch)
 */
export function resetLua(onConsoleOutput = null) {
  L = null;
  return initLua(onConsoleOutput);
}

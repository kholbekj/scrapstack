/**
 * Lua Language Runtime
 * Uses Fengari (Lua 5.3 interpreter in JavaScript)
 */

let L = null;
let logCallback = null;

function injectGlobal(key, value) {
  const fengari = window.fengari;
  const lua = fengari.lua;

  if (typeof value === 'string') {
    lua.lua_pushstring(L, fengari.to_luastring(value));
  } else if (typeof value === 'number') {
    lua.lua_pushnumber(L, value);
  } else if (Array.isArray(value)) {
    lua.lua_newtable(L);
    value.forEach((item, index) => {
      lua.lua_pushnumber(L, index + 1); // Lua arrays are 1-indexed
      pushValue(item);
      lua.lua_settable(L, -3);
    });
  } else if (value === null || value === undefined) {
    lua.lua_pushnil(L);
  } else {
    lua.lua_pushstring(L, fengari.to_luastring(String(value)));
  }
  lua.lua_setglobal(L, fengari.to_luastring(key));
}

function pushValue(value) {
  const fengari = window.fengari;
  const lua = fengari.lua;

  if (typeof value === 'string') {
    lua.lua_pushstring(L, fengari.to_luastring(value));
  } else if (typeof value === 'number') {
    lua.lua_pushnumber(L, value);
  } else if (Array.isArray(value)) {
    lua.lua_newtable(L);
    value.forEach((item, index) => {
      lua.lua_pushnumber(L, index + 1);
      pushValue(item);
      lua.lua_settable(L, -3);
    });
  } else {
    lua.lua_pushstring(L, fengari.to_luastring(String(value)));
  }
}

function extractReturnValue() {
  const fengari = window.fengari;
  const lua = fengari.lua;

  if (lua.lua_gettop(L) === 0) {
    return null;
  }

  const result = luaToJS(-1);
  lua.lua_pop(L, 1);
  return result;
}

function luaToJS(index) {
  const fengari = window.fengari;
  const lua = fengari.lua;

  const valueType = lua.lua_type(L, index);

  if (valueType === lua.LUA_TSTRING) {
    return fengari.to_jsstring(lua.lua_tostring(L, index));
  } else if (valueType === lua.LUA_TNUMBER) {
    return lua.lua_tonumber(L, index);
  } else if (valueType === lua.LUA_TBOOLEAN) {
    return lua.lua_toboolean(L, index);
  } else if (valueType === lua.LUA_TTABLE) {
    return luaTableToJS(index);
  } else if (valueType === lua.LUA_TNIL) {
    return null;
  } else {
    const str = lua.lua_tostring(L, index);
    return str ? fengari.to_jsstring(str) : null;
  }
}

function luaTableToJS(index) {
  const fengari = window.fengari;
  const lua = fengari.lua;

  const len = lua.lua_rawlen(L, index);
  if (len > 0) {
    // Array-like table
    const arr = [];
    for (let i = 1; i <= len; i++) {
      lua.lua_rawgeti(L, index, i);
      arr.push(luaToJS(-1));
      lua.lua_pop(L, 1);
    }
    return arr;
  } else {
    // Check if truly empty
    lua.lua_pushnil(L);
    const adjustedIndex = index < 0 ? index - 1 : index;
    if (lua.lua_next(L, adjustedIndex) === 0) {
      return [];
    }
    lua.lua_pop(L, 2);

    // Object-like table
    const obj = {};
    lua.lua_pushnil(L);
    while (lua.lua_next(L, adjustedIndex) !== 0) {
      const keyType = lua.lua_type(L, -2);
      let key;
      if (keyType === lua.LUA_TSTRING) {
        key = fengari.to_jsstring(lua.lua_tostring(L, -2));
      } else if (keyType === lua.LUA_TNUMBER) {
        key = String(lua.lua_tonumber(L, -2));
      } else {
        lua.lua_pop(L, 1);
        continue;
      }
      obj[key] = luaToJS(-1);
      lua.lua_pop(L, 1);
    }
    return obj;
  }
}

export const lua = {
  name: 'lua',
  displayName: 'Lua',
  fileExtension: '.lua',

  async init(onLog) {
    const fengari = window.fengari;
    if (!fengari) {
      throw new Error('Fengari not loaded. Add the Fengari script to your HTML.');
    }

    const { lua: luaLib, lauxlib, lualib } = fengari;

    L = lauxlib.luaL_newstate();
    lualib.luaL_openlibs(L);
    logCallback = onLog;

    // Register log() function
    luaLib.lua_pushcfunction(L, (state) => {
      const msg = luaLib.lua_tostring(state, 1);
      const str = fengari.to_jsstring(msg);
      if (logCallback) logCallback(str);
      return 0;
    });
    luaLib.lua_setglobal(L, fengari.to_luastring('log'));

    console.log('Lua runtime initialized');
  },

  isReady() {
    return L !== null;
  },

  async execute(code, context = {}) {
    if (!L) {
      throw new Error('Lua not initialized');
    }

    try {
      const fengari = window.fengari;
      const { lua: luaLib, lauxlib } = fengari;

      // Inject context variables
      for (const [key, value] of Object.entries(context)) {
        injectGlobal(key, value);
      }

      // Execute code
      const status = lauxlib.luaL_dostring(L, fengari.to_luastring(code));

      if (status !== luaLib.LUA_OK) {
        const err = luaLib.lua_tostring(L, -1);
        luaLib.lua_pop(L, 1);
        return {
          success: false,
          output: null,
          error: fengari.to_jsstring(err)
        };
      }

      return {
        success: true,
        output: extractReturnValue(),
        error: null
      };
    } catch (err) {
      return {
        success: false,
        output: null,
        error: err.message
      };
    }
  },

  // Syntax example for hints
  examples: {
    comment: '-- comment',
    variableDeclaration: 'local x = 5',
    functionDefinition: 'function foo(x) return x * 2 end',
    arrayLiteral: '{1, 2, 3}',
    arrayAccess: 'arr[1]  -- 1-indexed',
    loop: 'for i = 1, #arr do ... end',
  }
};

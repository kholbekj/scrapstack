/**
 * Clojure Language Runtime
 * Uses Scittle (ClojureScript interpreter for browsers, built on SCI)
 */

let scittle = null;
let logCallback = null;

export const clojure = {
  name: 'clojure',
  displayName: 'Clojure',
  fileExtension: '.clj',

  async init(onLog) {
    logCallback = onLog;

    // Scittle exposes itself on window.scittle
    if (!window.scittle) {
      throw new Error('Scittle not loaded. Add the Scittle script to your HTML.');
    }
    scittle = window.scittle;
    console.log('Clojure (Scittle) runtime initialized');
  },

  isReady() {
    return scittle !== null;
  },

  async execute(code, context = {}) {
    if (!scittle) {
      throw new Error('Clojure not initialized');
    }

    const logs = [];

    try {
      // Build Clojure code that defines our context variables
      const contextDefs = Object.entries(context)
        .map(([key, value]) => `(def ${key} ${jsToClojureLiteral(value)})`)
        .join('\n');

      // Define a log function that captures output
      const logFn = (...args) => {
        const msg = args.map(a => formatValue(a)).join(' ');
        logs.push(msg);
        if (logCallback) logCallback(msg);
      };

      // Store log function globally so Clojure can call it
      window.__scrapstack_log = logFn;

      // Wrap user code with context definitions and log function
      // Force realization of lazy sequences and convert to JS before returning
      const wrappedCode = `
        (def log (fn [& args] (js/window.__scrapstack_log.apply nil (clj->js args))))
        ${contextDefs}
        (let [__result__ (do ${code})]
          (clj->js (if (seq? __result__) (vec __result__) __result__)))
      `;

      // Evaluate using Scittle
      const result = scittle.core.eval_string(wrappedCode);

      return {
        success: true,
        output: clojureToJS(result),
        error: null
      };
    } catch (err) {
      return {
        success: false,
        output: null,
        error: err.message || String(err)
      };
    }
  },

  examples: {
    comment: '; comment',
    variableDeclaration: '(def x 5)',
    functionDefinition: '(defn foo [x] (* x 2))',
    arrayLiteral: '[1 2 3]',
    arrayAccess: '(nth arr 0)  ; 0-indexed',
    loop: '(map f coll)',
  }
};

/**
 * Convert JS value to Clojure literal string
 */
function jsToClojureLiteral(value) {
  if (value === null || value === undefined) {
    return 'nil';
  }
  if (typeof value === 'string') {
    return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  if (typeof value === 'number') {
    return String(value);
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  if (Array.isArray(value)) {
    const items = value.map(jsToClojureLiteral).join(' ');
    return `[${items}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value)
      .map(([k, v]) => `:${k} ${jsToClojureLiteral(v)}`)
      .join(' ');
    return `{${entries}}`;
  }
  return String(value);
}

/**
 * Convert Clojure value back to JS
 */
function clojureToJS(value) {
  if (value === null || value === undefined) {
    return null;
  }

  // Check if it's a ClojureScript data structure
  if (typeof value === 'object' && value !== null) {
    // Try to convert using clj->js if available
    if (scittle && scittle.core && scittle.core.clj__GT_js) {
      try {
        const converted = scittle.core.clj__GT_js(value);
        return converted;
      } catch (e) {
        // Fall through to manual conversion
      }
    }

    // Check for vector/list (has -nth or similar)
    if (typeof value.forEach === 'function' || Array.isArray(value)) {
      const arr = [];
      value.forEach(item => arr.push(clojureToJS(item)));
      return arr;
    }
  }

  return value;
}

/**
 * Format a value for display
 */
function formatValue(value) {
  if (value === null || value === undefined) {
    return 'nil';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value)) {
    return '[' + value.map(formatValue).join(' ') + ']';
  }
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

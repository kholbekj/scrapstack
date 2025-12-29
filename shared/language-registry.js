/**
 * Language Registry
 * Manages runtime interpreters for different languages
 *
 * Each language must implement:
 * - name: string
 * - init(onLog): Promise<void> - Initialize the runtime
 * - execute(code, context): Promise<{success, output, error}>
 * - isReady(): boolean
 */

const languages = new Map();
let currentLanguage = null;
let logCallback = null;

/**
 * Register a language runtime
 */
export function registerLanguage(language) {
  if (!language.name) {
    throw new Error('Language must have a name');
  }
  languages.set(language.name, language);
}

/**
 * Get a registered language by name
 */
export function getLanguage(name) {
  return languages.get(name);
}

/**
 * Get all registered language names
 */
export function getLanguageNames() {
  return Array.from(languages.keys());
}

/**
 * Initialize a language runtime
 */
export async function initLanguage(name, onLog) {
  const language = languages.get(name);
  if (!language) {
    throw new Error(`Language '${name}' not registered`);
  }

  logCallback = onLog;
  await language.init(onLog);
  currentLanguage = language;
  return language;
}

/**
 * Execute code in the current language
 */
export async function executeCode(code, context) {
  if (!currentLanguage) {
    throw new Error('No language initialized');
  }
  return currentLanguage.execute(code, context);
}

/**
 * Get the current language
 */
export function getCurrentLanguage() {
  return currentLanguage;
}

/**
 * Switch to a different language (reinitializes if needed)
 */
export async function switchLanguage(name, onLog) {
  if (currentLanguage?.name === name && currentLanguage.isReady()) {
    return currentLanguage;
  }
  return initLanguage(name, onLog || logCallback);
}

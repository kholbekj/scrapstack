/**
 * Slot Engine
 * Handles code execution, validation, and test result aggregation
 * Supports multiple languages via the language registry
 */

import { switchLanguage, executeCode, getLanguage } from './shared/language-registry.js';

export class SlotEngine {
  constructor(slotConfig) {
    this.config = slotConfig;
    this.logs = [];
    this.isInitialized = false;
    this.language = slotConfig.language || 'clojure';
  }

  /**
   * Initialize the language runtime for this slot
   */
  async initialize() {
    if (this.isInitialized) return;

    await switchLanguage(this.language, (message) => {
      this.logs.push(message);
    });

    this.isInitialized = true;
  }

  /**
   * Reset state and clear logs
   */
  reset() {
    this.logs = [];
  }

  /**
   * Run all test cases for the current slot
   */
  async runAllTests(userCode) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    this.logs = [];
    const testResults = [];
    let passCount = 0;

    for (let i = 0; i < this.config.inputs.length; i++) {
      const result = await this.runSingleTest(userCode, i);
      testResults.push(result);

      if (result.passed) {
        passCount++;
      }
    }

    return {
      testResults,
      allPassed: passCount === this.config.inputs.length,
      passCount,
      totalCount: this.config.inputs.length,
      logs: [...this.logs]
    };
  }

  /**
   * Run a single test case
   */
  async runSingleTest(userCode, index) {
    const input = this.config.inputs[index];

    try {
      const context = {
        input: input,
        slot_id: this.config.id
      };

      const executionResult = await executeCode(userCode, context);

      if (!executionResult.success) {
        return {
          index,
          input,
          output: null,
          passed: false,
          error: executionResult.error
        };
      }

      const output = executionResult.output;

      let validationPassed = false;
      try {
        validationPassed = this.config.validate.call(this.config, index, output);
      } catch (validationError) {
        return {
          index,
          input,
          output,
          passed: false,
          error: `Validation error: ${validationError.message}`
        };
      }

      return {
        index,
        input,
        output,
        passed: validationPassed,
        error: null
      };

    } catch (err) {
      return {
        index,
        input,
        output: null,
        passed: false,
        error: err.message || err.toString()
      };
    }
  }

  /**
   * Get the language display name
   */
  getLanguageDisplayName() {
    const lang = getLanguage(this.language);
    return lang?.displayName || this.language;
  }

  /**
   * Format a value for display
   */
  static formatValue(value) {
    if (value === null || value === undefined) {
      return 'nil';
    } else if (typeof value === 'string') {
      return `"${value}"`;
    } else if (Array.isArray(value)) {
      if (value.length === 0) {
        return '[]';
      }
      const items = value.map(item => SlotEngine.formatValue(item)).join(' ');
      return `[${items}]`;
    } else if (typeof value === 'object') {
      return JSON.stringify(value);
    } else {
      return String(value);
    }
  }

  /**
   * Format a test result for display
   */
  static formatTestResult(testResult) {
    const inputStr = SlotEngine.formatValue(testResult.input);
    const outputStr = SlotEngine.formatValue(testResult.output);

    if (testResult.error) {
      return `Test ${testResult.index + 1}: ${inputStr} → Error: ${testResult.error}`;
    } else if (testResult.passed) {
      return `Test ${testResult.index + 1}: ${inputStr} → ${outputStr} ✓`;
    } else {
      return `Test ${testResult.index + 1}: ${inputStr} → ${outputStr} ✗ Failed`;
    }
  }
}

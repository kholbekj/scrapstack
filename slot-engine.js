/**
 * Slot Engine
 * Handles code execution, validation, and test result aggregation
 */

import { initLua, executeCode, resetLua } from './shared/lua-runtime.js';

export class SlotEngine {
  constructor(slotConfig) {
    this.config = slotConfig;
    this.logs = [];
    this.isInitialized = false;
  }

  /**
   * Initialize the Lua runtime
   */
  initialize() {
    if (this.isInitialized) return;

    // Initialize Lua with console output callback
    initLua((message) => {
      this.logs.push(message);
    });

    this.isInitialized = true;
  }

  /**
   * Reset Lua state and clear logs
   */
  reset() {
    this.logs = [];
    if (this.isInitialized) {
      resetLua((message) => {
        this.logs.push(message);
      });
    }
  }

  /**
   * Run all test cases for the current slot
   * @param {string} userCode - User's Lua code
   * @returns {Promise<{testResults: Array, allPassed: boolean, passCount: number, totalCount: number, logs: Array}>}
   */
  async runAllTests(userCode) {
    if (!this.isInitialized) {
      this.initialize();
    }

    // Clear logs from previous run
    this.logs = [];

    const testResults = [];
    let passCount = 0;

    // Run each test case
    for (let i = 0; i < this.config.inputs.length; i++) {
      const result = await this.runSingleTest(userCode, i);
      testResults.push(result);

      if (result.passed) {
        passCount++;
      }
    }

    const allPassed = passCount === this.config.inputs.length;

    return {
      testResults,
      allPassed,
      passCount,
      totalCount: this.config.inputs.length,
      logs: [...this.logs]
    };
  }

  /**
   * Run a single test case
   * @param {string} userCode - User's Lua code
   * @param {number} index - Index of the test input in config.inputs
   * @returns {Promise<{index: number, input: any, output: any, passed: boolean, error: string|null}>}
   */
  async runSingleTest(userCode, index) {
    const input = this.config.inputs[index];

    try {
      // Execute the code with the input injected
      const context = {
        input: input,
        slot_id: this.config.id
      };

      const executionResult = await executeCode(userCode, context);

      if (!executionResult.success) {
        // Lua execution error
        return {
          index,
          input,
          output: null,
          passed: false,
          error: executionResult.error
        };
      }

      const output = executionResult.output;

      // Validate the output using the slot's validation function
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
   * Format a value for display (handles arrays, strings, numbers)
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
      const items = value.map(item => SlotEngine.formatValue(item)).join(', ');
      return `[${items}]`;
    } else if (typeof value === 'object') {
      return JSON.stringify(value);
    } else {
      return String(value);
    }
  }

  /**
   * Generate human-readable test result summary
   * @param {object} testResult - Single test result
   * @returns {string}
   */
  static formatTestResult(testResult) {
    const inputStr = SlotEngine.formatValue(testResult.input);
    const outputStr = SlotEngine.formatValue(testResult.output);

    if (testResult.error) {
      return `Test ${testResult.index + 1}: ${inputStr} → Error: ${testResult.error}`;
    } else if (testResult.passed) {
      return `Test ${testResult.index + 1}: ${inputStr} → ${outputStr} ✓`;
    } else {
      return `Test ${testResult.index + 1}: ${inputStr} → ${outputStr} ✗ Failed validation`;
    }
  }

  /**
   * Get all test results formatted for console display
   * @param {Array} testResults - Array of test result objects
   * @returns {string[]}
   */
  static formatAllTestResults(testResults) {
    return testResults.map(result => SlotEngine.formatTestResult(result));
  }
}

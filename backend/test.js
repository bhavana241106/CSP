/**
 * SmartWaste Automated Test Suite Runner
 * Sets NODE_ENV to 'test' to guarantee isolation on a dedicated test database (smartwaste_test).
 */
process.env.NODE_ENV = 'test';
process.env.PORT = process.env.PORT || 5000;

console.log('[SmartWaste Test Runner] Running in test mode against isolated database (smartwaste_test)...');

// Import and run the self-contained audit test suite
require('./tests/audit.test.js');

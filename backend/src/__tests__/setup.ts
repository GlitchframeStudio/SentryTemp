/**
 * Jest Test Setup
 * Configures global test environment and mocks
 */

// Mock the database module BEFORE any imports
// PENDING: This global mock breaks integration tests. Unit tests should mock this individually if needed.
// jest.mock('../config/database', () => {
//   const mockQuery = jest.fn();
//   
//   return {
//     query: mockQuery,
//     pool: {
//       query: mockQuery,
//       connect: jest.fn(),
//       end: jest.fn(),
//     },
//   };
// });

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
process.env.JWT_SECRET = 'test-secret';
process.env.PORT = '5003';

// Global test timeout
jest.setTimeout(10000);

// Suppress console logs during tests (optional)
// global.console = {
//   ...console,
//   log: jest.fn(),
//   error: jest.fn(),
//   warn: jest.fn(),
// };


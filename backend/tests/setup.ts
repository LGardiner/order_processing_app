// Test setup file
// Set NODE_ENV to test
process.env.NODE_ENV = 'test';

beforeEach(() => {
  // Reset any global state before each test
  jest.clearAllMocks();
});

afterAll(() => {
  // Clean up any resources after all tests
  // Force exit to prevent hanging
  setTimeout(() => {
    process.exit(0);
  }, 100);
});

// Increase timeout for integration tests
jest.setTimeout(10000);

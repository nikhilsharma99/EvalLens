module.exports = {
  testDir: "./tests",
  testMatch: "flow.spec.cjs",
  workers: 1,
  expect: { timeout: 6000 },
  timeout: 60000,
  use: {
    actionTimeout: 7000,
    baseURL: "http://127.0.0.1:8149",
    channel: process.env.CI ? undefined : "chrome",
    viewport: { width: 1440, height: 940 },
  },
};

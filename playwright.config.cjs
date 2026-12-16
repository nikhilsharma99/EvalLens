module.exports = {
  testMatch: "flow.spec.cjs",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:8149",
    channel: process.env.CI ? undefined : "chrome",
    viewport: { width: 1440, height: 940 },
  },
};

import { defineConfig, devices } from "@playwright/test";

const jsonOutput = process.env.PLAYWRIGHT_JSON_OUTPUT_FILE;
const reporters: Array<[string, Record<string, string>] | [string]> = [["list"]];
if (jsonOutput) {
  reporters.push(["json", { outputFile: jsonOutput }]);
} else {
  reporters.push(["json", { outputFile: "playwright-report.json" }]);
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: false,
  retries: 0,
  workers: 1,
  reporter: reporters,
  use: {
    baseURL: process.env.UI_BASE_URL || process.env.BASE_URL || "http://127.0.0.1:3000",
    ...devices["Desktop Chrome"],
    browserName: "chromium",
    trace: "off",
  },
});

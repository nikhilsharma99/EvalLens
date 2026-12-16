const { test, expect } = require("@playwright/test");
const { PDFDocument } = require("pdf-lib");
const fs = require("node:fs");
const Papa = require("papaparse");
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator("h1").waitFor();
});
test("navigation, tablet and themes", async ({ page: p }) => {
  let errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.reload({ waitUntil: "networkidle" });
  if (process.env.SHOTS) await p.screenshot({ path: "screens/overview.png" });
  for (let a of await p.locator("aside a").all()) {
    await a.click();
    await expect(p.locator("h1")).toHaveText(await a.getAttribute("title"));
  }
  await p.getByTitle("Defects").click();
  await p.getByText("Kanban").click();
  await p.getByLabel("Theme").click();
  if (process.env.SHOTS) await p.screenshot({ path: "screens/defects.png" });
  await p.setViewportSize({ width: 820, height: 1100 });
  await p.reload({ waitUntil: "networkidle" });
  for (let a of await p.locator("aside a").all()) {
    await a.click();
    await expect(p.locator("h1")).toHaveText(await a.getAttribute("title"));
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(820);
  }
  expect(errors).toEqual([]);
});
test("run a selected case and persist", async ({ page: p }) => {
  await p.getByTitle("Test execution").click();
  await p.getByRole("checkbox").nth(1).check();
  await p.getByText("Run selected (1)").click();
  await expect(p.getByText("1 completed")).toBeVisible();
  await p.reload();
  await p.getByTitle("Results").click();
  await expect(p.locator("tbody tr").first()).toContainText("Replay");
});
test("manual failure through resolution", async ({ page: p }) => {
  await p.getByTitle("Playground").click();
  await p.getByLabel("Expected result").fill("€75");
  await p.getByLabel("Actual output").fill("€57");
  await p.getByText("Evaluate", { exact: true }).click();
  await p.getByText("File defect", { exact: true }).click();
  await p.getByLabel("Status").selectOption("Resolved");
  await p.getByText("Save defect").click();
  await expect(p.getByText("Defect updated")).toBeVisible();
});
test("report opens as PDF, CSV and JSON", async ({ page: p }) => {
  await p.getByTitle("Reports").click();
  await p.waitForSelector("table");
  for (let format of ["CSV", "JSON"]) {
    let event = p.waitForEvent("download");
    await p.getByText(format, { exact: true }).click();
    let text = fs.readFileSync(await (await event).path(), "utf8");
    let data =
      format === "CSV"
        ? Papa.parse(text, { header: true }).data
        : JSON.parse(text);
    expect(data.length).toBeGreaterThanOrEqual(150);
    expect(data[0].methodology).toContain("reference");
  }
  let pdf = await PDFDocument.load(
    await p.pdf({ format: "A4", printBackground: true }),
  );
  expect(pdf.getPageCount()).toBeGreaterThan(1);
});
test("compare and review two manual responses", async ({ page: p }) => {
  await p.getByTitle("Model comparison").click();
  await p.getByLabel("Expected result").fill("Paris");
  await p.getByLabel("Actual output").first().fill("Paris");
  await p.getByLabel("Actual output").last().fill("Lyon");
  await p.getByText("Compare", { exact: true }).click();
  await expect(p.locator(".plots h2").first()).toContainText("Pass");
  await expect(p.locator(".plots h2").last()).toContainText("Fail");
  await p.getByText("Review", { exact: true }).first().click();
  await p.getByLabel("Factual", { exact: true }).selectOption("Pass");
  await p.getByLabel("Comment").fill("Verified against the reference");
  await p.getByText("Save review", { exact: false }).click();
  await expect(p.getByText("Review saved")).toBeVisible();
});
test("case export, import and delete", async ({ page: p }) => {
  await p.getByTitle("Test library").click();
  await p.getByLabel("Search").fill("T-001");
  let event = p.waitForEvent("download");
  await p.getByText("Export CSV").click();
  let buffer = fs.readFileSync(await (await event).path());
  p.on("dialog", (d) => d.accept());
  await p
    .locator("input[type=file]")
    .setInputFiles({ name: "case.csv", mimeType: "text/csv", buffer });
  await expect(p.getByText("Imported 1")).toBeVisible();
  await p.getByLabel("Search").fill("Polite reminder");
  await expect(p.locator("tbody tr")).toHaveCount(2);
  await p.getByText("Delete", { exact: true }).last().click();
  await expect(p.locator("tbody tr")).toHaveCount(1);
});

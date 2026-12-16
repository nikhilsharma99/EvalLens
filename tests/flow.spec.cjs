const { test, expect } = require("@playwright/test");
const { PDFDocument } = require("pdf-lib");
const fs = require("node:fs");
const Papa = require("papaparse");
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator("h1").waitFor();
});
test("inspect library, example result and saved comparison", async ({
  page: p,
}) => {
  const photo = async (name) => {
    await p.evaluate(() => document.fonts.ready);
    if (process.env.SHOTS)
      await p.screenshot({ path: "docs/screenshots/" + name + ".png" });
  };
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.getByTitle("Test library").click();
  await photo("library");
  await p.getByLabel("Search").fill("Invoice amount");
  await p.getByText("Edit", { exact: true }).click();
  await p.getByLabel("Actual output").fill("Zahlen Sie $45");
  await photo("playground");
  await p.getByTitle("Results").click();
  await p.getByLabel("statuses").selectOption("Fail");
  await p.getByText("Inspect", { exact: true }).first().click();
  await photo("results");
  await p.getByTitle("Model comparison").click();
  await p.getByText("Invoice amount", { exact: true }).click();
  await expect(p.locator(".plots section").first()).toBeVisible();
  await p
    .locator(".plots")
    .evaluate((el) => el.scrollIntoView({ block: "start" }));
  await photo("comparison");
  await p.getByTitle("Reports").click();
  await photo("reports");
});
test("navigation, tablet and themes", async ({ page: p }) => {
  let errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.reload({ waitUntil: "networkidle" });
  if (process.env.SHOTS)
    await p.screenshot({ path: "docs/screenshots/overview.png" });
  for (let a of await p.locator("aside a").all()) {
    await a.click();
    await expect(p.locator("h1")).toHaveText(await a.getAttribute("title"));
  }
  await p.getByTitle("Defects").click();
  await p.getByText("Kanban").click();
  await p.getByLabel("Theme").click();
  if (process.env.SHOTS)
    await p.screenshot({ path: "docs/screenshots/defects.png" });
  await p.setViewportSize({ width: 820, height: 1100 });
  await p.reload({ waitUntil: "networkidle" });
  for (let a of await p.locator("aside a").all()) {
    await a.click();
    await expect(p.locator("h1")).toHaveText(await a.getAttribute("title"));
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(820);
  }
  await p.getByTitle("Documentation").click();
  await p.getByLabel("Search").fill("Why does Replay");
  await expect(p.getByText("Why does Replay score so well?")).toBeVisible();
  await expect(p.locator("article")).not.toContainText("TASKS");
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
for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [768, 1024],
  [390, 844],
]) {
  test("all views fit " + width + "px", async ({ page: p }) => {
    const issues = [];
    p.on("pageerror", (e) => issues.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text());
    });
    p.on("response", (x) => {
      if (x.status() >= 400) issues.push(x.url());
    });
    await p.setViewportSize({ width, height });
    await p.reload({ waitUntil: "networkidle" });
    for (const a of await p.locator("aside a").all()) {
      await a.click();
      const name = await a.getAttribute("title");
      await expect(p.locator("h1")).toHaveText(name);
      if (process.env.SHOTS && name === "Overview" && width === 390)
        await p.screenshot({ path: "docs/screenshots/mobile.png" });
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
        name,
      ).toBeLessThanOrEqual(width);
    }
    expect(issues).toEqual([]);
  });
}
test("edit, challenge, file, retest and close", async ({ page: p }) => {
  const nav = (name) => p.getByTitle(name).click();
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const search = () => p.getByLabel("Search").fill("Station fare");
  await nav("Test library");
  await click("New case");
  await p.getByLabel("Title").fill("Station fare");
  await p.getByLabel("Expected result").fill("EUR 50");
  await click("Save as case");
  await search();
  await click("Edit");
  await p
    .getByLabel("Source content")
    .fill("Price for two tickets at EUR 25 each");
  await click("Update case");
  await expect(p.getByText(/^Saved T-/)).toBeVisible();
  await nav("Test execution");
  await search();
  await p.getByLabel("Provider").selectOption("Challenge");
  await click("Run");
  await expect(p.getByText("1 completed")).toBeVisible();
  await nav("Results");
  await search();
  await click("Inspect");
  await click("File defect");
  await p.getByLabel("Status").selectOption("Retest");
  await click("Save defect");
  await expect(p.getByText("Defect updated")).toBeVisible();
  await nav("Test execution");
  await search();
  await p.getByLabel("Provider").selectOption("Replay");
  await click("Run");
  await expect(p.getByText("1 completed")).toBeVisible();
  await nav("Results");
  await expect(p.locator("tbody tr").first()).toContainText("Pass");
  await nav("Defects");
  await search();
  await click("Manage");
  await p.getByLabel("Status").selectOption("Closed");
  await click("Save defect");
  await expect(p.locator("tbody tr").first()).toContainText("Closed");
});
test("pagination, filter reset, weights and report variants", async ({
  page: p,
}) => {
  await p.getByTitle("Results").click();
  await p.getByText("Next", { exact: true }).click();
  await expect(p.locator(".pager")).toContainText("26 to 50");
  await p.getByLabel("languages").selectOption("Hindi");
  await expect(p.locator("tbody tr")).not.toHaveCount(0);
  await p.getByText("Clear", { exact: true }).click();
  await expect(p.locator(".pager")).toContainText("1 to 25");
  await p.getByTitle("Settings").click();
  await p.getByLabel("Coverage").fill("7");
  await p.reload();
  await expect(p.getByLabel("Coverage")).toHaveValue("7");
  // Keep the twelve downloads independent of Chromium's per-page download limits.
  const browser = p.context().browser();
  for (let i = 0; i < 6; i++) {
    await test.step("Export report " + (i + 1), async () => {
      const reportPage = await browser.newPage();
      try {
        await reportPage.goto(new URL("/#Reports", p.url()).href);
        const selector = reportPage.getByLabel("Report", { exact: true });
        const [name] = await selector.selectOption({ index: i });
        await expect(reportPage.locator("table")).toBeVisible();
        for (const format of ["CSV", "JSON"]) {
          await test.step(name + " " + format, async () => {
            const button = reportPage.getByRole("button", {
              name: format,
              exact: true,
            });
            await expect(button).toBeEnabled();
            const [file] = await Promise.all([
              reportPage.waitForEvent("download", { timeout: 10000 }),
              button.click(),
            ]);
            expect(file.suggestedFilename()).toBe(
              name + "." + format.toLowerCase(),
            );
            const text = fs.readFileSync(await file.path(), "utf8");
            const rows =
              format === "CSV"
                ? Papa.parse(text, { header: true }).data
                : JSON.parse(text);
            expect(rows[0].methodology).toContain("reference");
            expect(rows[0].report).toBe(name);
          });
        }
        expect(
          (await PDFDocument.load(await reportPage.pdf())).getPageCount(),
        ).toBeGreaterThan(0);
      } finally {
        await reportPage.close();
      }
    });
  }
});
test("French ticket price and Polish directions walkthrough", async ({
  page: p,
}) => {
  const nav = (name) => p.getByTitle(name).click();
  await nav("Documentation");
  await p.getByText("Try a translation test", { exact: true }).click();
  await expect(p.getByText("1. Run a French baseline")).toBeVisible();
  await expect(
    p.getByText("Future development", { exact: true }),
  ).toBeVisible();
  for (const [provider, status] of [
    ["Replay", "Pass"],
    ["Challenge", "Fail"],
  ]) {
    await nav("Test execution");
    await p.getByLabel("languages").selectOption("French");
    await p.getByLabel("Search").fill("T-020");
    await p.getByLabel("Provider").selectOption(provider);
    await p.getByRole("button", { name: "Run", exact: true }).click();
    await expect(p.getByText("1 completed")).toBeVisible();
    await nav("Results");
    await expect(p.locator("tbody tr").first()).toContainText(status);
    await expect(p.locator("tbody tr").first()).toContainText("Ticket price");
  }
  await nav("Test library");
  await p.getByLabel("languages").selectOption("Polish");
  await p.getByLabel("Search").fill("T-024");
  await p.getByText("Edit", { exact: true }).click();
  await p
    .getByLabel("Actual output")
    .fill("Skr\u0119\u0107 w prawo przy mo\u015bcie.");
  await p.getByText("Evaluate", { exact: true }).click();
  await expect(p.locator("mark").filter({ hasText: "prawo" })).toBeVisible();
});

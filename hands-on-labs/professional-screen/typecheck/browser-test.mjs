import { chromium } from "playwright";
import { createServer } from "vite";
import { spawn } from "node:child_process";
import { readFile, writeFile, cp } from "node:fs/promises";
import assert from "node:assert/strict";
import { resolve } from "node:path";

const lab = resolve(process.env.LAB_DIR);
const backend = spawn("python", [resolve(lab, "server.py")], { stdio: "inherit" });
let vite;
let browser;
try {
  // Wait for the real HTTP lab before rendering; never fake report results.
  const deadline = Date.now() + 10_000;
  for (;;) {
    try {
      if ((await fetch("http://127.0.0.1:8765/api/orders")).ok) break;
    } catch {}
    if (Date.now() >= deadline) throw new Error("API startup failed");
    await new Promise((r) => setTimeout(r, 100));
  }
  const html = await readFile(resolve(lab, "event-controls.html"), "utf8");
  for (const [name, script] of [["js", "events-js.mjs"], ["jq", "events-jq.mjs"], ["ts", "events-ts.ts"]]) {
    await cp(resolve(lab, script), script);
    await writeFile(name + ".html", '<!doctype html><html><head><meta charset="utf-8"><title>Events</title></head><body>' + html + '<script type="module" src="/' + script + '"></script></body></html>');
  }
  for (const file of ["report-client.mjs", "report-client.ts"]) await cp(resolve(lab, file), file);
  vite = await createServer({ configFile: false, server: {
    host: "127.0.0.1", port: 5173, strictPort: true,
    proxy: { "/api": { target: "http://127.0.0.1:8765" } },
  } });
  await vite.listen();
  browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_BIN ? { executablePath: process.env.CHROMIUM_BIN } : {}) });
  for (const name of ["js", "jq", "ts"]) {
    const page = await browser.newPage({ acceptDownloads: true });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("http://127.0.0.1:5173/" + name + ".html");
    await page.waitForFunction(() => document.querySelector("#status")?.textContent === "Found 2");
    assert.equal(await page.locator("#results tr").count(), 2);
    // A table pointer/keyboard action opens the authorized native dialog.
    await page.locator("#results tr").first().click();
    await page.waitForSelector("#detail[open]");
    await page.locator("#detail button").click();
    // Keyboard column resize changes actual grid geometry.
    const width = await page.locator("#col-customer").evaluate((el) => parseFloat(el.style.width));
    await page.locator("#resize").press("ArrowRight");
    assert.ok(await page.locator("#col-customer").evaluate((el) => parseFloat(el.style.width)) > width);
    // Unsupported mode must clear rows and chart instead of pretending SQL results are external hits.
    await page.locator("#engine").selectOption("elastic");
    await page.waitForFunction(() => document.querySelector("#status")?.textContent.includes("unavailable"));
    assert.equal(await page.locator("#results tr").count(), 0);
    await page.locator("#engine").selectOption("sql");
    await page.waitForFunction(() => document.querySelector("#status")?.textContent === "Found 2");
    // Calendar and select filter use the actual SQL endpoint.
    await page.locator("#customers").selectOption("Kim");
    await page.waitForFunction(() => document.querySelector("#status")?.textContent === "Found 1");
    assert.equal(await page.locator("#results tr").count(), 1);
    // A real async report request, status poll and browser download.
    const downloading = page.waitForEvent("download");
    await page.locator("#report-start").click();
    const download = await downloading;
    assert.equal(download.suggestedFilename(), "report.xlsx");
    assert.equal(await download.failure(), null);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(name + ": browser event, grid, errors and XLSX report OK");
  }
} finally {
  await browser?.close();
  await vite?.close();
  backend.kill();
}

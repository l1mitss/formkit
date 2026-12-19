// Run with a static web server at port 8000.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch(
  process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN, args: ["--disable-gpu"] }
    : {},
);
try {
  const p = await browser.newPage();
  await p.goto("http://127.0.0.1:8000");
  await p.locator("#submit").click();
  assert.match(await p.innerText("#message"), /Check/);
  await p.getByLabel("Display name").fill("Amar");
  await p.getByLabel("Default view").selectOption("Reports");
  await p.getByLabel("Daily", { exact: true }).focus();
  await p.keyboard.press("ArrowRight");
  await p.getByRole("switch").focus();
  await p.keyboard.press("Space");
  await p.click("#submit");
  const msg = await p.innerText("#message");
  assert.match(msg, /display = Amar.*view = Reports.*digest = Weekly/);
  assert(!msg.includes("updates"));
  await p.getByText("Range slider", { exact: true }).click();
  await p.getByRole("slider", { name: "Daily limit" }).focus();
  await p.keyboard.press("ArrowRight");
  assert.equal(await p.innerText("fk-range output"), "5");
  await p.getByText("Text area", { exact: true }).click();
  await p.getByLabel("Notes").fill("hello");
  assert.equal(await p.innerText("fk-area output"), "5 characters");
  await p.click("#dark");
  await p.click("#compact");
  assert.match(await p.innerText("#code"), /--space: 6px/);
  console.log("Validation, keyboard, submission, counters and snippets passed");
} finally {
  await browser.close();
}

import binary from "@sparticuz/chromium";
import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch(
  process.env.CHROME
    ? { executablePath: process.env.CHROME }
    : {
        executablePath: await binary.executablePath(),
        args: [...binary.args, "--enable-unsafe-swiftshader"],
      },
);
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 720 },
    offline: true,
  });
  const errors = [];
  page.setDefaultTimeout(150000);
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(msg.text());
      console.log(msg.text().slice(0, 1200));
    }
  });
  await page.goto(pathToFileURL(resolve("Void-Salvager.html")).href);
  await page.screenshot({ path: "menu.png" });
  assert.equal(await page.locator("#difficulty").inputValue(), "1");
  await page.selectOption("#difficulty", "0");
  await page.click("#launch");
  await page.keyboard.press("Space");
  await page.keyboard.press("h");
  await page.keyboard.press("e");
  await page.waitForFunction(
    () => parseInt(document.querySelector("#fp").textContent) <= 90,
  );
  await page.keyboard.down("w");
  await page.waitForFunction(() =>
    document.querySelector("#count").textContent.startsWith("1 /"),
  );
  await page.keyboard.up("w");
  assert.match(await page.locator("#score").textContent(), /100 PTS/);
  console.log(
    "Offline delivery passed",
    await page.locator("#debug").textContent(),
  );
  await page.keyboard.press("c");
  await page.keyboard.press("f");
  await page.waitForFunction(() =>
    document.querySelector("#assist").textContent.includes("OFF"),
  );
  await page.keyboard.press("f");
  await page.keyboard.press("c");
  const stats = await page.evaluate(async () => {
    const frames = [];
    let prev = performance.now();
    while (frames.length < 120 && frames.reduce((a, b) => a + b, 0) < 12000) {
      await new Promise(requestAnimationFrame);
      const t = performance.now();
      frames.push(t - prev);
      prev = t;
    }
    return {
      samples: frames.length,
      fps: (1000 * frames.length) / frames.reduce((a, b) => a + b),
      p95ms: frames.sort((a, b) => a - b)[Math.floor(frames.length * 0.95)],
    };
  });
  console.log(stats);
  const passed = stats.fps >= 59 && stats.p95ms <= 18;
  console.log("60 FPS target:", passed ? "PASS" : "MISSED");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#title").textContent(), "Flight paused");
  assert.deepEqual(errors, []);
  if (process.env.REQUIRE_60) assert.ok(passed);
} finally {
  await browser.close();
}

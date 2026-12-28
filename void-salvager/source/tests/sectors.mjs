// Build a temporary in-memory fixture. Only this test has access to the live simulation.
import { build } from "esbuild";
import fs from "node:fs";
import assert from "node:assert/strict";
import binary from "@sparticuz/chromium";
import { chromium } from "playwright";
const fixture = await build({
  stdin: {
    contents:
      fs.readFileSync("src/main.ts", "utf8") +
      `
window.runScenario=()=>{
 const snapshots=[]
 const record=()=>snapshots.push([config.sector,config.quota,config.interval,threats.wells.length,threats.bots.length,banked,delivered])
 launch()
 record()
 // Position one load at the dock per tick to exercise the real banking and reset paths.
 for(let i=0;i<35;i++){
 const l=loads.find(l=>l.alive&&!stolen(l))
 if(!l)throw Error('No salvage available')
 ship.p.copy(bay.position);ship.p.z+=6;ship.v.setScalar(0)
 l.p.copy(bay.position);l.drifting=true;l.v.setScalar(0);cargo=l;attempts++
 step()
 if(banked===0)record()
 }
 dev=true
 const before=ship.fuel
 keys.add('ShiftLeft');keys.add('KeyW');step();keys.clear()
 const boosted=ship.v.length()
 threats.bots[0].p.copy(ship.p);emp()
 const stunned=threats.bots[0].stunned
 const spent=before-ship.fuel
 frame(performance.now())
 const telemetry=$('debug').innerText
 finish('Run complete')
 return {snapshots,boosted,spent,stunned,telemetry,summary:$('stats').textContent}
}
`,
    resolveDir: process.cwd() + "/src",
    loader: "ts",
  },
  bundle: true,
  write: false,
  format: "iife",
});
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
    viewport: { width: 800, height: 500 },
    offline: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.setContent(
    fs
      .readFileSync("index.html", "utf8")
      .replace(/<script[^>]*><\/script>/, "")
      .replace(/<link[^>]*>/, ""),
  );
  await page.addScriptTag({ content: fixture.outputFiles[0].text });
  const r = await page.evaluate(() => window.runScenario());
  console.log(r);
  assert.deepEqual(r.snapshots, [
    [1, 5, 45, 0, 2, 0, 0],
    [2, 6, 40, 1, 3, 0, 5],
    [3, 7, 35, 2, 4, 0, 11],
    [4, 8, 30, 2, 5, 0, 18],
    [5, 9, 28, 2, 6, 0, 26],
    [6, 10, 28, 2, 7, 0, 35],
  ]);
  assert.ok(r.boosted > 0.7 && r.spent > 10 && r.stunned === 6);
  assert.match(r.telemetry, /2 wells/);
  assert.match(r.summary, /35 DELIVERED/);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

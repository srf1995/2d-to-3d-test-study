import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 960, height: 540 } });
p.on("pageerror", (e) => console.error(e));
p.on("console", (m) => {
  if (m.type() === "error") console.error(m.text());
});
await p.goto("http://localhost:5173");
await p.waitForFunction(() => window.READY, null, { timeout: 10000 });
await p.evaluate(() => window.scrollTo(0, 7000));
await p.waitForFunction(() => scrollY === 7000);
await p.reload();
await p.waitForFunction(() => window.READY);
await p.waitForTimeout(700);
if (await p.evaluate(() => scrollY !== 0 || document.querySelector("footer").hidden))
  throw Error("Reload did not return to the opening view");
const samples = await p.evaluate(() =>
  Array.from({ length: 401 }, (_, i) => window.probe(17000 * (0.3 + i / 1000))[0][1]),
);
for (let i = 1; i < samples.length; i++) {
  const step = samples[i - 1] - samples[i];
  if (!(step > 0.05 && step < 0.5)) throw Error("Midpoint camera discontinuity");
}
const check = async (delta, expected) => {
  await p.mouse.wheel(0, delta);
  await p.waitForFunction((y) => scrollY === y, expected, { timeout: 3000 });
  await p.waitForTimeout(200);
  await p.screenshot({ path: "work/scroll" + expected + ".jpg" });
};
await check(0, 0);
for (const y of [1800, 3600, 5400, 7200, 9000, 10800, 12600])
  await check(1800, y);
await check(1400, 14000);
await p.waitForTimeout(450);
if ((await p.evaluate(() => scrollY)) !== 14000) throw Error("drift");
await check(-500, 13500);
await check(-14000, 0);
if (await p.locator("input,time,.play").count()) throw Error("player controls");
await browser.close();
console.log("scroll passed");

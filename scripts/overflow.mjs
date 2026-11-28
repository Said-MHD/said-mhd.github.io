// Diagnostic mobile : mesure le débordement horizontal après chaque étape et nomme les éléments fautifs.
import { chromium } from "playwright";
const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(process.argv[2] || "http://localhost:4173/", { waitUntil: "networkidle" });
const culprits = () => p.evaluate(() => {
  const W = window.innerWidth, res = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.right <= W + 1 || r.width === 0) continue;
    let clipped = false;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (/(auto|hidden|scroll|clip)/.test(s.overflowX) && a.getBoundingClientRect().right <= W + 1) { clipped = true; break; }
    }
    if (!clipped) res.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)} pos=${getComputedStyle(el).position} right=${Math.round(r.right)}`);
  }
  return { sw: document.documentElement.scrollWidth - W, list: res.slice(0, 6) };
});
const step = async (n) => { const c = await culprits(); console.log(`${n}: débordement ${c.sw} px`); c.list.forEach((x) => console.log("   " + x)); };
await p.locator(".sql-input input").waitFor(); await step("après animation");
await p.locator(".examples button").nth(1).click(); await step("après requête certifs");
await p.locator("#skills").scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); await step("après graphique");
await p.locator(".ask-fab").click(); await step("après Ask Said");
await b.close();

// Parcours réel dans un navigateur : animation, console SQL, assistant, langue, mobile.
// Usage : node scripts/e2e.mjs [url]   (le site doit tourner : npm run preview)
import { chromium } from "playwright";

const url = process.argv[2] || "http://localhost:4173/";
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let ok = 0, ko = 0;
const check = (n, c, x = "") => { c ? ok++ : ko++; console.log(`${c ? "✅" : "❌"} ${n}${x ? "  → " + x : ""}`); };

for (const vp of [{ name: "ordinateur", width: 1440, height: 900 }, { name: "mobile", width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport: vp, locale: "fr-FR" });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" || /hydrat/i.test(m.text())) errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  console.log(`--- ${vp.name}`);
  const input = page.locator(".sql-input input");
  await input.waitFor({ timeout: 8000 });
  check("animation terminée, console prête", await input.isVisible());
  check("ligne de profil affichée", (await page.locator(".result tbody").innerText()).includes("Said Mhamdi"));
  await input.fill("SELECT title FROM projects WHERE stack LIKE '%FastAPI%';");
  await input.press("Enter");
  const res = await page.locator(".result tbody").innerText();
  check("requête tapée → DSCS", res.includes("DSCS"), res.replace(/\s+/g, " ").slice(0, 60));
  await input.fill("SELECT * FROM salary"); await input.press("Enter");
  check("clin d'œil salary", (await page.locator(".sql-err").innerText()).includes("permission"));
  await page.locator(".examples button").nth(1).click();
  check("exemple cliquable (certifs)", (await page.locator(".result tbody tr").count()) === 4);
  await page.locator("#skills").scrollIntoViewIfNeeded(); await page.waitForTimeout(1500);
  const w = await page.locator(".bar-fill.hot").evaluate((e) => e.getBoundingClientRect().width);
  check("graphique animé (barre Python)", w > 50, `${Math.round(w)} px`);
  await page.locator(".ask-fab").click();
  await page.locator(".ask input").fill("tes certifs ?"); await page.locator(".ask input").press("Enter");
  check("Ask Said répond", (await page.locator(".msg.bot").last().innerText()).includes("AWS"));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("pas de débordement horizontal", overflow <= 1, `${overflow} px`);
  await page.screenshot({ path: `${process.env.TEMP || "."}/portfolio-${vp.name}.png`, fullPage: false });
  check("aucune erreur console / hydratation", errors.length === 0, errors.slice(0, 2).join(" | "));
  await page.close();
}
await browser.close();
console.log(`\n${ok} OK, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);

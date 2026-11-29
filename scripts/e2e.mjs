// Parcours réel dans un navigateur (ordinateur + mobile) : console SQL, navigation multi-pages,
// historique, chargement direct d'une page, compétences sans pourcentage, débordement, erreurs console.
// Usage : node scripts/e2e.mjs [url]   (le site doit tourner : npm run preview)
import { chromium } from "playwright";

const base = (process.argv[2] || "http://localhost:4173/").replace(/\/$/, "");
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let ok = 0, ko = 0;
const check = (n, c, x = "") => { c ? ok++ : ko++; console.log(`${c ? "✅" : "❌"} ${n}${x ? "  → " + x : ""}`); };
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const vp of [{ name: "ordinateur", width: 1440, height: 900 }, { name: "mobile", width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport: vp, locale: "fr-FR" });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" || /hydrat/i.test(m.text())) errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  console.log(`--- ${vp.name}`);
  const wide = [];

  // accueil + console
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const input = page.locator(".sql-input input");
  await input.waitFor({ timeout: 8000 });
  check("accueil : console prête après l'animation", await input.isVisible());
  await input.fill("SELECT title FROM projects WHERE made_at = 'ESPRIT';"); await input.press("Enter");
  check("requête tapée → 2 projets ESPRIT", (await page.locator(".result tbody tr").count()) === 2);
  await input.fill("SELECT * FROM salary"); await input.press("Enter");
  check("clin d'œil salary", (await page.locator(".sql-err").innerText()).includes("permission"));
  check("2 projets phares sur l'accueil", (await page.locator(".featured .proj").count()) === 2);
  if ((await overflow(page)) > 1) wide.push("/");

  // navigation par les liens (barre latérale sur ordinateur, onglets sur mobile)
  const nav = vp.width > 900 ? ".side nav" : ".tabs";
  await page.locator(`${nav} a[href="/projects/"]`).first().click();
  await page.waitForURL("**/projects/");
  check("lien → /projects/ sans rechargement", (await page.locator(".archive tbody tr").count()) === 6, page.url());
  check("titre de l'onglet mis à jour", (await page.title()).startsWith("Projets"));
  if ((await overflow(page)) > 1) wide.push("/projects");

  await page.locator('.archive a[href="/projects/dscs/"]').click();
  await page.waitForURL("**/projects/dscs/");
  check("étude de cas DSCS", (await page.locator("h1").innerText()).includes("DSCS"));
  await page.locator(".pager a.right").click();
  await page.waitForURL("**/projects/saidsense/");
  check("projet suivant → SaidSense", (await page.locator("h1").innerText()).includes("SaidSense"));
  if ((await overflow(page)) > 1) wide.push("/projects/saidsense");
  await page.goBack(); await page.waitForURL("**/projects/dscs/");
  check("bouton Retour du navigateur", (await page.locator("h1").innerText()).includes("DSCS"));

  for (const [path, name] of [["/journey", "parcours"], ["/certifications", "certifications"], ["/skills", "compétences"], ["/contact", "contact"]]) {
    await page.goto(base + path + "/", { waitUntil: "networkidle" });
    check(`chargement direct ${path}`, (await page.locator("main h1").count()) === 1);
    if ((await overflow(page)) > 1) wide.push(path);
    if (name === "certifications") check("4 certifications", (await page.locator(".certs tbody tr").count()) === 4);
    if (name === "compétences") {
      const txt = await page.locator("main").innerText();
      check("aucun « % » sur la page Compétences", !txt.includes("%"));
      check("compétences reliées à des preuves", (await page.locator(".ev").count()) >= 15, `${await page.locator(".ev").count()} liens`);
      await page.locator('.ev[href="/projects/dscs/"]').first().click();
      await page.waitForURL("**/projects/dscs/");
      check("une preuve mène au projet", (await page.locator("h1").innerText()).includes("DSCS"));
    }
  }
  await page.goto(base + "/projects/dscs/", { waitUntil: "networkidle" });
  check("chargement direct d'une étude de cas", (await page.locator(".decisions li").count()) === 4);
  const html = await (await page.request.get(base + "/projects/dscs/")).text();
  check("HTML pré-rendu avec son propre titre", /<title>DSCS[^<]*Étude de cas/.test(html));

  await page.locator(".ask-fab").click();
  await page.locator(".ask input").fill("tes certifs ?"); await page.locator(".ask input").press("Enter");
  check("Ask Said répond", (await page.locator(".msg.bot").last().innerText()).includes("AWS"));
  check("aucun débordement horizontal (toutes pages)", wide.length === 0, wide.join(", "));
  check("aucune erreur console / hydratation", errors.length === 0, errors.slice(0, 2).join(" | "));
  await page.screenshot({ path: `${process.env.TEMP || "."}/portfolio-${vp.name}.png` });
  await page.close();
}
await browser.close();
console.log(`\n${ok} OK, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);

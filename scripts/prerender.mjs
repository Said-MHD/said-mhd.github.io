// Une page HTML par adresse (/, /projects, /projects/dscs…), chacune avec son titre, sa description,
// son URL canonique et son contenu déjà rendu ; plus 404.html et sitemap.xml.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve, join } from "node:path";

const SITE = "https://said-mhd.github.io";
const { render, meta, routes } = await import(pathToFileURL(resolve("dist-ssr/entry-server.js")).href);
const template = readFileSync(resolve("dist/index.html"), "utf8");
const marker = '<div id="root"></div>';
if (!template.includes(marker)) throw new Error("marqueur #root introuvable");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function page(url, { noindex = false } = {}) {
  const { title, description } = meta(url);
  const canon = SITE + (url === "/" ? "/" : url + "/");
  let html = template
    .replace(/<title>.*?<\/title>/s, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${canon}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${canon}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(marker, `<div id="root">${render(url)}</div>`);
  if (noindex) html = html.replace(/(<meta name="robots" content=")[^"]*/, "$1noindex, follow");
  return html;
}

const list = routes();
for (const url of list) {
  const dir = url === "/" ? resolve("dist") : resolve("dist", "." + url);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), page(url));
}
writeFileSync(resolve("dist/404.html"), page("/404", { noindex: true }));
const today = new Date().toISOString().slice(0, 10);
writeFileSync(resolve("dist/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${list.map((u) => `  <url><loc>${SITE}${u === "/" ? "/" : u + "/"}</loc><lastmod>${today}</lastmod><priority>${u === "/" ? "1.0" : u.split("/").length > 2 ? "0.6" : "0.8"}</priority></url>`).join("\n")}
</urlset>
`);
rmSync(resolve("dist-ssr"), { recursive: true, force: true });
console.log(`pré-rendu OK : ${list.length} pages + 404.html + sitemap.xml`);

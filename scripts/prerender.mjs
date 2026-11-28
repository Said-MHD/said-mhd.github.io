// Insère le HTML rendu de la page dans dist/index.html : le contenu s'affiche avant le JavaScript
// (plus rapide, et lisible par les moteurs de recherche et les aperçus de liens).
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const { render } = await import(pathToFileURL(resolve("dist-ssr/entry-server.js")).href);
const page = resolve("dist/index.html");
const html = readFileSync(page, "utf8");
const marker = '<div id="root"></div>';
if (!html.includes(marker)) throw new Error("marqueur #root introuvable dans dist/index.html");
writeFileSync(page, html.replace(marker, `<div id="root">${render()}</div>`));
rmSync(resolve("dist-ssr"), { recursive: true, force: true });
console.log("pré-rendu OK :", readFileSync(page, "utf8").length, "octets");

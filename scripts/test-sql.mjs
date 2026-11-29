// Tests du moteur SQL de la console. Usage : npm run test:sql
import { build } from "vite";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { rmSync } from "node:fs";

await build({ logLevel: "silent", build: { ssr: "src/sql.ts", outDir: ".sqltest", emptyOutDir: true } });
const { run, examples } = await import(pathToFileURL(resolve(".sqltest/sql.js")).href);
rmSync(".sqltest", { recursive: true, force: true });

let ok = 0, ko = 0;
const check = (name, cond, extra = "") => { cond ? ok++ : ko++; console.log(`${cond ? "✅" : "❌"} ${name}${extra ? "  → " + extra : ""}`); };
const rows = (q, lang = "fr") => { const r = run(q, lang); return r.kind === "rows" ? r.rows : r; };

// chaque exemple proposé doit marcher
for (const q of examples) { const r = run(q, "fr"); check(`exemple « ${q} »`, r.kind === "rows" && r.rows.length > 0, r.kind === "rows" ? `${r.rows.length} lignes` : r.message); }

let r = rows("SELECT title FROM projects WHERE stack LIKE '%FastAPI%'");
check("LIKE trouve DSCS", Array.isArray(r) && r.length === 1 && r[0].title.startsWith("DSCS"), JSON.stringify(r));
r = rows("select title, year from projects where year >= 2026 order by title asc");
check("minuscules + >= + ORDER BY", Array.isArray(r) && r.length === 4 && r.every((x) => x.year >= 2026), JSON.stringify(r?.map?.((x) => x.title)));
r = rows("SELECT * FROM projects WHERE year = 2023");
check("Wakkel Food en 2023", Array.isArray(r) && r.length === 1 && r[0].title === "Wakkel Food");
r = rows("SELECT * FROM projects WHERE year = 2024");
check("PiDev en 2024", Array.isArray(r) && r.length === 1 && r[0].title.startsWith("PiDev"));
r = rows("SELECT name FROM certifications WHERE date >= '2025-01-01' AND issuer LIKE '%AWS%'");
check("AND + dates", Array.isArray(r) && r.length === 0, "AWS s'écrit Amazon Web Services : 0 attendu");
r = rows("SELECT name FROM certifications WHERE issuer LIKE '%amazon%'");
check("LIKE insensible à la casse", Array.isArray(r) && r.length === 1);
r = rows("SELECT title FROM projects ORDER BY year ASC LIMIT 1");
check("LIMIT 1 = le plus ancien (Wakkel Food)", Array.isArray(r) && r.length === 1 && r[0].title === "Wakkel Food");
r = rows("SELECT title FROM projects WHERE made_at = 'ESPRIT'");
check("projets ESPRIT", Array.isArray(r) && r.length === 2);
check("plus de table en pourcentages", run("SELECT * FROM languages", "fr").kind === "error");
r = rows("SELECT role FROM experience", "en");
check("version anglaise", Array.isArray(r) && r.some((x) => /Intern/.test(x.role)));
r = rows("SELECT * FROM projects WHERE year = 1999");
check("0 ligne sans erreur", Array.isArray(r) && r.length === 0);

const err = (q, re) => { const x = run(q, "fr"); check(`erreur « ${q} »`, x.kind === "error" && re.test(x.message), x.message); };
err("SELECT * FROM clients", /n'existe pas/);
err("SELECT budget FROM projects", /colonne/);
err("SELECT * FROM projects ORDER BY nope", /colonne/);
err("DROP TABLE projects;", /lecture seule/);
err("delete from skills", /lecture seule/);
err("SELECT * FROM salary", /permission refusée/);
err("SELEC * FROM projects", /syntaxe/);
err("SELECT * FROM projects WHERE year ~ 3", /WHERE/);
check("vide = aide", run("   ", "fr").kind === "info");
check("\\dt liste 4 tables", rows("\\dt").length === 4);
check("SHOW TABLES", rows("show tables;").length === 4);

console.log(`\n${ok} OK, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);

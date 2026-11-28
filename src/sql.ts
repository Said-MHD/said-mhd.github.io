// Mini moteur SQL en lecture seule sur les données du portfolio.
// SELECT cols FROM table [WHERE a op v [AND ...]] [ORDER BY col [ASC|DESC]] [LIMIT n] ; \dt ; HELP
import { certifications, experience, langStats, projects, skills, type Lang } from "./data";

export type Row = Record<string, string | number>;
export type Result =
  | { kind: "rows"; columns: string[]; rows: Row[]; ms: number }
  | { kind: "error"; message: string; hint?: string }
  | { kind: "info"; message: string };

function tables(lang: Lang): Record<string, Row[]> {
  return {
    projects: projects.map((p) => ({ title: p.title, kind: p.kind[lang], year: Number(p.year), stack: p.stack.join(", ") })),
    certifications: certifications.map((c) => ({ name: c.name, issuer: c.issuer, date: c.date || "—" })),
    experience: experience.map((e) => ({ period: e.when, role: e.title[lang], company: e.org })),
    skills: skills.flatMap((g) => g.items.map((s) => ({ category: g.group[lang], skill: s }))),
    languages: langStats.items.map((l) => ({ language: l.name, share_pct: l.pct, kilobytes: Math.round(l.bytes / 1024) })),
  };
}

const T = (lang: Lang, fr: string, en: string) => (lang === "fr" ? fr : en);

function parseValue(raw: string): string | number {
  const v = raw.trim();
  if (/^'.*'$/.test(v)) return v.slice(1, -1);
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function test(cell: string | number | undefined, op: string, val: string | number): boolean {
  if (cell === undefined) return false;
  if (op === "like" || op === "ilike") {
    const re = new RegExp("^" + String(val).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
    return re.test(String(cell));
  }
  const a = typeof val === "number" ? Number(cell) : String(cell).toLowerCase();
  const b = typeof val === "number" ? val : String(val).toLowerCase();
  switch (op) {
    case "=": return a === b;
    case "!=": case "<>": return a !== b;
    case ">": return a > b;
    case "<": return a < b;
    case ">=": return a >= b;
    case "<=": return a <= b;
  }
  return false;
}

export function run(input: string, lang: Lang): Result {
  const t0 = performance.now();
  const q = input.trim().replace(/;+\s*$/, "");
  if (!q) return { kind: "info", message: T(lang, "Tape une requête, ou \\dt pour voir les tables.", "Type a query, or \\dt to list tables.") };
  const db = tables(lang);

  if (/^(\\dt|show\s+tables|help|\\\?)$/i.test(q)) {
    return {
      kind: "rows", ms: 0, columns: ["table", "rows", "example"],
      rows: Object.entries(db).map(([name, rows]) => ({ table: name, rows: rows.length, example: `SELECT * FROM ${name};` })),
    };
  }
  if (/^\s*(drop|delete|update|insert|alter|truncate|create)\b/i.test(q)) {
    return { kind: "error", message: T(lang, "ERREUR : base en lecture seule. Bien essayé 😉", "ERROR: read-only database. Nice try 😉"), hint: T(lang, "Les données de ce portfolio sont protégées, comme dans DSCS.", "This portfolio's data is protected, just like in DSCS.") };
  }

  const m = q.match(/^select\s+(.+?)\s+from\s+([a-z_]+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+([a-z_]+)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i);
  if (!m) {
    return { kind: "error", message: T(lang, "ERREUR : erreur de syntaxe", "ERROR: syntax error"), hint: T(lang, "Forme acceptée : SELECT colonnes FROM table WHERE … ORDER BY … LIMIT …", "Accepted form: SELECT columns FROM table WHERE … ORDER BY … LIMIT …") };
  }
  const [, colsRaw, table, where, orderCol, orderDir, limit] = m;
  const name = table.toLowerCase();
  if (name === "salary" || name === "salaire" || name === "salaries") {
    return { kind: "error", message: T(lang, "ERREUR : permission refusée pour la table « salary »", "ERROR: permission denied for table \"salary\""), hint: T(lang, "On en parle de vive voix : mhamdisaid89@gmail.com 🙂", "Let's talk about it: mhamdisaid89@gmail.com 🙂") };
  }
  const data = db[name];
  if (!data) {
    return { kind: "error", message: T(lang, `ERREUR : la relation « ${table} » n'existe pas`, `ERROR: relation "${table}" does not exist`), hint: T(lang, "Tables : " + Object.keys(db).join(", "), "Tables: " + Object.keys(db).join(", ")) };
  }
  const all = Object.keys(data[0] ?? {});
  const cols = colsRaw.trim() === "*" ? all : colsRaw.split(",").map((c) => c.trim().toLowerCase());
  const bad = cols.find((c) => !all.includes(c));
  if (bad) return { kind: "error", message: T(lang, `ERREUR : la colonne « ${bad} » n'existe pas`, `ERROR: column "${bad}" does not exist`), hint: T(lang, "Colonnes : " + all.join(", "), "Columns: " + all.join(", ")) };

  let rows = data;
  if (where) {
    const conds = where.split(/\s+and\s+/i).map((c) => c.match(/^([a-z_]+)\s*(=|!=|<>|>=|<=|>|<|\s+i?like\s+)\s*(.+)$/i));
    if (conds.some((c) => !c)) return { kind: "error", message: T(lang, "ERREUR : condition WHERE non reconnue", "ERROR: unrecognized WHERE condition"), hint: "WHERE year >= 2024 AND stack LIKE '%Python%'" };
    for (const c of conds) {
      const col = c![1].toLowerCase();
      if (!all.includes(col)) return { kind: "error", message: T(lang, `ERREUR : la colonne « ${col} » n'existe pas`, `ERROR: column "${col}" does not exist`), hint: all.join(", ") };
    }
    rows = rows.filter((r) => conds.every((c) => test(r[c![1].toLowerCase()], c![2].trim().toLowerCase(), parseValue(c![3]))));
  }
  if (orderCol) {
    const oc = orderCol.toLowerCase();
    if (!all.includes(oc)) return { kind: "error", message: T(lang, `ERREUR : la colonne « ${oc} » n'existe pas`, `ERROR: column "${oc}" does not exist`) };
    const dir = (orderDir ?? "asc").toLowerCase() === "desc" ? -1 : 1;
    rows = [...rows].sort((a, b) => (a[oc] > b[oc] ? dir : a[oc] < b[oc] ? -dir : 0));
  }
  if (limit) rows = rows.slice(0, Number(limit));
  return { kind: "rows", columns: cols, rows: rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c]]))), ms: Math.max(0.001, (performance.now() - t0) / 1000) };
}

export const examples = [
  "SELECT title, year, stack FROM projects ORDER BY year DESC;",
  "SELECT * FROM certifications ORDER BY date DESC;",
  "SELECT title FROM projects WHERE stack LIKE '%FastAPI%';",
  "SELECT * FROM languages ORDER BY share_pct DESC LIMIT 3;",
  "SELECT skill FROM skills WHERE category LIKE '%BI%';",
  "\\dt",
];

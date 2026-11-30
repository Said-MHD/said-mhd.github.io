// « Said · Rapport de profil » — le portfolio de Said Mhamdi présenté comme un rapport BI :
// pages en onglets, volet de filtres, filtrage croisé entre les visuels, extraction vers le détail d'un projet.
// Aucune animation ; aucun pourcentage : seulement des comptes réels tirés des données du site.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  certifications, education, experience, faq, kpis, languages, leadership, profile, projects, skills, ui,
  type Lang, type Project, type T,
} from "./data";
import { examples, run, type Result } from "./sql";
import { Link, Router, clean, useRoute } from "./router";

const tt = (fr: string, en: string): T => ({ fr, en });
const UPDATED = "30/11/2026";

// ───────────────────────── pages du rapport ─────────────────────────
type PageId = "overview" | "projects" | "journey" | "skills" | "certs" | "sql" | "contact";
const PAGES: { id: PageId; path: string; title: T }[] = [
  { id: "overview", path: "/", title: tt("Vue d'ensemble", "Overview") },
  { id: "projects", path: "/projects", title: tt("Projets", "Projects") },
  { id: "journey", path: "/journey", title: tt("Parcours", "Journey") },
  { id: "skills", path: "/skills", title: tt("Compétences", "Skills") },
  { id: "certs", path: "/certifications", title: tt("Certifications", "Certifications") },
  { id: "sql", path: "/terminal", title: tt("Requête SQL", "SQL query") },
  { id: "contact", path: "/contact", title: tt("Contact", "Contact") },
];

export function routes() {
  return [...PAGES.map((p) => p.path), ...projects.map((p) => `/projects/${p.id}`)];
}
export function meta(path: string): { title: string; description: string } {
  const p = clean(path);
  const base = "Said Mhamdi";
  const proj = projects.find((x) => p === `/projects/${x.id}`);
  if (proj) return { title: `${proj.title} · Étude de cas · ${base}`, description: proj.oneLiner.fr };
  const m: Record<string, [string, string]> = {
    "/": [`${base} · Ingénieur BI, Data & Full-Stack`, "Said Mhamdi, élève ingénieur BI & Data à ESPRIT (Tunis). Son portfolio est un rapport BI interactif : projets, parcours, compétences, certifications et CV."],
    "/projects": [`Projets · ${base}`, "Projets de Said Mhamdi filtrables par année, catégorie et technologie : DSCS, Green Flux, SaidSense, SaidKeep, applications web et outils."],
    "/journey": [`Parcours · ${base}`, "Diagramme de Gantt du parcours : stages (ALLIANCE Tunisia, ESPRIT, BNA), projet de fin d'études chez Tukhnanutha, formation ESPRIT option ERP-BI."],
    "/skills": [`Compétences · ${base}`, "Matrice compétences × projets : chaque compétence reliée au projet ou à l'expérience où elle a servi."],
    "/certifications": [`Certifications · ${base}`, "AWS Academy Cloud Foundations, Hashgraph Developer, Cisco CCNAv7 SRWE, Business Intelligence : PDF et vérification."],
    "/terminal": [`Requête SQL · ${base}`, "Interrogez le profil de Said Mhamdi en SQL : projets, stages, certifications, compétences."],
    "/contact": [`Contact · ${base}`, "Contacter Said Mhamdi pour un stage, un poste ou un projet BI, Data ou Full-Stack."],
  };
  const [title, description] = m[p] ?? [`Page introuvable · ${base}`, "Cette page n'existe pas."];
  return { title, description };
}

// ───────────────────────── icônes ─────────────────────────
const PATHS: Record<string, string> = {
  arrow: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6", out: "M7 17L17 7M8 7h9v9", down: "M12 4v11M7 10l5 5 5-5M5 20h14",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6", sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z", close: "M6 6l12 12M18 6L6 18", lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",
  check: "M5 12l5 5 9-10", copy: "M9 9h11v11H9zM5 15H4V4h11v1", send: "M4 12l16-8-6 16-3-7z",
  filter: "M4 5h16l-6 8v5l-4 2v-7z", eraser: "M6 18l-3-3 10-10 6 6-7 7zM9 18h11", drill: "M4 12h10M10 6l6 6-6 6M20 5v14",
  report: "M4 4h16v16H4zM8 16v-4M12 16V8M16 16v-6",
};
const BRAND: Record<string, string> = {
  github: "M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z",
  linkedin: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
};
function Icon({ n, s = 18 }: { n: string; s?: number }) {
  if (BRAND[n]) return <svg className="icon" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={BRAND[n]} fill="currentColor" /></svg>;
  return <svg className="icon" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[n]} /></svg>;
}

// ───────────────────────── données dérivées ─────────────────────────
const CATS: { id: string; label: T }[] = [
  { id: "data", label: tt("Data & BI", "Data & BI") },
  { id: "web", label: tt("Web & apps", "Web & apps") },
  { id: "tools", label: tt("Outils, IA & jeux", "Tools, AI & games") },
];
const catLabel = (id: string | undefined, lang: Lang) => CATS.find((c) => c.id === id)?.label[lang] ?? "—";
const madeAt = (m: string, lang: Lang) =>
  m === "Personnel" ? (lang === "fr" ? "Personnel" : "Personal") : m === "Équipe" ? (lang === "fr" ? "Projet d'équipe" : "Team project") : m;
const hitFor = (skill: string) => {
  const s = skill.toLowerCase();
  return (x: string) => x.toLowerCase() === s || x.toLowerCase().startsWith(s + " ") || (s.length > 3 && x.toLowerCase().includes(s));
};
const usesTech = (p: Project, tech: string) => p.stack.some(hitFor(tech));
const ALL_TECH = [...new Set(skills.flatMap((g) => g.items))].filter((t) => projects.some((p) => usesTech(p, t)));
const YEARS = [...new Set(projects.map((p) => p.year))].sort();

/** « 07/2025 – 09/2025 » ou « 2026 » → intervalle en années décimales. */
function span(when: string): [number, number] {
  const parts = when.split(/[–-]/).map((s) => s.trim());
  const one = (s: string, end: boolean) => {
    const m = s.match(/^(\d{2})\/(\d{4})$/);
    if (m) return +m[2] + (+m[1] - (end ? 0 : 1)) / 12;
    const y = +s; return end ? y + 1 : y;
  };
  return [one(parts[0], false), one(parts[parts.length - 1], true)];
}

type Filters = { year: string | null; cat: string | null; tech: string | null };
const NOF: Filters = { year: null, cat: null, tech: null };
const applyF = (f: Filters) => projects.filter((p) => (!f.year || p.year === f.year) && (!f.cat || p.cat === f.cat) && (!f.tech || usesTech(p, f.tech)));

// ───────────────────────── application ─────────────────────────
export default function App({ url = "/" }: { url?: string }) {
  return <Router url={url}><Report /></Router>;
}

function useStored<V extends string>(key: string, initial: V): [V, (v: V) => void] {
  const [v, setV] = useState<V>(initial);
  const ready = useRef(false);
  useEffect(() => { const s = localStorage.getItem(key) as V | null; if (s && s !== initial) setV(s); ready.current = true; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready.current) localStorage.setItem(key, v); }, [key, v]);
  return [v, setV];
}

function Report() {
  const { path } = useRoute();
  const [lang, setLang] = useStored<Lang>("lang", "fr");
  const [theme, setTheme] = useStored<"light" | "dark">("theme", "light");
  const [f, setF] = useState<Filters>(NOF);
  const [pane, setPane] = useState(false);
  const fr = lang === "fr";
  const L = (x: T) => x[lang];
  const proj = projects.find((p) => path === `/projects/${p.id}`);
  const page = PAGES.find((p) => p.path === path);
  const pageId = proj ? "projects" : page?.id;
  const set = (k: keyof Filters, v: string | null) => setF((o) => ({ ...o, [k]: o[k] === v ? null : v }));
  const active = [f.year, f.cat && catLabel(f.cat, lang), f.tech].filter(Boolean) as string[];
  const filterable = pageId === "overview" || pageId === "projects" || pageId === "skills";

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.title = meta(path).title; setPane(false); }, [path]);

  return (
    <div className="report">
      <a className="skip" href="#canevas">{fr ? "Aller au rapport" : "Skip to report"}</a>
      <header className="rhead">
        <Link to="/" className="rtitle">
          <span className="rlogo" aria-hidden="true"><Icon n="report" s={18} /></span>
          <span><b>Said Mhamdi</b><small>{fr ? "Rapport de profil · actualisé le " : "Profile report · refreshed "}{UPDATED}</small></span>
        </Link>
        <div className="ractions">
          {filterable && <button className={"tbtn show-md" + (active.length ? " on" : "")} onClick={() => setPane(!pane)} aria-label={(fr ? "Filtres" : "Filters") + (active.length ? ` (${active.length})` : "")} aria-expanded={pane} aria-controls="filtres"><Icon n="filter" s={16} /><span>{fr ? "Filtres" : "Filters"}{active.length ? ` (${active.length})` : ""}</span></button>}
          <button className="tbtn" onClick={() => setLang(fr ? "en" : "fr")} aria-label={fr ? "EN · Switch to English" : "FR · Passer en français"}><span>{fr ? "EN" : "FR"}</span></button>
          <button className="tbtn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? (fr ? "Mode clair" : "Light mode") : (fr ? "Mode sombre" : "Dark mode")}><Icon n={theme === "dark" ? "sun" : "moon"} s={16} /></button>
          <a className="btn sm" href={profile.cv} download aria-label={fr ? "Exporter le CV" : "Export CV"}><Icon n="down" s={15} /><span>{fr ? "Exporter le CV" : "Export CV"}</span></a>
        </div>
      </header>

      <div className={"rbody" + (filterable ? "" : " nofilter")}>
        <main id="canevas" tabIndex={-1} key={path} className="canvas">
          {proj ? <Detail p={proj} lang={lang} />
            : pageId === "overview" ? <Overview lang={lang} f={f} set={set} />
              : pageId === "projects" ? <Projects lang={lang} f={f} set={set} />
                : pageId === "journey" ? <Journey lang={lang} />
                  : pageId === "skills" ? <Skills lang={lang} f={f} />
                    : pageId === "certs" ? <Certs lang={lang} />
                      : pageId === "sql" ? <Sql lang={lang} />
                        : pageId === "contact" ? <Contact lang={lang} />
                          : <NotFound lang={lang} />}
          <footer className="rfoot">
            <span>{fr ? "Rapport conçu et développé par Said Mhamdi" : "Report designed and built by Said Mhamdi"}</span>
            <span>{fr ? "Sources : CV, dépôts GitHub, certificats" : "Sources: CV, GitHub repositories, certificates"}</span>
          </footer>
        </main>

        {filterable && (
          <aside id="filtres" className={"fpane" + (pane ? " open" : "")} aria-label={fr ? "Filtres" : "Filters"}>
            <div className="fhead"><b><Icon n="filter" s={15} />{fr ? "Filtres" : "Filters"}</b>
              <button className="link" onClick={() => setF(NOF)} disabled={!active.length}><Icon n="eraser" s={14} />{fr ? "Effacer" : "Clear"}</button>
            </div>
            <Slicer title={fr ? "Année" : "Year"} items={YEARS.map((y) => ({ id: y, label: y }))} value={f.year} onPick={(v) => set("year", v)} />
            <Slicer title={fr ? "Catégorie" : "Category"} items={CATS.map((c) => ({ id: c.id, label: L(c.label) }))} value={f.cat} onPick={(v) => set("cat", v)} />
            <label className="slicer">
              <span className="sk">{fr ? "Technologie" : "Technology"}</span>
              <select value={f.tech ?? ""} onChange={(e) => setF((o) => ({ ...o, tech: e.target.value || null }))}>
                <option value="">{fr ? "Toutes" : "All"}</option>
                {ALL_TECH.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <p className="fnote">{fr ? "Astuce : cliquez une barre d'un graphique pour filtrer toute la page." : "Tip: click a bar in a chart to filter the whole page."}</p>
            <button className="btn sm show-md" onClick={() => setPane(false)}>{fr ? "Voir les résultats" : "Show results"}</button>
          </aside>
        )}
      </div>

      <nav className="tabs" aria-label={fr ? "Pages du rapport" : "Report pages"}>
        {PAGES.map((p) => <Link key={p.id} to={p.path} className={"tab" + (pageId === p.id && !proj ? " on" : "")} aria-current={path === p.path ? "page" : undefined}>{L(p.title)}</Link>)}
        {proj && <span className="tab on">{fr ? "Détail : " : "Detail: "}{proj.title.split(" · ")[0]}</span>}
      </nav>
    </div>
  );
}

function Slicer({ title, items, value, onPick }: { title: string; items: { id: string; label: string }[]; value: string | null; onPick: (v: string) => void }) {
  return (
    <fieldset className="slicer">
      <legend className="sk">{title}</legend>
      <div className="schips">{items.map((i) => <button key={i.id} className={"schip" + (value === i.id ? " on" : "")} aria-pressed={value === i.id} onClick={() => onPick(i.id)}>{i.label}</button>)}</div>
    </fieldset>
  );
}

/** Cadre commun d'un visuel : titre, sous-titre, contenu. */
function Visual({ title, sub, className = "", children, action }: { title: string; sub?: string; className?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className={"visual " + className}>
      <header className="vhead"><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{action}</header>
      {children}
    </section>
  );
}

function PageHead({ title, active, onClear, lang }: { title: string; active?: string[]; onClear?: () => void; lang: Lang }) {
  return (
    <div className="phead">
      <h1>{title}</h1>
      {active && active.length > 0 && (
        <p className="fstate"><Icon n="filter" s={14} />{lang === "fr" ? "Filtré par : " : "Filtered by: "}<b>{active.join(" · ")}</b>{onClear && <button className="link" onClick={onClear}>{lang === "fr" ? "effacer" : "clear"}</button>}</p>
      )}
    </div>
  );
}

// ───────────────────────── visuels ─────────────────────────
function Bars({ data, selected, onPick, label }: { data: { key: string; value: number }[]; selected: string | null; onPick: (k: string) => void; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="vbars" role="group" aria-label={label}>
      {data.map((d) => (
        <button key={d.key} className={"vbar" + (selected && selected !== d.key ? " dim" : "") + (selected === d.key ? " on" : "")} onClick={() => onPick(d.key)} aria-pressed={selected === d.key}>
          <span className="vval">{d.value}</span>
          <span className="vcol"><i style={{ height: `${(d.value / max) * 100}%` }} /></span>
          <span className="vkey">{d.key}</span>
        </button>
      ))}
    </div>
  );
}

function HBars({ data, selected, onPick, label }: { data: { key: string; value: number }[]; selected: string | null; onPick: (k: string) => void; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="hbars" role="group" aria-label={label}>
      {data.map((d) => (
        <button key={d.key} className={"hbar" + (selected && selected !== d.key ? " dim" : "") + (selected === d.key ? " on" : "")} onClick={() => onPick(d.key)} aria-pressed={selected === d.key}>
          <span className="hkey">{d.key}</span>
          <span className="htrack"><i style={{ width: `${(d.value / max) * 100}%` }} /></span>
          <span className="hval">{d.value}</span>
        </button>
      ))}
    </div>
  );
}

type Row = { label: string; sub: string; when: string; kind: "school" | "work" | "lead" };
function Gantt({ lang, compact }: { lang: Lang; compact?: boolean }) {
  const L = (x: T) => x[lang];
  const rows: Row[] = [
    ...experience.map((e) => ({ label: e.org, sub: L(e.title), when: e.when, kind: "work" as const })),
    { label: "ESPRIT", sub: L(education.title), when: education.when, kind: "school" },
    ...(compact ? [] : leadership.map((x) => ({ label: x.org.split(" ")[0], sub: L(x.title), when: x.when, kind: "lead" as const }))),
  ];
  const y0 = 2021, y1 = 2027;
  const pct = (v: number) => ((v - y0) / (y1 - y0)) * 100;
  return (
    <div className="gantt">
      <div className="gaxis" aria-hidden="true"><span /><span className="gtrack">{Array.from({ length: y1 - y0 }, (_, i) => <span key={i} className="gyear" style={{ left: `${pct(y0 + i)}%` }}>{y0 + i}</span>)}</span><span className="gwhen" /></div>
      {rows.map((r) => {
        const [a, b] = span(r.when);
        return (
          <div key={r.label + r.when} className="grow">
            <span className="glabel" title={r.sub}><b>{r.label}</b><small>{r.sub}</small></span>
            <span className="gtrack">
              {Array.from({ length: y1 - y0 - 1 }, (_, i) => <em key={i} style={{ left: `${pct(y0 + i + 1)}%` }} aria-hidden="true" />)}
              <i className={"g-" + r.kind} style={{ left: `${pct(a)}%`, width: `${Math.max(1.2, pct(b) - pct(a))}%` }} title={r.when} />
            </span>
            <span className="gwhen">{r.when}</span>
          </div>
        );
      })}
      <div className="glegend">
        <span><i className="g-work" />{lang === "fr" ? "Expérience" : "Experience"}</span>
        <span><i className="g-school" />{lang === "fr" ? "Formation" : "Education"}</span>
        {!compact && <span><i className="g-lead" />{lang === "fr" ? "Engagement" : "Leadership"}</span>}
      </div>
    </div>
  );
}

function ProjectTable({ list, lang }: { list: Project[]; lang: Lang }) {
  return (
    <div className="scroll-x">
      <table className="grid-t">
        <thead><tr><th>{lang === "fr" ? "Projet" : "Project"}</th><th>{lang === "fr" ? "Année" : "Year"}</th><th className="hide-sm">{lang === "fr" ? "Catégorie" : "Category"}</th><th className="hide-sm">{lang === "fr" ? "Réalisé chez" : "Made at"}</th><th>{lang === "fr" ? "Accès" : "Access"}</th></tr></thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id}>
              <td><Link to={`/projects/${p.id}`} className="drill" title={lang === "fr" ? "Voir le détail" : "Open detail"}>{p.title}<Icon n="drill" s={14} /></Link></td>
              <td className="num">{p.year}</td>
              <td className="hide-sm"><span className={"cat c-" + p.cat}>{catLabel(p.cat, lang)}</span></td>
              <td className="hide-sm muted">{madeAt(p.madeAt, lang)}</td>
              <td>{p.links.length ? p.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="alink">{l.label}<Icon n="out" s={13} /></a>) : <span className="muted priv"><Icon n="lock" s={13} />{lang === "fr" ? "privé" : "private"}</span>}</td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan={5} className="muted">{lang === "fr" ? "Aucun projet pour ces filtres." : "No project for these filters."}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

// ───────────────────────── page : vue d'ensemble ─────────────────────────
function Overview({ lang, f, set }: { lang: Lang; f: Filters; set: (k: keyof Filters, v: string | null) => void }) {
  const L = (x: T) => x[lang];
  const fr = lang === "fr";
  const list = applyF(f);
  const byYear = YEARS.map((y) => ({ key: y, value: applyF({ ...f, year: y }).length }));
  const tech = ALL_TECH.map((t) => ({ key: t, value: applyF({ ...f, tech: t }).length })).filter((d) => d.value > 0).sort((a, b) => b.value - a.value).slice(0, 8);
  const active = [f.year, f.cat && catLabel(f.cat, lang), f.tech].filter(Boolean) as string[];
  return (
    <>
      <PageHead title={fr ? "Vue d'ensemble" : "Overview"} active={active} lang={lang} />
      <div className="grid g-over">
        <section className="visual profile">
          <img src="/avatar.webp" alt={profile.name} width={88} height={88} fetchPriority="high" />
          <div className="pinfo">
            <p className="pname">Said Mhamdi</p>
            <p className="prole">{L(profile.role)}</p>
            <p className="pmeta"><span><Icon n="pin" s={14} />{L(profile.location)}</span><span><Icon n="cap" s={14} />ESPRIT · ERP-BI</span><span className="avail"><i aria-hidden="true" />{fr ? "Disponible" : "Available"}</span></p>
          </div>
          <p className="ptag">{L(profile.tagline)}</p>
          <div className="plinks">
            <Link to="/contact" className="btn sm">{L(ui.contactMe)}</Link>
            <a className="ibtn" href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon n="github" s={17} /></a>
            <a className="ibtn" href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon n="linkedin" s={17} /></a>
          </div>
        </section>

        <div className="cards">
          <div className="kcard accent"><span className="kv">{list.length}</span><span className="kl">{fr ? "projets" : "projects"}{active.length ? (fr ? " (filtrés)" : " (filtered)") : ""}</span></div>
          {kpis.map((k) => <div key={k.label.en} className="kcard"><span className="kv">{k.value.toLocaleString("fr-FR")}</span><span className="kl">{k.label[lang]}</span><span className="ks">{k.source[lang]}</span></div>)}
        </div>

        <Visual title={fr ? "Projets par année" : "Projects per year"} sub={fr ? "Cliquez une année pour filtrer" : "Click a year to filter"} className="v-year">
          <Bars data={byYear} selected={f.year} onPick={(k) => set("year", k)} label={fr ? "Projets par année" : "Projects per year"} />
        </Visual>

        <Visual title={fr ? "Technologies les plus utilisées" : "Most used technologies"} sub={fr ? "Nombre de projets qui l'utilisent" : "Number of projects using it"} className="v-tech">
          <HBars data={tech} selected={f.tech} onPick={(k) => set("tech", k)} label={fr ? "Technologies" : "Technologies"} />
        </Visual>

        <Visual title={fr ? "Projets" : "Projects"} sub={fr ? "Cliquez un projet pour voir le détail" : "Click a project to open its detail"} className="v-table"
          action={<Link to="/projects" className="link">{fr ? "Tout voir" : "See all"}<Icon n="arrow" s={14} /></Link>}>
          <ProjectTable list={list} lang={lang} />
        </Visual>

        <Visual title={fr ? "Parcours" : "Journey"} sub="2021 – 2026" className="v-gantt" action={<Link to="/journey" className="link">{fr ? "Détails" : "Details"}<Icon n="arrow" s={14} /></Link>}>
          <Gantt lang={lang} compact />
        </Visual>

        <Visual title={fr ? "Questions & réponses" : "Q&A"} sub={fr ? "Posez une question sur Said" : "Ask a question about Said"} className="v-qa">
          <QA lang={lang} />
        </Visual>
      </div>
    </>
  );
}

// ───────────────────────── page : projets ─────────────────────────
function Cover({ p }: { p: Project }) {
  let s = 7; for (const c of p.id) s = (s * 31 + c.charCodeAt(0)) % 233280;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const bars = Array.from({ length: 10 }, () => 20 + Math.round(r() * 70));
  return (
    <svg className={"spark c-" + p.cat} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      {bars.map((b, i) => <rect key={i} x={i * 10 + 1.5} y={40 - b * 0.4} width="7" height={b * 0.4} rx="1" />)}
    </svg>
  );
}
function Projects({ lang, f, set }: { lang: Lang; f: Filters; set: (k: keyof Filters, v: string | null) => void }) {
  const fr = lang === "fr";
  const list = applyF(f).sort((a, b) => Number(b.year) - Number(a.year));
  const byCat = CATS.map((c) => ({ key: c.label[lang], id: c.id, value: applyF({ ...f, cat: c.id }).length }));
  const active = [f.year, f.cat && catLabel(f.cat, lang), f.tech].filter(Boolean) as string[];
  return (
    <>
      <PageHead title={fr ? "Projets" : "Projects"} active={active} lang={lang} />
      <div className="grid g-proj">
        <Visual title={fr ? "Par catégorie" : "By category"} sub={fr ? "Cliquez pour filtrer" : "Click to filter"} className="v-cat">
          <HBars data={byCat} selected={f.cat ? catLabel(f.cat, lang) : null} onPick={(k) => set("cat", byCat.find((c) => c.key === k)!.id)} label={fr ? "Par catégorie" : "By category"} />
        </Visual>
        <div className="pcards">
          {list.map((p) => (
            <Link key={p.id} to={`/projects/${p.id}`} className="pcard">
              <Cover p={p} />
              <span className="pc-meta"><span className={"cat c-" + p.cat}>{catLabel(p.cat, lang)}</span><span className="num">{p.year}</span></span>
              <b>{p.title}</b>
              <span className="muted">{p.oneLiner[lang]}</span>
              <span className="pc-foot">{p.private && <><Icon n="lock" s={13} />{fr ? "privé · " : "private · "}</>}{fr ? "Voir le détail" : "Open detail"}<Icon n="drill" s={14} /></span>
            </Link>
          ))}
          {list.length === 0 && <p className="muted">{fr ? "Aucun projet pour ces filtres." : "No project for these filters."}</p>}
        </div>
      </div>
    </>
  );
}

// ───────────────────────── page : détail (extraction) ─────────────────────────
function Detail({ p, lang }: { p: Project; lang: Lang }) {
  const L = (x: T) => x[lang];
  const fr = lang === "fr";
  const i = projects.findIndex((x) => x.id === p.id);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  return (
    <article className="detail">
      <Link to="/projects" className="link back"><Icon n="back" s={15} />{fr ? "Retour aux projets" : "Back to projects"}</Link>
      <div className="phead">
        <p className="kicker"><span className={"cat c-" + p.cat}>{catLabel(p.cat, lang)}</span>{L(p.kind)} · {p.year} · {madeAt(p.madeAt, lang)}</p>
        <h1>{p.title}</h1>
        <p className="lead">{L(p.oneLiner)}</p>
        <div className="cta">
          {p.links.map((l) => <a key={l.href} className="btn sm" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<Icon n="out" s={14} /></a>)}
          {p.private && <a className="btn sm ghost" href={`mailto:${profile.email}?subject=${encodeURIComponent("Démo " + p.title)}`}><Icon n="lock" s={14} />{L(ui.privateRepo)}</a>}
        </div>
      </div>
      {p.metrics.length > 0 && <div className="cards">{p.metrics.map((m) => <div key={m.l.en} className="kcard"><span className="kv">{m.v}</span><span className="kl">{L(m.l)}</span></div>)}</div>}
      <div className="grid g-two">
        <Visual title={L(ui.challenge)}><p className="muted">{L(p.challenge)}</p></Visual>
        <Visual title={L(ui.myRole)}><p className="muted">{L(p.role)}</p></Visual>
      </div>
      <Visual title={L(ui.keyDecisions)}>
        <ol className="decisions">{p.decisions.map((d, k) => <li key={k}><span>{String(k + 1).padStart(2, "0")}</span><p>{L(d)}</p></li>)}</ol>
      </Visual>
      <Visual title={L(ui.result)}>
        <p className="muted">{L(p.result)}</p>
        <div className="chips">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
      </Visual>
      <nav className="pager" aria-label={fr ? "Autres projets" : "Other projects"}>
        <Link to={`/projects/${prev.id}`}><Icon n="back" s={14} />{prev.title.split(" · ")[0]}</Link>
        <Link to={`/projects/${next.id}`}>{next.title.split(" · ")[0]}<Icon n="arrow" s={14} /></Link>
      </nav>
    </article>
  );
}

// ───────────────────────── page : parcours ─────────────────────────
function Journey({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  const fr = lang === "fr";
  return (
    <>
      <PageHead title={fr ? "Parcours" : "Journey"} lang={lang} />
      <Visual title={fr ? "Diagramme de Gantt" : "Gantt chart"} sub="2021 – 2026"><Gantt lang={lang} /></Visual>
      <div className="grid g-xp">
        {experience.map((e) => (
          <Visual key={e.org + e.when} title={e.org} sub={`${e.when} · ${L(e.place)}`}>
            <p className="xp-title">{L(e.title)}</p>
            <ul className="bul">{e.points.map((pt, i) => <li key={i}>{L(pt)}</li>)}</ul>
            {e.stack.length > 0 && <div className="chips">{e.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>}
          </Visual>
        ))}
        <Visual title={L(ui.education)} sub={education.when}>
          <p className="xp-title">{L(education.title)}</p><p className="muted">{education.org}</p>
        </Visual>
        <Visual title={L(ui.languages)}>
          <table className="grid-t"><tbody>{languages.map((x) => <tr key={x.name.en}><td>{L(x.name)}</td><td className="muted">{L(x.level)}</td></tr>)}</tbody></table>
        </Visual>
      </div>
    </>
  );
}

// ───────────────────────── page : compétences (matrice) ─────────────────────────
function Skills({ lang, f }: { lang: Lang; f: Filters }) {
  const L = (x: T) => x[lang];
  const fr = lang === "fr";
  const cols = applyF({ ...f, tech: null }).sort((a, b) => Number(b.year) - Number(a.year));
  const active = [f.year, f.cat && catLabel(f.cat, lang)].filter(Boolean) as string[];
  return (
    <>
      <PageHead title={fr ? "Compétences" : "Skills"} active={active} lang={lang} />
      <p className="intro muted">{L(ui.skillsSub)}</p>
      <Visual title={fr ? "Matrice compétences × projets" : "Skills × projects matrix"} sub={fr ? "Un point = la compétence a servi dans ce projet" : "A dot = the skill was used in that project"}>
        <div className="scroll-x">
          <table className="matrix">
            <thead><tr><th>{fr ? "Compétence" : "Skill"}</th>{cols.map((p) => <th key={p.id}><Link to={`/projects/${p.id}`}>{p.title.split(" · ")[0]}</Link></th>)}<th>{fr ? "Total" : "Total"}</th></tr></thead>
            {skills.map((g) => (
              <tbody key={g.group.en}>
                <tr className="mgroup"><th colSpan={cols.length + 2}>{L(g.group)}</th></tr>
                {g.items.map((s) => {
                  const n = cols.filter((p) => usesTech(p, s)).length;
                  const xp = experience.filter((e) => e.stack.some(hitFor(s))).map((e) => e.org);
                  return (
                    <tr key={s}>
                      <th scope="row">{s}{xp.length > 0 && <small>{xp.join(", ")}</small>}</th>
                      {cols.map((p) => <td key={p.id} className="dotc">{usesTech(p, s) ? <i aria-label={fr ? "utilisée" : "used"} /> : <span aria-hidden="true" />}</td>)}
                      <td className="num">{n}</td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
      </Visual>
    </>
  );
}

// ───────────────────────── page : certifications ─────────────────────────
function Certs({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  const fr = lang === "fr";
  return (
    <>
      <PageHead title={fr ? "Certifications" : "Certifications"} lang={lang} />
      <div className="cards">
        <div className="kcard accent"><span className="kv">{certifications.length}</span><span className="kl">{fr ? "certifications" : "certifications"}</span></div>
        <div className="kcard"><span className="kv">{new Set(certifications.map((c) => c.issuer)).size}</span><span className="kl">{fr ? "organismes" : "issuers"}</span></div>
        <div className="kcard"><span className="kv">{certifications.filter((c) => c.verify).length}</span><span className="kl">{fr ? "vérifiable en ligne" : "verifiable online"}</span></div>
      </div>
      <Visual title={fr ? "Liste des certifications" : "Certifications list"} sub={L(ui.certsSub)}>
        <div className="scroll-x">
          <table className="grid-t">
            <thead><tr><th>{fr ? "Certification" : "Certification"}</th><th className="hide-sm">{L(ui.issuer)}</th><th>{L(ui.date)}</th><th>{fr ? "Preuve" : "Proof"}</th></tr></thead>
            <tbody>
              {certifications.map((c) => (
                <tr key={c.id}>
                  <td className="cname">{c.badge ? <img src={c.badge} alt="" width={32} height={32} loading="lazy" decoding="async" /> : <span className="bph" aria-hidden="true">{c.issuer[0]}</span>}<span><b>{c.name}</b><small className="muted">{c.issuer}{c.hours && ` · ${c.hours}`}</small></span></td>
                  <td className="hide-sm muted">{c.issuer}</td>
                  <td className="num">{c.date ? c.date.split("-").reverse().join("/") : L(ui.undated)}</td>
                  <td className="proof"><a href={c.pdf} target="_blank" rel="noopener noreferrer" className="alink">PDF<Icon n="out" s={13} /></a>{c.verify && <a href={c.verify} target="_blank" rel="noopener noreferrer" className="alink ok"><Icon n="check" s={13} />{L(ui.verify)}</a>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Visual>
    </>
  );
}

// ───────────────────────── page : requête SQL ─────────────────────────
function SqlLine({ text }: { text: string }) {
  const parts = text.split(/('[^']*'|\b(?:SELECT|FROM|WHERE|AND|ORDER BY|LIMIT|LIKE|DESC|ASC)\b)/g);
  return <>{parts.map((p, i) => /^'/.test(p) ? <span key={i} className="tok-str">{p}</span> : /^(SELECT|FROM|WHERE|AND|ORDER BY|LIMIT|LIKE|DESC|ASC)$/.test(p) ? <span key={i} className="tok-kw">{p}</span> : <span key={i}>{p}</span>)}</>;
}
function Sql({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const first = "SELECT * FROM engineers WHERE name = 'Said Mhamdi';";
  const [q, setQ] = useState("");
  const [ran, setRan] = useState<{ q: string; r: Result } | null>(null);
  const exec = (text: string) => { if (!text.trim()) return; setRan({ q: text, r: run(text, lang) }); setQ(""); };
  const r = ran?.r;
  return (
    <>
      <PageHead title={fr ? "Requête SQL" : "SQL query"} lang={lang} />
      <p className="intro muted">{fr ? "Les données de ce rapport sont aussi interrogeables en SQL, directement dans votre navigateur. Tapez \\dt pour voir les tables." : "This report's data can also be queried in SQL, right in your browser. Type \\dt to see the tables."}</p>
      <Visual title={fr ? "Éditeur de requête" : "Query editor"} className="v-sql">
        <form className="sql-input" onSubmit={(e) => { e.preventDefault(); exec(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} spellCheck={false} autoComplete="off" autoCapitalize="off" placeholder={ui.tryIt[lang]} aria-label={ui.tryIt[lang]} />
          <button className="btn sm" type="submit">{ui.run[lang]}</button>
        </form>
        <div className="examples">{examples.map((x) => <button key={x} type="button" onClick={() => exec(x)}>{x.replace(/;$/, "")}</button>)}</div>
        <pre className="query"><SqlLine text={ran ? ran.q : first} /></pre>
        <div aria-live="polite">
          {!ran && <table className="grid-t"><thead><tr><th>name</th><th>role</th><th>location</th></tr></thead><tbody><tr><td>{profile.name}</td><td>{profile.role[lang]}</td><td>{profile.location[lang]}</td></tr></tbody></table>}
          {r?.kind === "rows" && (
            <>
              <div className="scroll-x"><table className="grid-t"><thead><tr>{r.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{r.rows.map((row, i) => <tr key={i}>{r.columns.map((c) => <td key={c}>{String(row[c])}</td>)}</tr>)}</tbody></table></div>
              <p className="rows">{r.rows.length === 0 ? ui.noRows[lang] : `${r.rows.length} ${fr ? (r.rows.length > 1 ? "lignes" : "ligne") : (r.rows.length > 1 ? "rows" : "row")}`}</p>
            </>
          )}
          {r?.kind === "error" && <div className="sql-err"><b>{r.message}</b>{r.hint && <span>{r.hint}</span>}</div>}
          {r?.kind === "info" && <p className="rows">{r.message}</p>}
        </div>
      </Visual>
    </>
  );
}

// ───────────────────────── page : contact ─────────────────────────
function Contact({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const [copied, setCopied] = useState(false);
  return (
    <>
      <PageHead title={ui.contactTitle[lang]} lang={lang} />
      <div className="grid g-two">
        <Visual title="Email" sub={ui.contactText[lang]}>
          <a className="bigmail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <div className="cta">
            <a className="btn sm" href={`mailto:${profile.email}`}><Icon n="mail" s={15} />{fr ? "Écrire" : "Write"}</a>
            <button className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }}><Icon n={copied ? "check" : "copy"} s={14} />{copied ? ui.copied[lang] : ui.copy[lang]}</button>
          </div>
        </Visual>
        <Visual title={fr ? "Liens" : "Links"}>
          <table className="grid-t"><tbody>
            <tr><td><Icon n="linkedin" s={16} /> LinkedIn</td><td><a className="alink" href={profile.linkedin} target="_blank" rel="noopener noreferrer">said-mhamdi-6785a820a<Icon n="out" s={13} /></a></td></tr>
            <tr><td><Icon n="github" s={16} /> GitHub</td><td><a className="alink" href={profile.github} target="_blank" rel="noopener noreferrer">Said-MHD<Icon n="out" s={13} /></a></td></tr>
            <tr><td><Icon n="down" s={16} /> CV</td><td><a className="alink" href={profile.cv} download>PDF</a></td></tr>
            <tr><td><Icon n="pin" s={16} /> {fr ? "Lieu" : "Location"}</td><td className="muted">{profile.location[lang]}</td></tr>
          </tbody></table>
        </Visual>
      </div>
    </>
  );
}

// ───────────────────────── visuel Q&A ─────────────────────────
function answer(q: string, lang: Lang) {
  const s = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  let best = { score: 0, a: ui.askUnknown[lang] };
  for (const x of faq) {
    const score = x.keys.filter((k) => { const key = k.normalize("NFD").replace(/[̀-ͯ]/g, ""); return key.length <= 3 ? new RegExp(`(^|[^a-z])${key}([^a-z]|$)`).test(s) : s.includes(key); }).length;
    if (score > best.score) best = { score, a: x.a[lang] };
  }
  return best.a;
}
function QA({ lang }: { lang: Lang }) {
  const [q, setQ] = useState("");
  const [a, setA] = useState<{ q: string; a: string } | null>(null);
  const sugg = useMemo(() => (lang === "fr" ? ["Ton PFE ?", "Ta stack ?", "Tes certifs ?", "Te contacter ?"] : ["Your final project?", "Your stack?", "Your certs?", "How to reach you?"]), [lang]);
  const ask = (text: string) => { if (text.trim()) { setA({ q: text, a: answer(text, lang) }); setQ(""); } };
  return (
    <div className="qa">
      <form onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui.askHint[lang]} aria-label={ui.askHint[lang]} />
        <button className="btn sm" type="submit" aria-label={lang === "fr" ? "Demander" : "Ask"}><Icon n="send" s={15} /></button>
      </form>
      <div className="sugg">{sugg.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>
      <div className="qa-out" aria-live="polite">{a ? <><b>{a.q}</b><p>{a.a}</p></> : <p className="muted">{ui.askHello[lang]}</p>}</div>
    </div>
  );
}

function NotFound({ lang }: { lang: Lang }) {
  return (
    <div className="nf">
      <h1>404</h1>
      <p className="muted">{ui.notFound[lang]}</p>
      <Link to="/" className="btn sm">{ui.home[lang]}<Icon n="arrow" s={15} /></Link>
    </div>
  );
}

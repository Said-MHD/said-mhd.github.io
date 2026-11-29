import { useEffect, useMemo, useRef, useState } from "react";
import {
  certifications, education, experience, faq, kpis, languages, leadership, profile, projects, skills, ui,
  type Lang, type Project, type T,
} from "./data";
import { examples, run, type Result } from "./sql";
import { Link, Router, clean, useRoute } from "./router";

// ───────────────────────── pages ─────────────────────────
type PageId = "home" | "projects" | "journey" | "certs" | "skills" | "contact";
const PAGES: { id: PageId; path: string; file: string; icon: string }[] = [
  { id: "home", path: "/", file: "said.sql", icon: "▤" },
  { id: "projects", path: "/projects", file: "projects.pbix", icon: "◧" },
  { id: "journey", path: "/journey", file: "journey.csv", icon: "⇢" },
  { id: "certs", path: "/certifications", file: "certifications.db", icon: "✦" },
  { id: "skills", path: "/skills", file: "skills.json", icon: "⌘" },
  { id: "contact", path: "/contact", file: "contact.md", icon: "✉" },
];
const NAV: Record<PageId, T> = {
  home: ui.nav.home, projects: ui.nav.projects, journey: ui.nav.experience, certs: ui.nav.certs, skills: ui.nav.skills, contact: ui.nav.contact,
};

/** Toutes les adresses à pré-rendre, avec titre et description (FR, la langue par défaut). */
export function routes() {
  return [...PAGES.map((p) => p.path), ...projects.map((p) => `/projects/${p.id}`)];
}
export function meta(path: string): { title: string; description: string } {
  const p = clean(path);
  const base = "Said Mhamdi";
  const proj = projects.find((x) => p === `/projects/${x.id}`);
  if (proj) return { title: `${proj.title} · Étude de cas · ${base}`, description: proj.oneLiner.fr };
  const m: Record<string, [string, string]> = {
    "/": [`${base} · Ingénieur BI, Data & Full-Stack`, "Said Mhamdi, élève ingénieur BI & Data à ESPRIT (Tunis). Plateformes de données prouvées : FastAPI, PostgreSQL, Next.js, Power BI. Projets, certifications et CV."],
    "/projects": [`Projets · ${base}`, "Études de cas et archive des projets de Said Mhamdi : DSCS, SaidSense, outils Python, applications web."],
    "/journey": [`Parcours · ${base}`, "Stages (ALLIANCE Tunisia, ESPRIT, BNA), projet de fin d'études chez Tukhnanutha, formation ESPRIT option ERP-BI."],
    "/certifications": [`Certifications · ${base}`, "AWS Academy Cloud Foundations, Hashgraph Developer, Cisco CCNAv7 SRWE, Business Intelligence : PDF et vérification."],
    "/skills": [`Compétences · ${base}`, "Compétences de Said Mhamdi, chacune reliée au projet ou à l'expérience où elle a servi."],
    "/contact": [`Contact · ${base}`, "Contacter Said Mhamdi pour un stage, un poste ou un projet BI, Data ou Full-Stack."],
  };
  const [title, description] = m[p] ?? [`Page introuvable · ${base}`, "Cette page n'existe pas."];
  return { title, description };
}

// ───────────────────────── petits outils ─────────────────────────
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useStored<V extends string>(key: string, initial: V, detect?: () => V): [V, (v: V) => void] {
  const [v, setV] = useState<V>(initial);
  const ready = useRef(false);
  useEffect(() => {
    const saved = localStorage.getItem(key) as V | null;
    const first = saved || (detect ? detect() : initial);
    if (first !== initial) setV(first);
    ready.current = true;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready.current) localStorage.setItem(key, v); }, [key, v]);
  return [v, setV];
}

function useInView<E extends Element>() {
  const ref = useRef<E | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

function CountUp({ to, run: go }: { to: number; run: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go) return;
    if (reduceMotion()) { setN(to); return; }
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => { const p = Math.min(1, (t - t0) / 1400); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, go]);
  return <>{n.toLocaleString("fr-FR")}</>;
}

function Typed({ text, onDone }: { text: string; onDone: () => void }) {
  const [i, setI] = useState(0);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    if (reduceMotion()) { setI(text.length); done.current(); return; }
    let k = 0;
    const id = setInterval(() => { k++; setI(k); if (k >= text.length) { clearInterval(id); setTimeout(() => done.current(), 250); } }, 28);
    return () => clearInterval(id);
  }, [text]);
  return <>{text.slice(0, i)}<span className="caret" aria-hidden /></>;
}

function SqlLine({ text }: { text: string }) {
  const parts = text.split(/('[^']*'|\b(?:SELECT|FROM|WHERE|AND|ORDER BY|LIMIT|LIKE|DESC|ASC)\b)/g);
  return <>{parts.map((p, i) =>
    /^'/.test(p) ? <span key={i} className="tok-str">{p}</span>
      : /^(SELECT|FROM|WHERE|AND|ORDER BY|LIMIT|LIKE|DESC|ASC)$/.test(p) ? <span key={i} className="tok-kw">{p}</span>
        : <span key={i}>{p}</span>)}</>;
}

// ───────────────────────── application ─────────────────────────
export default function App({ url = "/" }: { url?: string }) {
  return <Router url={url}><Shell /></Router>;
}

function Shell() {
  const { path, go } = useRoute();
  const [lang, setLang] = useStored<Lang>("lang", "fr", () => (/^(fr|ar)/.test(navigator.language) ? "fr" : "en"));
  const [theme, setTheme] = useStored<"dark" | "light">("theme", "dark");
  const [palette, setPalette] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const L = (x: T) => x[lang];
  const proj = projects.find((p) => path === `/projects/${p.id}`);
  const page = PAGES.find((p) => p.path === path);
  const activeId: PageId | null = proj ? "projects" : page?.id ?? null;

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.title = meta(path).title; }, [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      if (e.key === "Escape") setPalette(false);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);
  // halo lumineux qui suit la souris (souris seulement, coupé si « réduire les animations »)
  useEffect(() => {
    if (reduceMotion() || !matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;
    let raf = 0;
    const mv = (e: PointerEvent) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { root.style.setProperty("--mx", e.clientX + "px"); root.style.setProperty("--my", e.clientY + "px"); }); };
    addEventListener("pointermove", mv, { passive: true });
    root.classList.add("spot");
    return () => { removeEventListener("pointermove", mv); root.classList.remove("spot"); };
  }, []);

  const tabFile = proj ? `projects/${proj.id}.md` : page?.file ?? "404.txt";

  return (
    <div className="studio">
      <a className="skip" href="#contenu">{lang === "fr" ? "Aller au contenu" : "Skip to content"}</a>
      <aside className="side" aria-label="Navigation">
        <Link to="/" className="brand">
          <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden><rect width="64" height="64" rx="14" fill="var(--panel2)" /><rect x="12" y="34" width="8" height="18" rx="2" fill="var(--accent)" /><rect x="24" y="24" width="8" height="28" rx="2" fill="var(--accent)" opacity=".75" /><rect x="36" y="14" width="8" height="38" rx="2" fill="var(--gold)" /><rect x="48" y="28" width="6" height="24" rx="2" fill="var(--accent)" opacity=".5" /></svg>
          <span><b>Said</b> · Data Studio</span>
        </Link>
        <div className="side-label">{lang === "fr" ? "EXPLORATEUR" : "EXPLORER"}</div>
        <nav>
          {PAGES.map((p) => (
            <div key={p.id}>
              <Link to={p.path} className={"file" + (activeId === p.id ? " on" : "")} aria-current={path === p.path ? "page" : undefined}>
                <span className="ico">{p.icon}</span><span className="fname">{p.file}</span><span className="flabel">{L(NAV[p.id])}</span>
              </Link>
              {p.id === "projects" && activeId === "projects" && (
                <div className="subfiles">
                  {projects.map((x) => <Link key={x.id} to={`/projects/${x.id}`} className={"subfile" + (proj?.id === x.id ? " on" : "")}>{x.id}.md</Link>)}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={profile.cv} download>CV</a>
        </div>
      </aside>

      <div className="main">
        <header className="top">
          <div className="tabs">
            <Link to="/" className="mobile-brand" title="Said · Data Studio">S·<span className="sr-only"> Said · Data Studio</span></Link>
            {PAGES.map((p) => <Link key={p.id} to={p.path} className={"tab" + (activeId === p.id ? " on" : "")}>{p.file}</Link>)}
            {proj && <span className="tab on extra">{tabFile}</span>}
          </div>
          <div className="actions">
            <button className="ghost kbd" onClick={() => setPalette(true)} title={L(ui.palette)}>⌘K</button>
            <button className="ghost" onClick={() => setLang(lang === "fr" ? "en" : "fr")} title={lang === "fr" ? "Switch to English" : "Passer en français"}>{lang === "fr" ? "EN" : "FR"}</button>
            <button className="ghost" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? (lang === "fr" ? "Mode clair" : "Light mode") : (lang === "fr" ? "Mode sombre" : "Dark mode")}>{theme === "dark" ? "☀" : "☾"}</button>
            <a className="btn small" href={profile.cv} download>CV ↓</a>
          </div>
        </header>

        <main id="contenu" tabIndex={-1} key={path} className="page">
          <div className="crumb mono"><span className="dim">~/said/</span>{tabFile}</div>
          {proj ? <CaseStudy p={proj} lang={lang} />
            : page?.id === "home" ? <Home lang={lang} />
              : page?.id === "projects" ? <Projects lang={lang} />
                : page?.id === "journey" ? <Journey lang={lang} />
                  : page?.id === "certs" ? <Certs lang={lang} />
                    : page?.id === "skills" ? <Skills lang={lang} />
                      : page?.id === "contact" ? <Contact lang={lang} />
                        : <NotFound lang={lang} />}
        </main>

        <footer className="foot">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <nav className="foot-nav">{PAGES.map((p) => <Link key={p.id} to={p.path}>{L(NAV[p.id])}</Link>)}</nav>
          <span>{L(ui.built)}</span>
        </footer>
      </div>

      {palette && <Palette lang={lang} onClose={() => setPalette(false)} go={(to) => { go(to); setPalette(false); }}
        onCv={() => { window.open(profile.cv); setPalette(false); }} onLang={() => { setLang(lang === "fr" ? "en" : "fr"); setPalette(false); }} />}
      <Ask lang={lang} open={askOpen} setOpen={setAskOpen} />
    </div>
  );
}

function Head({ file, title, sub }: { file: string; title: string; sub?: string }) {
  return <div className="shead"><span className="mono">{file}</span><h1 className="ptitle">{title}</h1>{sub && <p className="psub">{sub}</p>}</div>;
}

// ───────────────────────── accueil ─────────────────────────
function Home({ lang }: { lang: Lang }) {
  const [sqlDone, setSqlDone] = useState(false);
  const sql = "SELECT * FROM engineers WHERE name = 'Said Mhamdi';";
  const L = (x: T) => x[lang];
  const latest = [...certifications].filter((c) => c.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return (
    <>
      <section className="hero">
        <div className="console">
          <div className="console-bar"><span className="dot r" /><span className="dot y" /><span className="dot g" /><span className="console-title">said.sql — PostgreSQL 16</span></div>
          {!sqlDone ? <pre className="query"><span className="prompt">said=#</span> <Typed text={sql} onDone={() => setSqlDone(true)} /></pre> : <Console lang={lang} first={sql} />}
        </div>
        <div className="hero-text">
          <img className="avatar rise" style={{ ["--i" as string]: 0 }} src="/avatar.webp" alt={profile.name} width={88} height={88} fetchPriority="high" />
          <h1 className="rise" style={{ ["--i" as string]: 1 }}>Said <span className="hl">Mhamdi</span></h1>
          <p className="role rise" style={{ ["--i" as string]: 2 }}>{L(profile.role)}</p>
          <p className="tagline rise" style={{ ["--i" as string]: 3 }}>{L(profile.tagline)}</p>
          <p className="pitch rise" style={{ ["--i" as string]: 4 }}>{L(profile.pitch)}</p>
          <div className="cta rise" style={{ ["--i" as string]: 5 }}>
            <Link to="/projects" className="btn">{L(ui.viewProjects)} →</Link>
            <a className="btn outline" href={profile.cv} download>{L(ui.downloadCv)}</a>
            <Link to="/contact" className="btn text">{L(ui.contactMe)}</Link>
          </div>
        </div>
        <Kpis lang={lang} />
      </section>

      <section className="block">
        <div className="row-head"><h2>{L(ui.featured)}</h2><Link to="/projects" className="more">{L(ui.allProjects)} →</Link></div>
        <div className="featured">{projects.filter((p) => p.featured).map((p) => <ProjectCard key={p.id} p={p} lang={lang} big />)}</div>
      </section>

      <section className="block">
        <div className="row-head"><h2>{L(ui.lastCerts)}</h2><Link to="/certifications" className="more">{L(ui.seeAll)} →</Link></div>
        <div className="cert-strip">
          {latest.map((c) => (
            <Link key={c.id} to="/certifications" className="cert-mini">
              <span className="mono dim">{c.date}</span><b>{c.name}</b><span className="dim">{c.issuer}</span>
            </Link>
          ))}
        </div>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}

function Console({ lang, first }: { lang: Lang; first: string }) {
  const [q, setQ] = useState("");
  const [ran, setRan] = useState<{ q: string; r: Result } | null>(null);
  const [hist, setHist] = useState<string[]>([]);
  const [h, setH] = useState(-1);
  const exec = (text: string) => {
    if (!text.trim()) return;
    setRan({ q: text, r: run(text, lang) });
    setHist((x) => [text, ...x.filter((y) => y !== text)].slice(0, 20));
    setH(-1); setQ("");
  };
  const r = ran?.r;
  return (
    <>
      <pre className="query"><span className="prompt">said=#</span> <SqlLine text={ran ? ran.q : first} /></pre>
      <div className="result show" aria-live="polite">
        {!ran && (
          <>
            <table>
              <thead><tr><th>name</th><th>role</th><th>location</th><th>status</th></tr></thead>
              <tbody><tr><td>{profile.name}</td><td>{profile.role[lang]}</td><td>{profile.location[lang]}</td><td><span className="pill ok">● {lang === "fr" ? "disponible" : "available"}</span></td></tr></tbody>
            </table>
            <div className="rows">{ui.rows[lang]}</div>
          </>
        )}
        {r?.kind === "rows" && (
          <>
            <div className="scroll-x"><table>
              <thead><tr>{r.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{r.rows.map((row, i) => <tr key={i}>{r.columns.map((c) => <td key={c}>{String(row[c])}</td>)}</tr>)}</tbody>
            </table></div>
            <div className="rows">{r.rows.length === 0 ? ui.noRows[lang] : `${r.rows.length} ${lang === "fr" ? (r.rows.length > 1 ? "lignes" : "ligne") : (r.rows.length > 1 ? "rows" : "row")}`} · {r.ms.toFixed(3).replace(".", lang === "fr" ? "," : ".")} s</div>
          </>
        )}
        {r?.kind === "error" && <div className="sql-err"><b>{r.message}</b>{r.hint && <span>{r.hint}</span>}</div>}
        {r?.kind === "info" && <div className="rows">{r.message}</div>}
      </div>
      <form className="sql-input" onSubmit={(e) => { e.preventDefault(); exec(q); }}>
        <span className="prompt">said=#</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} spellCheck={false} autoComplete="off" autoCapitalize="off"
          placeholder={ui.tryIt[lang]} aria-label={ui.tryIt[lang]}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" && hist.length) { e.preventDefault(); const n = Math.min(hist.length - 1, h + 1); setH(n); setQ(hist[n]); }
            if (e.key === "ArrowDown" && h >= 0) { e.preventDefault(); const n = h - 1; setH(n); setQ(n >= 0 ? hist[n] : ""); }
          }} />
        <button className="btn small" type="submit">{ui.run[lang]} ↵</button>
      </form>
      <div className="examples">{examples.map((x) => <button key={x} type="button" onClick={() => exec(x)}>{x.replace(/;$/, "")}</button>)}</div>
    </>
  );
}

function Kpis({ lang }: { lang: Lang }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <div className="kpis" ref={ref}>
      {kpis.map((k) => (
        <div key={k.label.en} className="kpi">
          <div className="kpi-v"><CountUp to={k.value} run={seen} /></div>
          <div className="kpi-l">{k.label[lang]}</div>
          <div className="kpi-s">{k.source[lang]}</div>
        </div>
      ))}
    </div>
  );
}

function CtaBand({ lang }: { lang: Lang }) {
  return (
    <section className="block">
      <div className="cta-band">
        <h2>{ui.ctaBand[lang]}</h2>
        <div className="cta" style={{ marginTop: 0 }}>
          <Link to="/contact" className="btn">{ui.contactMe[lang]} →</Link>
          <a className="btn outline" href={profile.cv} download>{ui.downloadCv[lang]}</a>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────── projets ─────────────────────────
function ProjectCard({ p, lang, big }: { p: Project; lang: Lang; big?: boolean }) {
  return (
    <Link to={`/projects/${p.id}`} className={"proj" + (big ? " big" : "")}>
      <div className="proj-top"><span className="kind">{p.kind[lang]}</span><span className="mono dim">{p.year}</span></div>
      <h3>{p.title}</h3>
      <p>{p.oneLiner[lang]}</p>
      {big && p.metrics.length > 0 && <div className="metrics">{p.metrics.map((m) => <div key={m.l.en}><b>{m.v}</b><span>{m.l[lang]}</span></div>)}</div>}
      <div className="chips">{p.stack.slice(0, big ? 8 : 4).map((s) => <span key={s} className="chip">{s}</span>)}</div>
      <div className="proj-foot"><span>{ui.caseStudy[lang]} →</span>{p.private && <span className="dim">🔒 {ui.privateRepo[lang]}</span>}</div>
    </Link>
  );
}

function Projects({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  const sorted = [...projects].sort((a, b) => Number(b.year) - Number(a.year));
  return (
    <section>
      <Head file="projects.pbix" title={L(ui.nav.projects)} sub={L(ui.projectsSub)} />
      <div className="featured">{projects.filter((p) => p.featured).map((p) => <ProjectCard key={p.id} p={p} lang={lang} big />)}</div>
      <div className="grid">{projects.filter((p) => !p.featured).map((p) => <ProjectCard key={p.id} p={p} lang={lang} />)}</div>

      <div className="row-head" style={{ marginTop: 56 }}><h2>{L(ui.archive)}</h2><span className="dim">{L(ui.archiveSub)}</span></div>
      <div className="console tablewrap">
        <pre className="query"><span className="prompt">said=#</span> <SqlLine text="SELECT year, title, made_at, stack FROM projects ORDER BY year DESC;" /></pre>
        <table className="archive">
          <thead><tr><th>{L(ui.year)}</th><th>{L(ui.project)}</th><th>{L(ui.madeAt)}</th><th>{L(ui.builtWith)}</th><th>{L(ui.link)}</th></tr></thead>
          <tbody>
            {sorted.map((p) => (
              <tr key={p.id}>
                <td className="mono dim">{p.year}</td>
                <td><Link to={`/projects/${p.id}`} className="arch-title">{p.title}</Link></td>
                <td className="dim">{p.madeAt === "Personnel" ? (lang === "fr" ? "Personnel" : "Personal") : p.madeAt}</td>
                <td><div className="chips">{p.stack.slice(0, 5).map((s) => <span key={s} className="chip">{s}</span>)}</div></td>
                <td className="links">{p.links.length ? p.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>) : <span className="dim">🔒</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="rows">{sorted.length} {lang === "fr" ? "lignes" : "rows"}</div>
      </div>
    </section>
  );
}

function CaseStudy({ p, lang }: { p: Project; lang: Lang }) {
  const L = (x: T) => x[lang];
  const i = projects.findIndex((x) => x.id === p.id);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  return (
    <article className="case">
      <Link to="/projects" className="more back">← {L(ui.back)}</Link>
      <span className="kind">{L(p.kind)} · {p.year} · {p.madeAt === "Personnel" ? (lang === "fr" ? "Personnel" : "Personal") : p.madeAt}</span>
      <h1 className="ptitle">{p.title}</h1>
      <p className="lead-p">{L(p.oneLiner)}</p>
      {p.metrics.length > 0 && <div className="metrics wide">{p.metrics.map((m) => <div key={m.l.en}><b>{m.v}</b><span>{L(m.l)}</span></div>)}</div>}
      <div className="cs-grid">
        <div className="card"><h2 className="cs-h">{L(ui.challenge)}</h2><p>{L(p.challenge)}</p></div>
        <div className="card"><h2 className="cs-h">{L(ui.myRole)}</h2><p>{L(p.role)}</p></div>
      </div>
      <h2 className="cs-h">{L(ui.keyDecisions)}</h2>
      <ol className="decisions">{p.decisions.map((d, k) => <li key={k}><span className="mono">{String(k + 1).padStart(2, "0")}</span><p>{L(d)}</p></li>)}</ol>
      <h2 className="cs-h">{L(ui.result)}</h2>
      <p className="result-p">{L(p.result)}</p>
      <div className="chips" style={{ marginTop: 20 }}>{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
      <div className="cta">
        {p.links.map((l) => <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
        {p.private && <a className="btn outline" href={`mailto:${profile.email}?subject=${encodeURIComponent("Démo " + p.title)}`}>🔒 {L(ui.privateRepo)}</a>}
      </div>
      <nav className="pager">
        <Link to={`/projects/${prev.id}`}><span className="dim">← {L(ui.prev)}</span><b>{prev.title}</b></Link>
        <Link to={`/projects/${next.id}`} className="right"><span className="dim">{L(ui.next)} →</span><b>{next.title}</b></Link>
      </nav>
    </article>
  );
}

// ───────────────────────── parcours ─────────────────────────
function Journey({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  return (
    <section>
      <Head file="journey.csv" title={L(ui.nav.experience)} sub={L(ui.journeySub)} />
      <div className="journey">
        <ol className="xp">
          {experience.map((e) => (
            <li key={e.org + e.when} className="xp-item">
              <span className="when">{e.when}</span>
              <div>
                <h3>{L(e.title)}</h3>
                <div className="org">{e.org} · {L(e.place)}</div>
                <ul>{e.points.map((pt, i) => <li key={i}>{L(pt)}</li>)}</ul>
                {e.stack.length > 0 && <div className="chips">{e.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>}
              </div>
            </li>
          ))}
        </ol>
        <div className="side-cards">
          <div className="card"><div className="card-k">{L(ui.education)}</div><h3>{L(education.title)}</h3><div className="org">{education.org}</div><span className="when">{education.when}</span></div>
          <div className="card"><div className="card-k">{L(ui.leadership)}</div>{leadership.map((x) => <div key={x.org} className="lead"><b>{x.org}</b><span>{L(x.title)}</span><span className="when">{x.when}</span></div>)}</div>
          <div className="card"><div className="card-k">{L(ui.languages)}</div>{languages.map((x) => <div key={x.name.en} className="langrow"><span>{L(x.name)}</span><span className="pill">{L(x.level)}</span></div>)}</div>
          <a className="btn outline" href={profile.cv} download>{L(ui.downloadCv)} ↓</a>
        </div>
      </div>
    </section>
  );
}

// ───────────────────────── certifications ─────────────────────────
function Certs({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  return (
    <section>
      <Head file="certifications.db" title={L(ui.nav.certs)} sub={L(ui.certsSub)} />
      <div className="console tablewrap">
        <pre className="query"><span className="prompt">said=#</span> <SqlLine text="SELECT * FROM certifications ORDER BY date DESC;" /></pre>
        <table className="certs">
          <thead><tr><th>certification</th><th>{L(ui.issuer).toLowerCase()}</th><th>{L(ui.date).toLowerCase()}</th><th>tags</th><th><span className="sr-only">{lang === "fr" ? "liens" : "links"}</span></th></tr></thead>
          <tbody>
            {certifications.map((c) => (
              <tr key={c.id}>
                <td className="cname">{c.badge && <img src={c.badge} alt="" width={28} height={28} loading="lazy" decoding="async" />}<span>{c.name}{c.hours && <em> · {c.hours}</em>}</span></td>
                <td>{c.issuer}</td>
                <td className="mono">{c.date || L(ui.undated)}</td>
                <td>{c.tags.map((t) => <span key={t} className="pill">{t}</span>)}</td>
                <td className="links">
                  <a href={c.pdf} target="_blank" rel="noreferrer">{L(ui.viewPdf)}</a>
                  {c.verify && <a href={c.verify} target="_blank" rel="noreferrer" className="verify">{L(ui.verify)} ↗</a>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="rows">{certifications.length} {lang === "fr" ? "lignes" : "rows"}</div>
      </div>
    </section>
  );
}

// ───────────────────────── compétences : prouvées par l'usage ─────────────────────────
function evidence(skill: string) {
  const s = skill.toLowerCase();
  const hit = (x: string) => x.toLowerCase() === s || x.toLowerCase().startsWith(s + " ") || (s.length > 3 && x.toLowerCase().includes(s));
  return [
    ...projects.filter((p) => p.stack.some(hit)).map((p) => ({ label: p.title.split(" · ")[0], to: `/projects/${p.id}` })),
    ...experience.filter((e) => e.stack.some(hit)).map((e) => ({ label: e.org, to: "/journey" })),
  ].filter((v, i, a) => a.findIndex((w) => w.label === v.label) === i);
}

function Skills({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  return (
    <section>
      <Head file="skills.json" title={L(ui.nav.skills)} sub={L(ui.skillsSub)} />
      <div className="skill-groups">
        {skills.map((g) => (
          <div key={g.group.en} className="card skill-group">
            <div className="card-k">{L(g.group)}</div>
            <ul className="skill-list">
              {g.items.map((s) => {
                const ev = evidence(s);
                return (
                  <li key={s}>
                    <span className="skill-name">{s}</span>
                    <span className="skill-ev">
                      {ev.length ? ev.map((e) => <Link key={e.label} to={e.to} className="ev">{e.label}</Link>) : <span className="dim">{lang === "fr" ? "formation" : "coursework"}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

// ───────────────────────── contact ─────────────────────────
function Contact({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false);
  return (
    <section>
      <Head file="contact.md" title={ui.contactTitle[lang]} />
      <div className="contact-box">
        <p>{ui.contactText[lang]}</p>
        <div className="cta">
          <a className="btn" href={`mailto:${profile.email}`}>{profile.email}</a>
          <button className="btn outline" onClick={() => { navigator.clipboard?.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>{copied ? ui.copied[lang] : ui.copy[lang]}</button>
        </div>
        <div className="contact-links">
          <a href={profile.linkedin} target="_blank" rel="noreferrer"><b>LinkedIn</b><span className="dim">said-mhamdi-6785a820a ↗</span></a>
          <a href={profile.github} target="_blank" rel="noreferrer"><b>GitHub</b><span className="dim">Said-MHD ↗</span></a>
          <a href={profile.cv} download><b>CV</b><span className="dim">PDF ↓</span></a>
          <div><b>{lang === "fr" ? "Localisation" : "Location"}</b><span className="dim">{profile.location[lang]}</span></div>
        </div>
      </div>
    </section>
  );
}

function NotFound({ lang }: { lang: Lang }) {
  const { path } = useRoute();
  return (
    <section className="nf">
      <pre className="query console"><span className="prompt">said=#</span> SELECT * FROM pages WHERE path = '{path}';{"\n"}<span className="tok-str">(0 {lang === "fr" ? "ligne" : "rows"})</span></pre>
      <h1 className="ptitle">404</h1>
      <p className="psub">{ui.notFound[lang]}</p>
      <Link to="/" className="btn">{ui.home[lang]}</Link>
    </section>
  );
}

// ───────────────────────── palette & assistant ─────────────────────────
function Palette({ lang, onClose, go, onCv, onLang }: { lang: Lang; onClose: () => void; go: (to: string) => void; onCv: () => void; onLang: () => void }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const items = useMemo(() => {
    const all = [
      ...PAGES.map((p) => ({ label: `${p.file} — ${NAV[p.id][lang]}`, run: () => go(p.path) })),
      ...projects.map((p) => ({ label: `◧ ${p.title}`, run: () => go(`/projects/${p.id}`) })),
      { label: lang === "fr" ? "↓ Télécharger le CV" : "↓ Download CV", run: onCv },
      { label: lang === "fr" ? "⇄ Switch to English" : "⇄ Passer en français", run: onLang },
    ];
    return all.filter((x) => x.label.toLowerCase().includes(q.toLowerCase()));
  }, [q, lang, go, onCv, onLang]);
  return (
    <div className="overlay top-al" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={ui.palette[lang]}>
        <input autoFocus value={q} placeholder={ui.palette[lang]} aria-label={ui.palette[lang]} onChange={(e) => { setQ(e.target.value); setI(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setI((x) => Math.min(items.length - 1, x + 1));
            if (e.key === "ArrowUp") setI((x) => Math.max(0, x - 1));
            if (e.key === "Enter") items[i]?.run();
          }} />
        <ul>{items.map((x, k) => <li key={x.label} className={k === i ? "on" : ""} onMouseEnter={() => setI(k)} onClick={x.run}>{x.label}</li>)}</ul>
      </div>
    </div>
  );
}

function answer(q: string, lang: Lang) {
  const s = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  let best = { score: 0, a: ui.askUnknown[lang] };
  for (const f of faq) {
    const score = f.keys.filter((k) => {
      const key = k.normalize("NFD").replace(/[̀-ͯ]/g, "");
      return key.length <= 3 ? new RegExp(`(^|[^a-z])${key}([^a-z]|$)`).test(s) : s.includes(key);
    }).length;
    if (score > best.score) best = { score, a: f.a[lang] };
  }
  return best.a;
}

function Ask({ lang, open, setOpen }: { lang: Lang; open: boolean; setOpen: (b: boolean) => void }) {
  const [msgs, setMsgs] = useState<{ me: boolean; text: string }[]>([]);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight); }, [msgs, open]);
  const send = (text: string) => { if (!text.trim()) return; setMsgs((m) => [...m, { me: true, text }, { me: false, text: answer(text, lang) }]); setQ(""); };
  const sugg = lang === "fr" ? ["Ton PFE ?", "Ta stack ?", "Tes certifs ?", "Te contacter ?"] : ["Your final project?", "Your stack?", "Your certs?", "How to reach you?"];
  return (
    <>
      <button className="ask-fab" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "✕" : "💬"} <span>{ui.askTitle[lang]}</span></button>
      {open && (
        <div className="ask" role="dialog" aria-label={ui.askTitle[lang]}>
          <div className="ask-head"><b>{ui.askTitle[lang]}</b><span className="dim">{ui.askHint[lang]}</span></div>
          <div className="ask-msgs" ref={box}>
            <div className="msg bot">{ui.askHello[lang]}</div>
            {msgs.map((m, i) => <div key={i} className={"msg " + (m.me ? "me" : "bot")}>{m.text}</div>)}
          </div>
          <div className="sugg">{sugg.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); send(q); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui.askHint[lang]} aria-label={ui.askHint[lang]} />
            <button className="btn small" type="submit">↵</button>
          </form>
        </div>
      )}
    </>
  );
}

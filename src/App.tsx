import { useEffect, useMemo, useRef, useState } from "react";
import {
  certifications, education, experience, faq, kpis, languages, leadership, profile, projects, skills, ui,
  type Lang, type Project, type T,
} from "./data";
import { examples, run, type Result } from "./sql";
import { Link, Router, clean, useRoute } from "./router";

// ───────────────────────── pages ─────────────────────────
type PageId = "home" | "projects" | "journey" | "certs" | "skills" | "contact";
const PAGES: { id: PageId; path: string }[] = [
  { id: "home", path: "/" },
  { id: "projects", path: "/projects" },
  { id: "journey", path: "/journey" },
  { id: "certs", path: "/certifications" },
  { id: "skills", path: "/skills" },
  { id: "contact", path: "/contact" },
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
    "/projects": [`Projets · ${base}`, "Études de cas et archive des projets de Said Mhamdi : DSCS, Green Flux, SaidSense, SaidKeep, applications web et outils."],
    "/journey": [`Parcours · ${base}`, "Stages (ALLIANCE Tunisia, ESPRIT, BNA), projet de fin d'études chez Tukhnanutha, formation ESPRIT option ERP-BI."],
    "/certifications": [`Certifications · ${base}`, "AWS Academy Cloud Foundations, Hashgraph Developer, Cisco CCNAv7 SRWE, Business Intelligence : PDF et vérification."],
    "/skills": [`Compétences · ${base}`, "Compétences de Said Mhamdi, chacune reliée au projet ou à l'expérience où elle a servi."],
    "/contact": [`Contact · ${base}`, "Contacter Said Mhamdi pour un stage, un poste ou un projet BI, Data ou Full-Stack."],
  };
  const [title, description] = m[p] ?? [`Page introuvable · ${base}`, "Cette page n'existe pas."];
  return { title, description };
}

// ───────────────────────── icônes (SVG, pas d'emoji) ─────────────────────────
const PATHS: Record<string, string> = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 6l-6 6 6 6",
  out: "M7 17L17 7M8 7h9v9",
  down: "M12 4v11M7 10l5 5 5-5M5 20h14",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",
  cmd: "M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z",
  check: "M5 12l5 5 9-10",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  term: "M4 6l5 6-5 6M12 18h8",
  send: "M4 12l16-8-6 16-3-7z",
};
const BRAND: Record<string, string> = {
  github: "M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z",
  linkedin: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
};
function Icon({ n, s = 18 }: { n: string; s?: number }) {
  if (BRAND[n]) return <svg className="icon" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={BRAND[n]} fill="currentColor" /></svg>;
  return <svg className="icon" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[n]} /></svg>;
}

// ───────────────────────── petits outils ─────────────────────────
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const madeAt = (m: string, lang: Lang) =>
  m === "Personnel" ? (lang === "fr" ? "Personnel" : "Personal") : m === "Équipe" ? (lang === "fr" ? "Projet d'équipe" : "Team project") : m;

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
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!go || reduceMotion()) { setN(to); return; }
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => { const p = Math.min(1, (t - t0) / 1200); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, go]);
  return <>{n.toLocaleString("fr-FR")}</>;
}

function SqlLine({ text }: { text: string }) {
  const parts = text.split(/('[^']*'|\b(?:SELECT|FROM|WHERE|AND|ORDER BY|LIMIT|LIKE|DESC|ASC)\b)/g);
  return <>{parts.map((p, i) =>
    /^'/.test(p) ? <span key={i} className="tok-str">{p}</span>
      : /^(SELECT|FROM|WHERE|AND|ORDER BY|LIMIT|LIKE|DESC|ASC)$/.test(p) ? <span key={i} className="tok-kw">{p}</span>
        : <span key={i}>{p}</span>)}</>;
}

/** Teinte stable par projet (pour la couverture), dérivée de son identifiant. */
function hue(id: string) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
function seeded(id: string) { let s = hue(id) + 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

/** Couverture générée : un petit graphique en barres, la signature « données » du site. */
function Cover({ p, lang }: { p: Project; lang: Lang }) {
  const r = seeded(p.id);
  const bars = Array.from({ length: 14 }, (_, i) => 26 + Math.round(r() * 58) + (i % 4 === 0 ? 10 : 0));
  return (
    <div className="cover" style={{ ["--h" as string]: hue(p.id) }} aria-hidden="true">
      <svg viewBox="0 0 280 120" preserveAspectRatio="none">
        {bars.map((b, i) => <rect key={i} x={10 + i * 19} y={118 - b} width="11" height={b} rx="2" />)}
        <polyline points={bars.map((b, i) => `${15.5 + i * 19},${110 - b}`).join(" ")} />
      </svg>
      <span className="cover-mark">{p.title.split(" · ")[0]}</span>
      <span className="cover-tag">{p.kind[lang].split(" · ")[0]}</span>
    </div>
  );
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
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const L = (x: T) => x[lang];
  const proj = projects.find((p) => path === `/projects/${p.id}`);
  const page = PAGES.find((p) => p.path === path);
  const activeId: PageId | null = proj ? "projects" : page?.id ?? null;

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.title = meta(path).title; setMenu(false); }, [path]);
  useEffect(() => {
    const s = () => setScrolled(scrollY > 8);
    s(); addEventListener("scroll", s, { passive: true });
    return () => removeEventListener("scroll", s);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      if (e.key === "Escape") { setPalette(false); setMenu(false); }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  const toggleLang = () => setLang(lang === "fr" ? "en" : "fr");
  const themeLabel = theme === "dark" ? (lang === "fr" ? "Mode clair" : "Light mode") : (lang === "fr" ? "Mode sombre" : "Dark mode");

  return (
    <div className="site">
      <a className="skip" href="#contenu">{lang === "fr" ? "Aller au contenu" : "Skip to content"}</a>
      <header className={"bar" + (scrolled || menu ? " solid" : "")}>
        <div className="wrap bar-in">
          <Link to="/" className="brand" aria-label="Said Mhamdi">
            <span className="mono-mark" aria-hidden="true">SM</span>
            <span className="brand-name">Said Mhamdi</span>
          </Link>
          <nav className="links" aria-label={lang === "fr" ? "Navigation principale" : "Main navigation"}>
            {PAGES.slice(1).map((p) => (
              <Link key={p.id} to={p.path} className={activeId === p.id ? "on" : undefined} aria-current={path === p.path ? "page" : undefined}>{L(NAV[p.id])}</Link>
            ))}
          </nav>
          <div className="tools">
            <button className="ibtn hide-sm" onClick={() => setPalette(true)} aria-label={L(ui.palette)} title={L(ui.palette)}><Icon n="cmd" s={16} /></button>
            <button className="ibtn txt" onClick={toggleLang} aria-label={lang === "fr" ? "Switch to English" : "Passer en français"}>{lang === "fr" ? "EN" : "FR"}</button>
            <button className="ibtn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={themeLabel} title={themeLabel}><Icon n={theme === "dark" ? "sun" : "moon"} s={17} /></button>
            <a className="btn sm hide-sm" href={profile.cv} download>CV <Icon n="down" s={15} /></a>
            <button className="ibtn show-sm" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="menu-mobile" aria-label={lang === "fr" ? "Menu" : "Menu"}><Icon n={menu ? "close" : "menu"} /></button>
          </div>
        </div>
        {menu && (
          <nav id="menu-mobile" className="sheet" aria-label="Menu">
            {PAGES.map((p, i) => (
              <Link key={p.id} to={p.path} className={activeId === p.id ? "on" : undefined} style={{ ["--i" as string]: i }}>
                <span>{L(NAV[p.id])}</span><Icon n="arrow" s={16} />
              </Link>
            ))}
            <a className="btn" href={profile.cv} download>{L(ui.downloadCv)} <Icon n="down" s={16} /></a>
          </nav>
        )}
      </header>

      <main id="contenu" tabIndex={-1} key={path} className="page">
        {proj ? <CaseStudy p={proj} lang={lang} />
          : page?.id === "home" ? <Home lang={lang} />
            : page?.id === "projects" ? <Projects lang={lang} />
              : page?.id === "journey" ? <Journey lang={lang} />
                : page?.id === "certs" ? <Certs lang={lang} />
                  : page?.id === "skills" ? <Skills lang={lang} />
                    : page?.id === "contact" ? <Contact lang={lang} />
                      : <NotFound lang={lang} />}
      </main>

      <Footer lang={lang} />

      {palette && <Palette lang={lang} onClose={() => setPalette(false)} go={(to) => { go(to); setPalette(false); }}
        onCv={() => { window.open(profile.cv); setPalette(false); }} onLang={() => { toggleLang(); setPalette(false); }} />}
      <Ask lang={lang} open={askOpen} setOpen={setAskOpen} />
    </div>
  );
}

function Footer({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  const { path } = useRoute();
  return (
    <footer className="foot">
      <div className="wrap">
        {path !== "/contact" && (
          <div className="foot-cta">
            <p className="eyebrow">{L(ui.contactTitle)}</p>
            <a className="foot-mail" href={`mailto:${profile.email}`}>{profile.email}<Icon n="out" s={28} /></a>
          </div>
        )}
        <div className="foot-row">
          <div className="foot-id">
            <b>Said Mhamdi</b>
            <span>{L(profile.role)}</span>
          </div>
          <nav className="foot-nav" aria-label={lang === "fr" ? "Pied de page" : "Footer"}>
            {PAGES.map((p) => <Link key={p.id} to={p.path}>{L(NAV[p.id])}</Link>)}
          </nav>
          <div className="socials">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Icon n="github" /></a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Icon n="linkedin" /></a>
            <a href={`mailto:${profile.email}`} aria-label="Email"><Icon n="mail" /></a>
          </div>
        </div>
        <div className="foot-legal"><span>© {new Date().getFullYear()} Said Mhamdi</span><span>{L(ui.built)}</span></div>
      </div>
    </footer>
  );
}

function PageHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <header className="phead">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {sub && <p className="lead">{sub}</p>}
    </header>
  );
}

function SectionHead({ title, to, more, kicker }: { title: string; to?: string; more?: string; kicker?: string }) {
  return (
    <div className="shead">
      <div>{kicker && <p className="eyebrow">{kicker}</p>}<h2>{title}</h2></div>
      {to && more && <Link to={to} className="more">{more}<Icon n="arrow" s={16} /></Link>}
    </div>
  );
}

// ───────────────────────── accueil ─────────────────────────
function Home({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  const latest = [...certifications].filter((c) => c.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const fr = lang === "fr";
  return (
    <>
      <section className="hero wrap">
        <div className="hero-main">
          <p className="status rise" style={{ ["--i" as string]: 0 }}><span className="pulse" aria-hidden="true" />{L(profile.status)}</p>
          <h1 className="rise" style={{ ["--i" as string]: 1 }}>
            <span className="h-name">Said Mhamdi</span>
            <span className="h-tag">{L(profile.tagline)}</span>
          </h1>
          <p className="lead rise" style={{ ["--i" as string]: 2 }}>{L(profile.pitch)}</p>
          <div className="cta rise" style={{ ["--i" as string]: 3 }}>
            <Link to="/projects" className="btn">{L(ui.viewProjects)}<Icon n="arrow" s={17} /></Link>
            <a className="btn ghost" href={profile.cv} download>{L(ui.downloadCv)}<Icon n="down" s={17} /></a>
          </div>
        </div>
        <aside className="id-card rise" style={{ ["--i" as string]: 2 }} aria-label={fr ? "En bref" : "At a glance"}>
          <img className="avatar" src="/avatar.webp" alt={profile.name} width={112} height={112} fetchPriority="high" />
          <div className="id-name"><b>Said Mhamdi</b><span>{L(profile.role)}</span></div>
          <ul className="facts">
            <li><Icon n="pin" s={16} />{L(profile.location)}</li>
            <li><Icon n="cap" s={16} />ESPRIT · {fr ? "option ERP-BI" : "ERP-BI track"}</li>
            <li><Icon n="mail" s={16} /><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          </ul>
          <div className="id-links">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="ibtn" aria-label="GitHub"><Icon n="github" /></a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="ibtn" aria-label="LinkedIn"><Icon n="linkedin" /></a>
            <Link to="/contact" className="btn sm">{L(ui.contactMe)}</Link>
          </div>
        </aside>
      </section>

      <Kpis lang={lang} />

      <section className="block wrap">
        <SectionHead kicker={fr ? "Sélection" : "Selected work"} title={L(ui.featured)} to="/projects" more={L(ui.allProjects)} />
        <div className="features">{projects.filter((p) => p.featured).map((p, i) => <Feature key={p.id} p={p} lang={lang} flip={i % 2 === 1} />)}</div>
      </section>

      <section className="block wrap">
        <SectionHead kicker={fr ? "Aussi" : "Also"} title={fr ? "Autres projets" : "More projects"} />
        <div className="cards">{projects.filter((p) => !p.featured).slice(0, 6).map((p) => <ProjectCard key={p.id} p={p} lang={lang} />)}</div>
      </section>

      <section className="block wrap split">
        <div>
          <SectionHead kicker={fr ? "Parcours" : "Journey"} title={fr ? "Expérience" : "Experience"} to="/journey" more={fr ? "Tout le parcours" : "Full journey"} />
          <ol className="mini-xp">
            {experience.slice(0, 3).map((e) => (
              <li key={e.org + e.when}><span className="when">{e.when}</span><b>{L(e.title)}</b><span className="org">{e.org}</span></li>
            ))}
          </ol>
        </div>
        <div>
          <SectionHead kicker="Certifications" title={L(ui.lastCerts)} to="/certifications" more={L(ui.seeAll)} />
          <div className="mini-certs">
            {latest.map((c) => (
              <a key={c.id} href={c.verify ?? c.pdf} target="_blank" rel="noopener noreferrer" className="mini-cert">
                {c.badge ? <img src={c.badge} alt="" width={40} height={40} loading="lazy" decoding="async" /> : <span className="badge-ph" aria-hidden="true">{c.issuer.slice(0, 1)}</span>}
                <span><b>{c.name}</b><span className="dim">{c.issuer} · {c.date.slice(0, 4)}</span></span>
                <Icon n="out" s={16} />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="block wrap">
        <SectionHead kicker={fr ? "Essayez" : "Try it"} title={fr ? "Interrogez mon profil en SQL" : "Query my profile in SQL"} />
        <p className="lead narrow">{fr ? "Un vrai petit moteur SQL tourne dans votre navigateur, sur mes projets, stages et certifications. Cliquez un exemple ou écrivez votre requête." : "A real little SQL engine runs in your browser, over my projects, internships and certifications. Click an example or write your own query."}</p>
        <div className="console"><Console lang={lang} /></div>
      </section>
    </>
  );
}

function Console({ lang }: { lang: Lang }) {
  const first = "SELECT * FROM engineers WHERE name = 'Said Mhamdi';";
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
      <div className="console-bar"><Icon n="term" s={15} /><span>said.sql</span><span className="dim">PostgreSQL</span></div>
      <pre className="query"><span className="prompt">said=#</span> <SqlLine text={ran ? ran.q : first} /></pre>
      <div className="result" aria-live="polite">
        {!ran && (
          <>
            <div className="scroll-x"><table>
              <thead><tr><th>name</th><th>role</th><th>location</th><th>status</th></tr></thead>
              <tbody><tr><td>{profile.name}</td><td>{profile.role[lang]}</td><td>{profile.location[lang]}</td><td><span className="pill ok">{lang === "fr" ? "disponible" : "available"}</span></td></tr></tbody>
            </table></div>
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
        <button className="btn sm" type="submit">{ui.run[lang]}</button>
      </form>
      <div className="examples">{examples.map((x) => <button key={x} type="button" onClick={() => exec(x)}>{x.replace(/;$/, "")}</button>)}</div>
    </>
  );
}

function Kpis({ lang }: { lang: Lang }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <section className="kpis-band" aria-label={lang === "fr" ? "Quelques chiffres" : "Some numbers"}>
      <div className="wrap kpis" ref={ref}>
        {kpis.map((k) => (
          <div key={k.label.en} className="kpi">
            <div className="kpi-v"><CountUp to={k.value} run={seen} /></div>
            <div className="kpi-l">{k.label[lang]}</div>
            <div className="kpi-s">{k.source[lang]}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ───────────────────────── projets ─────────────────────────
function Metrics({ p, lang, max = 4 }: { p: Project; lang: Lang; max?: number }) {
  if (!p.metrics.length) return null;
  return <dl className="metrics">{p.metrics.slice(0, max).map((m) => <div key={m.l.en}><dt>{m.l[lang]}</dt><dd>{m.v}</dd></div>)}</dl>;
}

function Feature({ p, lang, flip }: { p: Project; lang: Lang; flip?: boolean }) {
  return (
    <article className={"feature" + (flip ? " flip" : "")}>
      <Link to={`/projects/${p.id}`} className="feature-cover" tabIndex={-1} aria-hidden="true"><Cover p={p} lang={lang} /></Link>
      <div className="feature-body">
        <p className="meta"><span>{p.year}</span><span>{madeAt(p.madeAt, lang)}</span>{p.private && <span className="priv"><Icon n="lock" s={13} />{lang === "fr" ? "privé" : "private"}</span>}</p>
        <h3><Link to={`/projects/${p.id}`}>{p.title}</Link></h3>
        <p>{p.oneLiner[lang]}</p>
        <Metrics p={p} lang={lang} max={3} />
        <div className="chips">{p.stack.slice(0, 6).map((s) => <span key={s} className="chip">{s}</span>)}</div>
        <div className="feature-links">
          <Link to={`/projects/${p.id}`} className="more">{ui.caseStudy[lang]}<Icon n="arrow" s={16} /></Link>
          {p.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="more soft">{l.label}<Icon n="out" s={15} /></a>)}
        </div>
      </div>
    </article>
  );
}

function ProjectCard({ p, lang }: { p: Project; lang: Lang }) {
  return (
    <article className="card proj">
      <Cover p={p} lang={lang} />
      <div className="proj-body">
        <p className="meta"><span>{p.year}</span><span>{madeAt(p.madeAt, lang)}</span>{p.private && <span className="priv"><Icon n="lock" s={13} /></span>}</p>
        <h3><Link to={`/projects/${p.id}`} className="stretch">{p.title}</Link></h3>
        <p>{p.oneLiner[lang]}</p>
        <div className="chips">{p.stack.slice(0, 4).map((s) => <span key={s} className="chip">{s}</span>)}</div>
      </div>
    </article>
  );
}

const CATS: { id: string; label: T }[] = [
  { id: "all", label: ui.filter },
  { id: "data", label: { fr: "Data & BI", en: "Data & BI" } },
  { id: "web", label: { fr: "Web & apps", en: "Web & apps" } },
  { id: "tools", label: { fr: "Outils, IA & jeux", en: "Tools, AI & games" } },
];

function Projects({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  const [cat, setCat] = useState("all");
  const list = projects.filter((p) => cat === "all" || p.cat === cat);
  const sorted = [...projects].sort((a, b) => Number(b.year) - Number(a.year));
  return (
    <div className="wrap">
      <PageHead eyebrow={`${projects.length} ${lang === "fr" ? "projets" : "projects"}`} title={L(ui.nav.projects)} sub={L(ui.projectsSub)} />
      <div className="filters" role="group" aria-label={lang === "fr" ? "Filtrer par catégorie" : "Filter by category"}>
        {CATS.map((c) => {
          const n = c.id === "all" ? projects.length : projects.filter((p) => p.cat === c.id).length;
          return <button key={c.id} className={"fchip" + (cat === c.id ? " on" : "")} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{L(c.label)}<span>{n}</span></button>;
        })}
      </div>
      <div className="cards">{list.map((p) => <ProjectCard key={p.id} p={p} lang={lang} />)}</div>

      <section className="block">
        <SectionHead title={L(ui.archive)} kicker={L(ui.archiveSub)} />
        <div className="table-card scroll-x">
          <table className="archive">
            <thead><tr><th>{L(ui.year)}</th><th>{L(ui.project)}</th><th className="hide-sm">{L(ui.madeAt)}</th><th className="hide-sm">{L(ui.builtWith)}</th><th>{L(ui.link)}</th></tr></thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id}>
                  <td className="num">{p.year}</td>
                  <td><Link to={`/projects/${p.id}`} className="arch-title">{p.title}</Link></td>
                  <td className="dim hide-sm">{madeAt(p.madeAt, lang)}</td>
                  <td className="hide-sm"><div className="chips">{p.stack.slice(0, 4).map((s) => <span key={s} className="chip">{s}</span>)}</div></td>
                  <td className="links">{p.links.length ? p.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<Icon n="out" s={14} /></a>) : <span className="dim priv"><Icon n="lock" s={14} />{lang === "fr" ? "privé" : "private"}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function CaseStudy({ p, lang }: { p: Project; lang: Lang }) {
  const L = (x: T) => x[lang];
  const i = projects.findIndex((x) => x.id === p.id);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  return (
    <article className="wrap case">
      <Link to="/projects" className="more back"><Icon n="back" s={16} />{L(ui.back)}</Link>
      <header className="case-head">
        <p className="eyebrow">{L(p.kind)} · {p.year} · {madeAt(p.madeAt, lang)}</p>
        <h1>{p.title}</h1>
        <p className="lead">{L(p.oneLiner)}</p>
        <div className="cta">
          {p.links.map((l) => <a key={l.href} className="btn" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<Icon n="out" s={16} /></a>)}
          {p.private && <a className="btn ghost" href={`mailto:${profile.email}?subject=${encodeURIComponent("Démo " + p.title)}`}><Icon n="lock" s={16} />{L(ui.privateRepo)}</a>}
        </div>
      </header>
      <div className="case-cover"><Cover p={p} lang={lang} /></div>
      {p.metrics.length > 0 && <Metrics p={p} lang={lang} max={6} />}
      <div className="case-grid">
        <section><h2>{L(ui.challenge)}</h2><p>{L(p.challenge)}</p></section>
        <section><h2>{L(ui.myRole)}</h2><p>{L(p.role)}</p></section>
      </div>
      <section className="case-sec">
        <h2>{L(ui.keyDecisions)}</h2>
        <ol className="decisions">{p.decisions.map((d, k) => <li key={k}><span className="num">{String(k + 1).padStart(2, "0")}</span><p>{L(d)}</p></li>)}</ol>
      </section>
      <section className="case-sec">
        <h2>{L(ui.result)}</h2>
        <p className="result-p">{L(p.result)}</p>
        <div className="chips">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
      </section>
      <nav className="pager" aria-label={lang === "fr" ? "Autres projets" : "Other projects"}>
        <Link to={`/projects/${prev.id}`}><span className="dim"><Icon n="back" s={14} />{L(ui.prev)}</span><b>{prev.title}</b></Link>
        <Link to={`/projects/${next.id}`} className="right"><span className="dim">{L(ui.next)}<Icon n="arrow" s={14} /></span><b>{next.title}</b></Link>
      </nav>
    </article>
  );
}

// ───────────────────────── parcours ─────────────────────────
function Journey({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  return (
    <div className="wrap">
      <PageHead eyebrow={lang === "fr" ? "2021 — aujourd'hui" : "2021 — today"} title={L(ui.nav.experience)} sub={L(ui.journeySub)} />
      <div className="journey">
        <ol className="timeline">
          {experience.map((e) => (
            <li key={e.org + e.when}>
              <span className="when">{e.when}</span>
              <h3>{L(e.title)}</h3>
              <p className="org">{e.org} · {L(e.place)}</p>
              <ul>{e.points.map((pt, i) => <li key={i}>{L(pt)}</li>)}</ul>
              {e.stack.length > 0 && <div className="chips">{e.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>}
            </li>
          ))}
        </ol>
        <div className="side-cards">
          <div className="card pad"><p className="eyebrow">{L(ui.education)}</p><h3>{L(education.title)}</h3><p className="org">{education.org}</p><span className="when">{education.when}</span></div>
          <div className="card pad"><p className="eyebrow">{L(ui.leadership)}</p>{leadership.map((x) => <div key={x.org} className="lead-row"><b>{x.org}</b><span>{L(x.title)}</span><span className="when">{x.when}</span></div>)}</div>
          <div className="card pad"><p className="eyebrow">{L(ui.languages)}</p>{languages.map((x) => <div key={x.name.en} className="langrow"><span>{L(x.name)}</span><span className="pill">{L(x.level)}</span></div>)}</div>
          <a className="btn ghost" href={profile.cv} download>{L(ui.downloadCv)}<Icon n="down" s={16} /></a>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── certifications ─────────────────────────
function Certs({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  return (
    <div className="wrap">
      <PageHead eyebrow={`${certifications.length} certifications`} title={L(ui.nav.certs)} sub={L(ui.certsSub)} />
      <div className="cert-grid">
        {certifications.map((c) => (
          <article key={c.id} className="card cert">
            <div className="cert-top">
              {c.badge ? <img src={c.badge} alt="" width={56} height={56} loading="lazy" decoding="async" /> : <span className="badge-ph big" aria-hidden="true">{c.issuer.slice(0, 1)}</span>}
              <span className="num dim">{c.date ? c.date.split("-").reverse().join("/") : L(ui.undated)}</span>
            </div>
            <h3>{c.name}</h3>
            <p className="dim">{c.issuer}{c.hours && ` · ${c.hours}`}</p>
            <div className="chips">{c.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
            <div className="cert-links">
              <a className="btn sm ghost" href={c.pdf} target="_blank" rel="noopener noreferrer">{L(ui.viewPdf)}<Icon n="out" s={14} /></a>
              {c.verify && <a className="btn sm" href={c.verify} target="_blank" rel="noopener noreferrer"><Icon n="check" s={14} />{L(ui.verify)}</a>}
            </div>
          </article>
        ))}
      </div>
    </div>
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
    <div className="wrap">
      <PageHead eyebrow={lang === "fr" ? "Prouvées par l'usage" : "Proven in use"} title={L(ui.nav.skills)} sub={L(ui.skillsSub)} />
      <div className="skill-groups">
        {skills.map((g) => (
          <section key={g.group.en} className="card pad skill-group">
            <h2>{L(g.group)}</h2>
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
          </section>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────── contact ─────────────────────────
function Contact({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false);
  const fr = lang === "fr";
  return (
    <div className="wrap contact">
      <PageHead eyebrow={fr ? "Contact" : "Contact"} title={ui.contactTitle[lang]} sub={ui.contactText[lang]} />
      <div className="contact-main">
        <a className="big-mail" href={`mailto:${profile.email}`}>{profile.email}<Icon n="out" s={30} /></a>
        <button className="btn ghost" onClick={() => { navigator.clipboard?.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
          <Icon n={copied ? "check" : "copy"} s={16} />{copied ? ui.copied[lang] : ui.copy[lang]}
        </button>
      </div>
      <div className="contact-grid">
        <a className="card pad clink" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><Icon n="linkedin" s={22} /><b>LinkedIn</b><span className="dim">said-mhamdi-6785a820a</span></a>
        <a className="card pad clink" href={profile.github} target="_blank" rel="noopener noreferrer"><Icon n="github" s={22} /><b>GitHub</b><span className="dim">Said-MHD</span></a>
        <a className="card pad clink" href={profile.cv} download><Icon n="down" s={22} /><b>CV</b><span className="dim">PDF</span></a>
        <div className="card pad clink"><Icon n="pin" s={22} /><b>{fr ? "Localisation" : "Location"}</b><span className="dim">{profile.location[lang]}</span></div>
      </div>
    </div>
  );
}

function NotFound({ lang }: { lang: Lang }) {
  return (
    <div className="wrap nf">
      <p className="eyebrow num">SELECT * FROM pages WHERE path = :url; — 0 {lang === "fr" ? "ligne" : "rows"}</p>
      <h1>404</h1>
      <p className="lead">{ui.notFound[lang]}</p>
      <Link to="/" className="btn">{ui.home[lang]}<Icon n="arrow" s={16} /></Link>
    </div>
  );
}

// ───────────────────────── palette & assistant ─────────────────────────
function Palette({ lang, onClose, go, onCv, onLang }: { lang: Lang; onClose: () => void; go: (to: string) => void; onCv: () => void; onLang: () => void }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const items = useMemo(() => {
    const all = [
      ...PAGES.map((p) => ({ label: NAV[p.id][lang], hint: lang === "fr" ? "Page" : "Page", run: () => go(p.path) })),
      ...projects.map((p) => ({ label: p.title, hint: lang === "fr" ? "Projet" : "Project", run: () => go(`/projects/${p.id}`) })),
      { label: lang === "fr" ? "Télécharger le CV" : "Download CV", hint: "PDF", run: onCv },
      { label: lang === "fr" ? "Switch to English" : "Passer en français", hint: lang === "fr" ? "Langue" : "Language", run: onLang },
    ];
    return all.filter((x) => x.label.toLowerCase().includes(q.toLowerCase()));
  }, [q, lang, go, onCv, onLang]);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={ui.palette[lang]}>
        <input autoFocus value={q} placeholder={ui.palette[lang]} aria-label={ui.palette[lang]} onChange={(e) => { setQ(e.target.value); setI(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(items.length - 1, x + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
            if (e.key === "Enter") items[i]?.run();
          }} />
        <ul role="listbox">{items.map((x, k) => <li key={x.label} role="option" aria-selected={k === i} className={k === i ? "on" : ""} onMouseEnter={() => setI(k)} onClick={x.run}><span>{x.label}</span><span className="dim">{x.hint}</span></li>)}</ul>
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
      <button className="ask-fab" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={ui.askTitle[lang]}><Icon n={open ? "close" : "chat"} s={20} /><span>{ui.askTitle[lang]}</span></button>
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
            <button className="ibtn solid" type="submit" aria-label={lang === "fr" ? "Envoyer" : "Send"}><Icon n="send" s={16} /></button>
          </form>
        </div>
      )}
    </>
  );
}

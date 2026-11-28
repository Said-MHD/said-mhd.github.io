import { useEffect, useMemo, useRef, useState } from "react";
import {
  certifications, education, experience, faq, kpis, langStats, languages, leadership, profile, projects, skills, ui,
  type Lang, type Project, type T,
} from "./data";
import { examples, run, type Result } from "./sql";

const SECTIONS = ["home", "projects", "experience", "certs", "skills", "contact"] as const;
type Section = (typeof SECTIONS)[number];
const FILES: Record<Section, string> = {
  home: "said.sql", projects: "projects.pbix", experience: "journey.csv",
  certs: "certifications.db", skills: "skills.json", contact: "contact.md",
};
const ICONS: Record<Section, string> = { home: "▤", projects: "◧", experience: "⇢", certs: "✦", skills: "⌘", contact: "✉" };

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

function useInView<E extends Element>(once = true) {
  const ref = useRef<E | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); if (once) io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return [ref, seen] as const;
}

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function CountUp({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (reduceMotion()) { setN(to); return; }
    let raf = 0; const t0 = performance.now(); const d = 1400;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / d);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, run]);
  return <>{n.toLocaleString("fr-FR")}</>;
}

function Typed({ text, onDone }: { text: string; onDone: () => void }) {
  const [i, setI] = useState(0);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    if (reduceMotion()) { setI(text.length); done.current(); return; }
    setI(0);
    let k = 0;
    const id = setInterval(() => {
      k++; setI(k);
      if (k >= text.length) { clearInterval(id); setTimeout(() => done.current(), 250); }
    }, 28);
    return () => clearInterval(id);
  }, [text]);
  return <>{text.slice(0, i)}<span className="caret" aria-hidden /></>;
}

function SqlLine({ text }: { text: string }) {
  // coloration très simple : mots-clés, chaînes
  const parts = text.split(/('[^']*'|\b(?:SELECT|FROM|WHERE|AND|ORDER BY|LIMIT)\b|\*|;)/g);
  return <>{parts.map((p, i) =>
    /^'/.test(p) ? <span key={i} className="tok-str">{p}</span>
      : /^(SELECT|FROM|WHERE|AND|ORDER BY|LIMIT)$/.test(p) ? <span key={i} className="tok-kw">{p}</span>
        : <span key={i}>{p}</span>)}</>;
}

export default function App() {
  const [lang, setLang] = useStored<Lang>("lang", "fr", () => (navigator.language.startsWith("fr") || navigator.language.startsWith("ar") ? "fr" : "en"));
  const [theme, setTheme] = useStored<"dark" | "light">("theme", "dark");
  const L = (x: T) => x[lang];
  const [active, setActive] = useState<Section>("home");
  const [open, setOpen] = useState<Project | null>(null);
  const [palette, setPalette] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [sqlDone, setSqlDone] = useState(false);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  // section active pendant le défilement
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id as Section); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    SECTIONS.forEach((s) => { const el = document.getElementById(s); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      if (e.key === "Escape") { setPalette(false); setOpen(null); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const go = (s: Section) => { document.getElementById(s)?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth" }); setPalette(false); };
  const sql = "SELECT * FROM engineers WHERE name = 'Said Mhamdi';";
  useReveal();

  return (
    <div className="studio">
      <a className="skip" href="#home">{lang === "fr" ? "Aller au contenu" : "Skip to content"}</a>
      {/* barre latérale : les « fichiers » du studio */}
      <aside className="side" aria-label="Navigation">
        <div className="brand" onClick={() => go("home")}>
          <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden><rect width="64" height="64" rx="14" fill="var(--panel2)" /><rect x="12" y="34" width="8" height="18" rx="2" fill="var(--accent)" /><rect x="24" y="24" width="8" height="28" rx="2" fill="var(--accent)" opacity=".75" /><rect x="36" y="14" width="8" height="38" rx="2" fill="var(--gold)" /><rect x="48" y="28" width="6" height="24" rx="2" fill="var(--accent)" opacity=".5" /></svg>
          <span><b>Said</b> · Data Studio</span>
        </div>
        <div className="side-label">{lang === "fr" ? "EXPLORATEUR" : "EXPLORER"}</div>
        <nav>
          {SECTIONS.map((s) => (
            <button key={s} className={"file" + (active === s ? " on" : "")} onClick={() => go(s)}>
              <span className="ico">{ICONS[s]}</span><span className="fname">{FILES[s]}</span>
              <span className="flabel">{L(ui.nav[s])}</span>
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </aside>

      <main className="main">
        <header className="top">
          <div className="tabs" role="tablist">
            {SECTIONS.map((s) => (
              <button key={s} role="tab" aria-selected={active === s} className={"tab" + (active === s ? " on" : "")} onClick={() => go(s)}>{FILES[s]}</button>
            ))}
          </div>
          <div className="actions">
            <button className="ghost kbd" onClick={() => setPalette(true)} title={L(ui.palette)}>⌘K</button>
            <button className="ghost" onClick={() => setLang(lang === "fr" ? "en" : "fr")} title={lang === "fr" ? "Switch to English" : "Passer en français"}>{lang === "fr" ? "EN" : "FR"}</button>
            <button className="ghost" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? (lang === "fr" ? "Mode clair" : "Light mode") : (lang === "fr" ? "Mode sombre" : "Dark mode")}>{theme === "dark" ? "☀" : "☾"}</button>
            <a className="btn small" href={profile.cv} download>CV ↓</a>
          </div>
        </header>

        {/* ───────── ACCUEIL : la requête ───────── */}
        <section id="home" className="hero">
          <div className="console">
            <div className="console-bar"><span className="dot r" /><span className="dot y" /><span className="dot g" /><span className="console-title">said.sql — PostgreSQL 16</span></div>
            {!sqlDone
              ? <pre className="query"><span className="prompt">said=#</span> <Typed text={sql} onDone={() => setSqlDone(true)} /></pre>
              : <Console lang={lang} first={sql} />}
            {!sqlDone && <div className="result" />}
          </div>

          <div className="hero-text">
            <img className="avatar rise" style={{ ["--i" as string]: 0 }} src="/avatar.webp" alt={profile.name} width={88} height={88} fetchPriority="high" />
            <h1 className="rise" style={{ ["--i" as string]: 1 }}>Said <span className="hl">Mhamdi</span></h1>
            <p className="role rise" style={{ ["--i" as string]: 2 }}>{L(profile.role)}</p>
            <p className="tagline rise" style={{ ["--i" as string]: 3 }}>{L(profile.tagline)}</p>
            <p className="pitch rise" style={{ ["--i" as string]: 4 }}>{L(profile.pitch)}</p>
            <div className="cta rise" style={{ ["--i" as string]: 5 }}>
              <button className="btn" onClick={() => go("projects")}>{L(ui.viewProjects)} →</button>
              <a className="btn outline" href={profile.cv} download>{L(ui.downloadCv)}</a>
              <button className="btn text" onClick={() => go("contact")}>{L(ui.contactMe)}</button>
            </div>
          </div>
          <Kpis lang={lang} />
        </section>

        {/* ───────── PROJETS ───────── */}
        <section id="projects">
          <SectionHead file={FILES.projects} title={L(ui.nav.projects)} />
          <div className="featured">
            {projects.filter((p) => p.featured).map((p) => <ProjectCard key={p.id} p={p} lang={lang} big onOpen={() => setOpen(p)} />)}
          </div>
          <div className="grid">
            {projects.filter((p) => !p.featured).map((p) => <ProjectCard key={p.id} p={p} lang={lang} onOpen={() => setOpen(p)} />)}
          </div>
        </section>

        {/* ───────── PARCOURS ───────── */}
        <section id="experience">
          <SectionHead file={FILES.experience} title={L(ui.nav.experience)} />
          <div className="journey">
            <ol className="timeline">
              {experience.map((e) => (
                <li key={e.org + e.when}>
                  <span className="when">{e.when}</span>
                  <h3>{L(e.title)}</h3>
                  <div className="org">{e.org} · {L(e.place)}</div>
                  <ul>{e.points.map((p, i) => <li key={i}>{L(p)}</li>)}</ul>
                </li>
              ))}
            </ol>
            <div className="side-cards">
              <div className="card">
                <div className="card-k">{L(ui.education)}</div>
                <h3>{L(education.title)}</h3>
                <div className="org">{education.org}</div>
                <span className="when">{education.when}</span>
              </div>
              <div className="card">
                <div className="card-k">{L(ui.leadership)}</div>
                {leadership.map((x) => <div key={x.org} className="lead"><b>{x.org}</b><span>{L(x.title)}</span><span className="when">{x.when}</span></div>)}
              </div>
              <div className="card">
                <div className="card-k">{L(ui.languages)}</div>
                {languages.map((x) => <div key={x.name.en} className="langrow"><span>{L(x.name)}</span><span className="pill">{L(x.level)}</span></div>)}
              </div>
            </div>
          </div>
        </section>

        {/* ───────── CERTIFICATIONS : une vraie table ───────── */}
        <section id="certs">
          <SectionHead file={FILES.certs} title={L(ui.nav.certs)} />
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

        {/* ───────── COMPÉTENCES ───────── */}
        <section id="skills">
          <SectionHead file={FILES.skills} title={L(ui.nav.skills)} />
          <LangChart lang={lang} />
          <div className="skills">
            {skills.map((g) => (
              <div key={g.group.en} className="card">
                <div className="card-k">{L(g.group)}</div>
                <div className="chips">{g.items.map((s) => <span key={s} className="chip">{s}</span>)}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ───────── CONTACT ───────── */}
        <section id="contact" className="contact">
          <SectionHead file={FILES.contact} title={L(ui.nav.contact)} />
          <Contact lang={lang} />
        </section>

        <footer className="foot"><span>© {new Date().getFullYear()} {profile.name}</span><span>{L(ui.built)}</span></footer>
      </main>

      {open && <CaseStudy p={open} lang={lang} onClose={() => setOpen(null)} />}
      {palette && <Palette lang={lang} onGo={go} onClose={() => setPalette(false)} onCv={() => { window.open(profile.cv); setPalette(false); }} onLang={() => { setLang(lang === "fr" ? "en" : "fr"); setPalette(false); }} />}
      <Ask lang={lang} open={askOpen} setOpen={setAskOpen} />
    </div>
  );
}

// fait apparaître chaque section quand elle arrive à l'écran
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll("section:not(#home)");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
    els.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
    return () => io.disconnect();
  }, []);
}

// La console : la première requête montre le profil, ensuite le visiteur interroge les données.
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
        {ran?.r.kind === "rows" && (
          <>
            <div className="scroll-x"><table>
              <thead><tr>{ran.r.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{ran.r.rows.map((row, i) => <tr key={i}>{ran.r.kind === "rows" && ran.r.columns.map((c) => <td key={c}>{String(row[c])}</td>)}</tr>)}</tbody>
            </table></div>
            <div className="rows">{ran.r.rows.length === 0 ? ui.noRows[lang] : `${ran.r.rows.length} ${lang === "fr" ? (ran.r.rows.length > 1 ? "lignes" : "ligne") : (ran.r.rows.length > 1 ? "rows" : "row")}`} · {ran.r.ms.toFixed(3).replace(".", lang === "fr" ? "," : ".")} s</div>
          </>
        )}
        {ran?.r.kind === "error" && <div className="sql-err"><b>{ran.r.message}</b>{ran.r.hint && <span>{ran.r.hint}</span>}</div>}
        {ran?.r.kind === "info" && <div className="rows">{ran.r.message}</div>}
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
      <div className="examples">
        {examples.map((x) => <button key={x} type="button" onClick={() => exec(x)}>{x.replace(/;$/, "")}</button>)}
      </div>
    </>
  );
}

// Un seul message : la part de chaque langage. Barres triées, partent de zéro, une couleur d'accent.
function LangChart({ lang }: { lang: Lang }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const max = Math.max(...langStats.items.map((i) => i.pct));
  return (
    <figure className="chart card" ref={ref}>
      <figcaption><h3>{ui.chartTitle[lang]}</h3><p className="dim">{ui.chartSub[lang]}</p></figcaption>
      <div className="bars" role="list">
        {langStats.items.map((it, i) => (
          <div className="bar-row" role="listitem" key={it.name}>
            <span className="bar-name">{it.name}</span>
            <span className="bar-track"><span className={"bar-fill" + (i === 0 ? " hot" : "")} style={{ width: seen ? `${(it.pct / max) * 100}%` : "0%" }} /></span>
            <span className="bar-val">{it.pct.toLocaleString(lang === "fr" ? "fr-FR" : "en-US", { minimumFractionDigits: 1 })} %</span>
          </div>
        ))}
      </div>
      <p className="chart-src">{ui.chartSource[lang]}</p>
    </figure>
  );
}

function SectionHead({ file, title }: { file: string; title: string }) {
  return <div className="shead"><span className="mono">{file}</span><h2>{title}</h2></div>;
}

function Kpis({ lang }: { lang: Lang }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <div className="kpis" ref={ref}>
      {kpis.map((k) => (
        <div key={k.label.en} className="kpi">
          <div className="kpi-v"><CountUp to={k.value} run={seen} />{k.suffix}</div>
          <div className="kpi-l">{k.label[lang]}</div>
          <div className="kpi-s">{k.source[lang]}</div>
          <svg className="spark" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden><polyline points="0,20 15,17 30,18 45,12 60,13 75,7 100,3" /></svg>
        </div>
      ))}
    </div>
  );
}

function ProjectCard({ p, lang, big, onOpen }: { p: Project; lang: Lang; big?: boolean; onOpen: () => void }) {
  return (
    <article className={"proj" + (big ? " big" : "")} onClick={onOpen} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onOpen()}>
      <div className="proj-top"><span className="kind">{p.kind[lang]}</span><span className="mono dim">{p.year}</span></div>
      <h3>{p.title}</h3>
      <p>{p.oneLiner[lang]}</p>
      {big && p.metrics.length > 0 && (
        <div className="metrics">{p.metrics.map((m) => <div key={m.l.en}><b>{m.v}</b><span>{m.l[lang]}</span></div>)}</div>
      )}
      <div className="chips">{p.stack.slice(0, big ? 9 : 4).map((s) => <span key={s} className="chip">{s}</span>)}</div>
      <div className="proj-foot"><span>{ui.caseStudy[lang]} →</span>{p.private && <span className="dim">🔒 {ui.privateRepo[lang]}</span>}</div>
    </article>
  );
}

function CaseStudy({ p, lang, onClose }: { p: Project; lang: Lang; onClose: () => void }) {
  const L = (x: T) => x[lang];
  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={p.title}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="ghost closex" onClick={onClose} aria-label={L(ui.close)}>✕</button>
        <span className="kind">{L(p.kind)} · {p.year}</span>
        <h2>{p.title}</h2>
        <p className="lead-p">{L(p.oneLiner)}</p>
        {p.metrics.length > 0 && <div className="metrics">{p.metrics.map((m) => <div key={m.l.en}><b>{m.v}</b><span>{L(m.l)}</span></div>)}</div>}
        <div className="cs-grid">
          <div><h4>{L(ui.challenge)}</h4><p>{L(p.challenge)}</p></div>
          <div><h4>{L(ui.myRole)}</h4><p>{L(p.role)}</p></div>
        </div>
        <h4>{L(ui.keyDecisions)}</h4>
        <ul className="decisions">{p.decisions.map((d, i) => <li key={i}>{L(d)}</li>)}</ul>
        <h4>{L(ui.result)}</h4><p>{L(p.result)}</p>
        <div className="chips">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        <div className="cta">
          {p.links.map((l) => <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
          {p.private && <a className="btn outline" href={`mailto:${profile.email}?subject=${encodeURIComponent("Démo " + p.title)}`}>🔒 {L(ui.privateRepo)}</a>}
        </div>
      </div>
    </div>
  );
}

function Contact({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="contact-box">
      <h3>{ui.contactTitle[lang]}</h3>
      <p>{ui.contactText[lang]}</p>
      <div className="cta">
        <a className="btn" href={`mailto:${profile.email}`}>{profile.email}</a>
        <button className="btn outline" onClick={() => { navigator.clipboard?.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>{copied ? ui.copied[lang] : ui.copy[lang]}</button>
        <a className="btn text" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a className="btn text" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
      </div>
    </div>
  );
}

function Palette({ lang, onGo, onClose, onCv, onLang }: { lang: Lang; onGo: (s: Section) => void; onClose: () => void; onCv: () => void; onLang: () => void }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const items = useMemo(() => {
    const all = [
      ...SECTIONS.map((s) => ({ label: `${FILES[s]} — ${ui.nav[s][lang]}`, run: () => onGo(s) })),
      ...projects.map((p) => ({ label: `◧ ${p.title}`, run: () => onGo("projects") })),
      { label: lang === "fr" ? "↓ Télécharger le CV" : "↓ Download CV", run: onCv },
      { label: lang === "fr" ? "⇄ Switch to English" : "⇄ Passer en français", run: onLang },
    ];
    return all.filter((x) => x.label.toLowerCase().includes(q.toLowerCase()));
  }, [q, lang, onGo, onCv, onLang]);
  return (
    <div className="overlay top-al" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <input autoFocus value={q} placeholder={ui.palette[lang]} onChange={(e) => { setQ(e.target.value); setI(0); }}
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
  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { me: true, text }, { me: false, text: answer(text, lang) }]);
    setQ("");
  };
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

// Portfolio de Said Mhamdi présenté comme l'écran d'accueil d'une console de jeu :
// onglets en haut, rangée de tuiles, grande image de l'élément choisi, cartes d'activité, trophées.
// Contrôle au clavier (flèches + Entrée), à la souris ou au doigt. Aucune animation.
import { useEffect, useRef, useState, type KeyboardEvent as RKey } from "react";
import {
  certifications, education, experience, kpis, languages, leadership, profile, projects, skills, ui,
  type Lang, type Project, type T,
} from "./data";
import { examples, run, type Result } from "./sql";
import { Link, Router, clean, useRoute } from "./router";
import { Ambient, Art, Boot, TrophyToast, UNLOCKS, buzz, hue, setSound, sfx, unlock, useGamepad, useUnlocked } from "./fx";

const tt = (fr: string, en: string): T => ({ fr, en });

// ───────────────────────── onglets du haut ─────────────────────────
type TabId = "home" | "library" | "profile" | "trophies" | "campaign" | "gear" | "terminal" | "contact";
const TABS: { id: TabId; path: string; title: T }[] = [
  { id: "home", path: "/", title: tt("Accueil", "Home") },
  { id: "library", path: "/projects", title: tt("Projets", "Projects") },
  { id: "profile", path: "/profile", title: tt("Profil", "Profile") },
  { id: "trophies", path: "/certifications", title: tt("Trophées", "Trophies") },
  { id: "campaign", path: "/journey", title: tt("Parcours", "Journey") },
  { id: "gear", path: "/skills", title: tt("Compétences", "Skills") },
  { id: "terminal", path: "/terminal", title: tt("Terminal", "Terminal") },
  { id: "contact", path: "/contact", title: tt("Contact", "Contact") },
];

export function routes() {
  return [...TABS.map((t) => t.path), ...projects.map((p) => `/projects/${p.id}`)];
}
export function meta(path: string): { title: string; description: string } {
  const p = clean(path);
  const base = "Said Mhamdi";
  const proj = projects.find((x) => p === `/projects/${x.id}`);
  if (proj) return { title: `${proj.title} · Étude de cas · ${base}`, description: proj.oneLiner.fr };
  const m: Record<string, [string, string]> = {
    "/": [`${base} · Ingénieur BI, Data & Full-Stack`, "Said Mhamdi, élève ingénieur BI & Data à ESPRIT (Tunis). Portfolio en forme de console : projets, trophées (certifications), parcours, compétences et CV."],
    "/projects": [`Projets · ${base}`, "Bibliothèque des projets de Said Mhamdi : DSCS, Green Flux, SaidSense, SaidKeep, SaïdPendu, applications web et outils."],
    "/profile": [`Profil · ${base}`, "Profil de Said Mhamdi : élève ingénieur BI & Data à ESPRIT, option ERP-BI, langues, engagement et CV."],
    "/certifications": [`Trophées · ${base}`, "Certifications de Said Mhamdi : AWS Academy Cloud Foundations, Hashgraph Developer, Cisco CCNAv7 SRWE, Business Intelligence."],
    "/journey": [`Parcours · ${base}`, "Parcours de Said Mhamdi : BNA, ESPRIT, ALLIANCE Tunisia, projet de fin d'études chez Tukhnanutha."],
    "/skills": [`Compétences · ${base}`, "Compétences de Said Mhamdi, chacune reliée aux projets où elle a servi."],
    "/terminal": [`Terminal SQL · ${base}`, "Interrogez le profil de Said Mhamdi en SQL : projets, stages, certifications, compétences."],
    "/contact": [`Contact · ${base}`, "Contacter Said Mhamdi pour un stage, un poste ou un projet BI, Data ou Full-Stack."],
  };
  const [title, description] = m[p] ?? [`Page introuvable · ${base}`, "Cette page n'existe pas."];
  return { title, description };
}

// ───────────────────────── icônes ─────────────────────────
const PATHS: Record<string, string> = {
  arrow: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6", out: "M7 17L17 7M8 7h9v9", down: "M12 4v11M7 10l5 5 5-5M5 20h14",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6", lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3", check: "M5 12l5 5 9-10", copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", term: "M5 7l5 5-5 5M12 17h7",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1.5-4 4.5-6 8-6s6.5 2 8 6",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5", gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c.8-3 3.2-5 6-5s5.2 2 6 5M16 5a3 3 0 0 1 0 6M18 14c1.6.7 2.6 2.4 3 5",
};
const BRAND: Record<string, string> = {
  github: "M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z",
  linkedin: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
};
function Icon({ n, s = 18 }: { n: string; s?: number }) {
  if (BRAND[n]) return <svg className="icon" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={BRAND[n]} fill="currentColor" /></svg>;
  return <svg className="icon" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[n]} /></svg>;
}

// ───────────────────────── outils ─────────────────────────
const madeAt = (m: string, lang: Lang) =>
  m === "Personnel" ? (lang === "fr" ? "Personnel" : "Personal") : m === "Équipe" ? (lang === "fr" ? "Projet d'équipe" : "Team project") : m;
const short = (p: Project) => p.title.split(" · ")[0];
const ORDER = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || Number(b.year) - Number(a.year));

function useStored<V extends string>(key: string, initial: V): [V, (v: V) => void] {
  const [v, setV] = useState<V>(initial);
  const ready = useRef(false);
  useEffect(() => { const s = localStorage.getItem(key) as V | null; if (s && s !== initial) setV(s); ready.current = true; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready.current) localStorage.setItem(key, v); }, [key, v]);
  return [v, setV];
}

// ───────────────────────── application ─────────────────────────
export default function App({ url = "/" }: { url?: string }) {
  return <Router url={url}><Console /></Router>;
}

function Console() {
  const { path } = useRoute();
  const [lang, setLang] = useStored<Lang>("lang", "fr");
  const [clock, setClock] = useState("");
  const [sound, setSoundPref] = useStored<"on" | "off">("sound", "on");
  const [intro, setIntro] = useState(0);
  const fr = lang === "fr";
  useEffect(() => { setSound(sound === "on"); }, [sound]);
  const L = (x: T) => x[lang];
  const proj = projects.find((p) => path === `/projects/${p.id}`);
  const tab = proj ? "library" : TABS.find((t) => t.path === path)?.id;

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { document.title = meta(path).title; }, [path]);
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString(fr ? "fr-FR" : "en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick(); const id = setInterval(tick, 20000); return () => clearInterval(id);
  }, [fr]);

  return (
    <div className="console">
      <Ambient />
      <Boot lang={lang} onDone={() => { setIntro((k) => k + 1); window.setTimeout(() => unlock("start"), 900); }} />
      <TrophyToast lang={lang} />
      <a className="skip" href="#ecran">{fr ? "Aller au contenu" : "Skip to content"}</a>
      <header className="topbar">
        <nav className="tabs" aria-label={fr ? "Menu principal" : "Main menu"}>
          {TABS.map((t) => <Link key={t.id} to={t.path} className={"tab" + (tab === t.id ? " on" : "")} aria-current={path === t.path ? "page" : undefined}>{L(t.title)}</Link>)}
        </nav>
        <div className="status">
          <button className="sbtn icon-only" onClick={() => { setSoundPref(sound === "on" ? "off" : "on"); }} aria-label={sound === "on" ? (fr ? "Couper le son" : "Mute") : (fr ? "Activer le son" : "Unmute")} aria-pressed={sound === "on"}>
            <svg className="icon" width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" />{sound === "on" ? <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /> : <path d="M17 9l5 6M22 9l-5 6" />}</svg>
          </button>
          <button className="sbtn" onClick={() => setLang(fr ? "en" : "fr")} aria-label={fr ? "EN · Switch to English" : "FR · Passer en français"}>{fr ? "EN" : "FR"}</button>
          <Link to="/profile" className="me" aria-label={fr ? "Profil de Said" : "Said's profile"}><img src="/avatar.webp" alt="" width={34} height={34} /></Link>
          <span className="clock" aria-hidden="true">{clock}</span>
        </div>
      </header>
      <main id="ecran" tabIndex={-1} key={path} className="screen">
        {proj ? <Hub p={proj} lang={lang} />
          : tab === "home" ? <Home key={intro} lang={lang} />
            : tab === "library" ? <Library lang={lang} />
              : tab === "profile" ? <Profile lang={lang} />
                : tab === "trophies" ? <Trophies lang={lang} />
                  : tab === "campaign" ? <Campaign lang={lang} />
                    : tab === "gear" ? <Gear lang={lang} />
                      : tab === "terminal" ? <Terminal lang={lang} />
                        : tab === "contact" ? <Contact lang={lang} />
                          : <NotFound lang={lang} />}
      </main>
      <footer className="hints" aria-hidden="true">
        <span><kbd>←</kbd><kbd>→</kbd>{fr ? "Choisir" : "Select"}</span>
        <span><kbd>Entrée</kbd>{fr ? "Ouvrir" : "Open"}</span>
        <span className="sig">{fr ? "Conçu et développé par Said Mhamdi" : "Designed and built by Said Mhamdi"}</span>
      </footer>
    </div>
  );
}

// ───────────────────────── accueil : rangée de tuiles ─────────────────────────
type Item = { key: string; label: string; to: string; kind: "profile" | "project" | "app"; p?: Project; icon?: string };
function Home({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const L = (x: T) => x[lang];
  const items: Item[] = [
    { key: "profile", label: "Said Mhamdi", to: "/profile", kind: "profile" },
    ...ORDER.map((p) => ({ key: p.id, label: short(p), to: `/projects/${p.id}`, kind: "project" as const, p })),
    { key: "library", label: fr ? "Tous les projets" : "All projects", to: "/projects", kind: "app", icon: "grid" },
    { key: "trophies", label: fr ? "Trophées" : "Trophies", to: "/certifications", kind: "app", icon: "trophy" },
    { key: "terminal", label: "Terminal SQL", to: "/terminal", kind: "app", icon: "term" },
  ];
  const [i, setI] = useState(0);
  const { go } = useRoute();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const cur = items[i];
  const open = (to: string) => { sfx("open"); go(to); };
  const move = (d: number) => { const n = Math.max(0, Math.min(items.length - 1, i + d)); if (n !== i) { sfx("tick"); buzz(); } setI(n); refs.current[n]?.focus(); refs.current[n]?.scrollIntoView({ block: "nearest", inline: "nearest" }); };
  useGamepad({ left: () => move(-1), right: () => move(1), ok: () => open(items[i].to), back: () => history.back() });
  const onKey = (e: RKey) => {
    if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
    if (e.key === "Home") { e.preventDefault(); move(-99); }
    if (e.key === "End") { e.preventDefault(); move(99); }
  };
  const p = cur.p;
  return (
    <section className={"home" + (p ? "" : " home-" + cur.key)} style={p ? { ["--h" as string]: hue(p.id) } : undefined}>
      <div className="backdrop" key={"fond-" + cur.key} aria-hidden="true">{p ? <Art p={p} big /> : cur.kind === "profile" ? <img src="/avatar.webp" alt="" /> : <span className="app-glow" />}</div>
      <h1 className="sr-only">Said Mhamdi · {L(profile.role)}</h1>
      <div className="row" role="toolbar" aria-label={fr ? "Projets et applications" : "Projects and apps"} onKeyDown={onKey}>
        {items.map((it, k) => (
          <button key={it.key} ref={(el) => { refs.current[k] = el; }} className={"tile" + (k === i ? " sel" : "")} aria-pressed={k === i}
            tabIndex={k === i ? 0 : -1} aria-label={it.label}
            style={{ ["--k" as string]: k }} onClick={() => { if (k === i) open(it.to); else { sfx("tick"); setI(k); } }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(it.to); } }}>
            {it.kind === "project" && it.p ? <Art p={it.p} /> : it.kind === "profile" ? <img src="/avatar.webp" alt="" width={96} height={96} /> : <span className="appicon"><Icon n={it.icon!} s={34} /></span>}
          </button>
        ))}
        <span className="row-title" aria-hidden="true">{cur.label}</span>
      </div>

      <div className="info" key={"texte-" + cur.key}>
        {cur.kind === "profile" && (
          <>
            <p className="eyebrow">{L(profile.role)}</p>
            <h2 className="big">Said Mhamdi</h2>
            <p className="desc">{L(profile.tagline)} {L(profile.pitch)}</p>
            <div className="actions">
              <Link to="/profile" className="cta">{fr ? "Voir le profil" : "View profile"}</Link>
              <a className="round" href={profile.cv} download aria-label={L(ui.downloadCv)} title={L(ui.downloadCv)}><Icon n="down" /></a>
              <a className="round" href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><Icon n="github" /></a>
              <a className="round" href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><Icon n="linkedin" /></a>
            </div>
            <div className="cards">
              {kpis.map((k) => <div key={k.label.en} className="card stat"><b>{k.value.toLocaleString("fr-FR")}</b><span>{k.label[lang]}</span><small>{k.source[lang]}</small></div>)}
            </div>
          </>
        )}
        {p && (
          <>
            <p className="eyebrow">{L(p.kind)} · {p.year}</p>
            <h2 className="big">{p.title}</h2>
            <p className="desc">{L(p.oneLiner)}</p>
            <div className="actions">
              <Link to={`/projects/${p.id}`} className="cta">{fr ? "Voir le projet" : "View project"}</Link>
              {p.links.map((l) => <a key={l.href} className="round" href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} title={l.label}><Icon n={l.label === "GitHub" ? "github" : "out"} /></a>)}
              {p.private && <span className="tag"><Icon n="lock" s={14} />{fr ? "Dépôt privé" : "Private repo"}</span>}
            </div>
            {p.metrics.length > 0 && <div className="cards">{p.metrics.slice(0, 4).map((m) => <div key={m.l.en} className="card stat"><b>{m.v}</b><span>{L(m.l)}</span></div>)}</div>}
          </>
        )}
        {cur.kind === "app" && (
          <>
            <p className="eyebrow">{fr ? "Application" : "App"}</p>
            <h2 className="big">{cur.label}</h2>
            <p className="desc">{cur.key === "library" ? (fr ? `Les ${projects.length} projets, classés par catégorie.` : `All ${projects.length} projects, by category.`)
              : cur.key === "trophies" ? (fr ? `${certifications.length} certifications, avec PDF et vérification.` : `${certifications.length} certifications, with PDF and verification.`)
                : (fr ? "Interrogez mon profil en SQL, directement dans le navigateur." : "Query my profile in SQL, right in the browser.")}</p>
            <div className="actions"><Link to={cur.to} className="cta">{fr ? "Ouvrir" : "Open"}</Link></div>
          </>
        )}
      </div>
    </section>
  );
}

// ───────────────────────── page d'un projet ─────────────────────────
function Hub({ p, lang }: { p: Project; lang: Lang }) {
  const fr = lang === "fr";
  useEffect(() => { const t = window.setTimeout(() => unlock("project"), 700); return () => clearTimeout(t); }, []);
  const L = (x: T) => x[lang];
  const similar = projects.filter((x) => x.id !== p.id && x.cat === p.cat).concat(projects.filter((x) => x.id !== p.id && x.cat !== p.cat)).slice(0, 6);
  return (
    <article className="hub" style={{ ["--h" as string]: hue(p.id) }}>
      <div className="backdrop" aria-hidden="true"><Art p={p} big /></div>
      <div className="hub-head">
        <Link to="/projects" className="back"><Icon n="back" s={16} />{fr ? "Projets" : "Projects"}</Link>
        <p className="eyebrow">{L(p.kind)} · {p.year} · {madeAt(p.madeAt, lang)}</p>
        <h1 className="big">{p.title}</h1>
        <p className="desc">{L(p.oneLiner)}</p>
        <div className="actions">
          {p.links.map((l, k) => <a key={l.href} className={k === 0 ? "cta" : "pill"} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<Icon n="out" s={15} /></a>)}
          {p.private && <a className="cta" href={`mailto:${profile.email}?subject=${encodeURIComponent("Démo " + p.title)}`}><Icon n="lock" s={15} />{fr ? "Demander une démo" : "Request a demo"}</a>}
        </div>
      </div>
      {p.demo && (
        <section className="block trailer">
          <h2 className="bt">{fr ? "Démo réelle" : "Real demo"}</h2>
          <video className="player" src={`/demos/${p.demo}.mp4`} poster={`/demos/${p.demo}.jpg`} controls muted autoPlay loop playsInline preload="metadata"
            aria-label={fr ? `Démo enregistrée de ${p.title}` : `Recorded demo of ${p.title}`} />
          <p className="cap">{fr ? "Enregistrée sur le vrai projet, sans montage." : "Recorded on the real project, no editing."}</p>
        </section>
      )}
      {p.metrics.length > 0 && (
        <section className="block">
          <h2 className="bt">{fr ? "Activités" : "Activities"}</h2>
          <div className="cards">{p.metrics.map((m) => <div key={m.l.en} className="card stat"><b>{m.v}</b><span>{L(m.l)}</span></div>)}</div>
        </section>
      )}
      <section className="block">
        <div className="cards wide">
          <div className="card text"><h2>{L(ui.challenge)}</h2><p>{L(p.challenge)}</p></div>
          <div className="card text"><h2>{L(ui.myRole)}</h2><p>{L(p.role)}</p></div>
          <div className="card text"><h2>{L(ui.result)}</h2><p>{L(p.result)}</p></div>
        </div>
      </section>
      <section className="block">
        <h2 className="bt">{L(ui.keyDecisions)}</h2>
        <ol className="list">{p.decisions.map((d, k) => <li key={k} className="card"><span className="num">{k + 1}</span><p>{L(d)}</p></li>)}</ol>
      </section>
      <section className="block">
        <h2 className="bt">{fr ? "Technologies" : "Technologies"}</h2>
        <div className="chips">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
      </section>
      <section className="block">
        <h2 className="bt">{fr ? "Autres projets" : "More projects"}</h2>
        <div className="shelf">{similar.map((x) => <Link key={x.id} to={`/projects/${x.id}`} className="mini"><Art p={x} /><span>{short(x)}</span></Link>)}</div>
      </section>
    </article>
  );
}

// ───────────────────────── bibliothèque ─────────────────────────
const CATS: { id: string; label: T }[] = [
  { id: "all", label: tt("Tout", "All") }, { id: "data", label: tt("Data & BI", "Data & BI") },
  { id: "web", label: tt("Web & apps", "Web & apps") }, { id: "tools", label: tt("Outils, IA & jeux", "Tools, AI & games") },
];
function Library({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  const [cat, setCat] = useState("all");
  const [hot, setHot] = useState<string | null>(null);
  const list = ORDER.filter((p) => cat === "all" || p.cat === cat);
  return (
    <section className="page">
      <h1 className="pt">{lang === "fr" ? "Bibliothèque" : "Library"} <span>{list.length}</span></h1>
      <div className="filters" role="group" aria-label={lang === "fr" ? "Catégorie" : "Category"}>
        {CATS.map((c) => <button key={c.id} className={"pill" + (cat === c.id ? " on" : "")} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{L(c.label)}</button>)}
      </div>
      <div className="lib">
        {list.map((p) => (
          <Link key={p.id} to={`/projects/${p.id}`} className="libitem" onMouseEnter={() => setHot(p.id)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(p.id)} onBlur={() => setHot(null)}>
            <Art p={p} play={hot === p.id} />
            <span className="lt">{short(p)}</span>
            <span className="ls">{p.year} · {madeAt(p.madeAt, lang)}{p.private ? (lang === "fr" ? " · privé" : " · private") : ""}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ───────────────────────── profil ─────────────────────────
function Profile({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const L = (x: T) => x[lang];
  return (
    <section className="page">
      <div className="prof">
        <img src="/avatar.webp" alt={profile.name} width={140} height={140} />
        <div>
          <h1 className="big">Said Mhamdi</h1>
          <p className="desc">{L(profile.role)}</p>
          <p className="meta"><Icon n="pin" s={15} />{L(profile.location)} · <span className="online">●</span> {fr ? "Disponible" : "Available"}</p>
          <div className="actions">
            <a className="cta" href={profile.cv} download>{L(ui.downloadCv)}</a>
            <Link to="/contact" className="pill">{L(ui.contactMe)}</Link>
          </div>
        </div>
        <div className="level"><b>5</b><span>{fr ? "Niveau · années d'études" : "Level · years of study"}</span></div>
      </div>
      <div className="cards">
        <Link to="/certifications" className="card stat link"><b>{certifications.length}</b><span>{fr ? "Trophées" : "Trophies"}</span></Link>
        <Link to="/projects" className="card stat link"><b>{projects.length}</b><span>{fr ? "Projets" : "Projects"}</span></Link>
        <Link to="/journey" className="card stat link"><b>{experience.length}</b><span>{fr ? "Expériences" : "Experiences"}</span></Link>
        {kpis.slice(0, 2).map((k) => <div key={k.label.en} className="card stat"><b>{k.value.toLocaleString("fr-FR")}</b><span>{k.label[lang]}</span></div>)}
      </div>
      <section className="block">
        <h2 className="bt">{fr ? "À propos" : "About"}</h2>
        <div className="card text"><p className="lead">{L(profile.tagline)}</p><p>{L(profile.pitch)}</p></div>
      </section>
      <div className="cards wide">
        <div className="card text"><h2>{L(ui.education)}</h2><p><b>{L(education.title)}</b></p><p>{education.org} · {education.when}</p></div>
        <div className="card text"><h2>{L(ui.languages)}</h2>{languages.map((x) => <p key={x.name.en}><b>{L(x.name)}</b> · {L(x.level)}</p>)}</div>
        <div className="card text"><h2>{L(ui.leadership)}</h2>{leadership.map((x) => <p key={x.org}><b>{x.org}</b> · {L(x.title)} ({x.when})</p>)}</div>
      </div>
    </section>
  );
}

// ───────────────────────── trophées ─────────────────────────
function Trophies({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const L = (x: T) => x[lang];
  useEffect(() => { const t = window.setTimeout(() => unlock("trophies"), 700); return () => clearTimeout(t); }, []);
  const done = [...certifications].sort((a, b) => (b.date || "0").localeCompare(a.date || "0"));
  return (
    <section className="page">
      <h1 className="pt">{fr ? "Trophées" : "Trophies"} <span>{certifications.length}</span></h1>
      <p className="sub">{L(ui.certsSub)}</p>
      <ul className="trophies">
        {done.map((c) => (
          <li key={c.id} className="card trophy">
            {c.badge ? <img src={c.badge} alt="" width={64} height={64} loading="lazy" decoding="async" /> : <span className="tico"><Icon n="trophy" s={30} /></span>}
            <div className="tinfo">
              <h2>{c.name}</h2>
              <p>{c.issuer}{c.hours && ` · ${c.hours}`}</p>
              <p className="earned"><Icon n="check" s={14} />{c.date ? (fr ? "Obtenu le " : "Earned ") + c.date.split("-").reverse().join("/") : L(ui.undated)}</p>
            </div>
            <div className="tact">
              <a className="pill" href={c.pdf} target="_blank" rel="noopener noreferrer">PDF<Icon n="out" s={14} /></a>
              {c.verify && <a className="cta small" href={c.verify} target="_blank" rel="noopener noreferrer">{L(ui.verify)}</a>}
            </div>
          </li>
        ))}
      </ul>
      <VisitorTrophies lang={lang} />
      <section className="block">
        <h2 className="bt">{fr ? "Trophées de projet" : "Project trophies"}</h2>
        <ul className="trophies">
          {kpis.slice(0, 2).map((k) => (
            <li key={k.label.en} className="card trophy">
              <span className="tico"><Icon n="trophy" s={30} /></span>
              <div className="tinfo"><h2>{k.value.toLocaleString("fr-FR")} {k.label[lang]}</h2><p>{k.source[lang]}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}

// ───────────────────────── parcours ─────────────────────────
function Campaign({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const L = (x: T) => x[lang];
  const chapters = [...experience].reverse();
  return (
    <section className="page">
      <h1 className="pt">{fr ? "Parcours" : "Journey"}</h1>
      <p className="sub">{L(ui.journeySub)}</p>
      <ol className="chapters">
        {chapters.map((e, k) => (
          <li key={e.org + e.when} className="card chapter">
            <span className="chn">{fr ? "Chapitre" : "Chapter"} {k + 1}</span>
            <h2>{L(e.title)}</h2>
            <p className="meta"><Icon n="flag" s={14} />{e.org} · {L(e.place)} · {e.when}</p>
            <ul>{e.points.map((pt, i) => <li key={i}>{L(pt)}</li>)}</ul>
            {e.stack.length > 0 && <div className="chips">{e.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>}
          </li>
        ))}
      </ol>
      <a className="cta" href={profile.cv} download>{L(ui.downloadCv)}</a>
    </section>
  );
}

// ───────────────────────── compétences ─────────────────────────
function evidence(skill: string) {
  const s = skill.toLowerCase();
  const hit = (x: string) => x.toLowerCase() === s || x.toLowerCase().startsWith(s + " ") || (s.length > 3 && x.toLowerCase().includes(s));
  return [
    ...projects.filter((p) => p.stack.some(hit)).map((p) => ({ label: short(p), to: `/projects/${p.id}` })),
    ...experience.filter((e) => e.stack.some(hit)).map((e) => ({ label: e.org, to: "/journey" })),
  ].filter((v, i, a) => a.findIndex((w) => w.label === v.label) === i);
}
function Gear({ lang }: { lang: Lang }) {
  const L = (x: T) => x[lang];
  return (
    <section className="page">
      <h1 className="pt">{lang === "fr" ? "Compétences" : "Skills"}</h1>
      <p className="sub">{L(ui.skillsSub)}</p>
      <div className="gear">
        {skills.map((g) => (
          <section key={g.group.en} className="card text">
            <h2>{L(g.group)}</h2>
            <ul className="skills">
              {g.items.map((s) => {
                const ev = evidence(s);
                return <li key={s}><span className="sname">{s}</span><span className="sev">{ev.length ? ev.map((e) => <Link key={e.label} to={e.to} className="chip link">{e.label}</Link>) : <span className="muted">{lang === "fr" ? "formation" : "coursework"}</span>}</span></li>;
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

// ───────────────────────── terminal SQL ─────────────────────────
function SqlLine({ text }: { text: string }) {
  const parts = text.split(/('[^']*'|\b(?:SELECT|FROM|WHERE|AND|ORDER BY|LIMIT|LIKE|DESC|ASC)\b)/g);
  return <>{parts.map((p, i) => /^'/.test(p) ? <span key={i} className="tok-str">{p}</span> : /^(SELECT|FROM|WHERE|AND|ORDER BY|LIMIT|LIKE|DESC|ASC)$/.test(p) ? <span key={i} className="tok-kw">{p}</span> : <span key={i}>{p}</span>)}</>;
}
function Terminal({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const first = "SELECT * FROM engineers WHERE name = 'Said Mhamdi';";
  const [q, setQ] = useState("");
  const [ran, setRan] = useState<{ q: string; r: Result } | null>(null);
  const exec = (text: string) => { if (!text.trim()) return; sfx("open"); setRan({ q: text, r: run(text, lang) }); setQ(""); unlock("sql"); };
  const r = ran?.r;
  return (
    <section className="page">
      <h1 className="pt">Terminal SQL</h1>
      <p className="sub">{fr ? "Un vrai moteur SQL tourne dans votre navigateur, sur mes projets, stages et certifications. Tapez \\dt pour voir les tables." : "A real SQL engine runs in your browser, over my projects, internships and certifications. Type \\dt to see the tables."}</p>
      <div className="card term">
        <form className="sql" onSubmit={(e) => { e.preventDefault(); exec(q); }}>
          <span className="prompt">said=#</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} spellCheck={false} autoComplete="off" autoCapitalize="off" placeholder={ui.tryIt[lang]} aria-label={ui.tryIt[lang]} />
          <button className="cta small" type="submit">{ui.run[lang]}</button>
        </form>
        <div className="chips">{examples.map((x) => <button key={x} type="button" className="chip btn" onClick={() => exec(x)}>{x.replace(/;$/, "")}</button>)}</div>
        <pre className="query"><span className="prompt">said=#</span> <SqlLine text={ran ? ran.q : first} /></pre>
        <div aria-live="polite">
          {!ran && <div className="scroll-x"><table><thead><tr><th>name</th><th>role</th><th>location</th></tr></thead><tbody><tr><td>{profile.name}</td><td>{profile.role[lang]}</td><td>{profile.location[lang]}</td></tr></tbody></table></div>}
          {r?.kind === "rows" && (
            <>
              <div className="scroll-x"><table><thead><tr>{r.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{r.rows.map((row, i) => <tr key={i}>{r.columns.map((c) => <td key={c}>{String(row[c])}</td>)}</tr>)}</tbody></table></div>
              <p className="rows">{r.rows.length === 0 ? ui.noRows[lang] : `${r.rows.length} ${fr ? (r.rows.length > 1 ? "lignes" : "ligne") : (r.rows.length > 1 ? "rows" : "row")}`}</p>
            </>
          )}
          {r?.kind === "error" && <div className="sql-err"><b>{r.message}</b>{r.hint && <span>{r.hint}</span>}</div>}
          {r?.kind === "info" && <p className="rows">{r.message}</p>}
        </div>
      </div>
    </section>
  );
}

// ───────────────────────── contact ─────────────────────────
function Contact({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const [copied, setCopied] = useState(false);
  return (
    <section className="page">
      <h1 className="pt">{ui.contactTitle[lang]}</h1>
      <p className="sub">{ui.contactText[lang]}</p>
      <div className="card invite">
        <img src="/avatar.webp" alt="" width={72} height={72} />
        <div>
          <b>Said Mhamdi</b>
          <a href={`mailto:${profile.email}`} className="mail">{profile.email}</a>
        </div>
        <div className="actions">
          <a className="cta" href={`mailto:${profile.email}`}><Icon n="mail" s={16} />{fr ? "Envoyer un message" : "Send a message"}</a>
          <button className="pill" onClick={() => { navigator.clipboard?.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }}><Icon n={copied ? "check" : "copy"} s={15} />{copied ? ui.copied[lang] : ui.copy[lang]}</button>
        </div>
      </div>
      <div className="cards">
        <a className="card stat link" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><Icon n="linkedin" s={26} /><span>LinkedIn</span></a>
        <a className="card stat link" href={profile.github} target="_blank" rel="noopener noreferrer"><Icon n="github" s={26} /><span>GitHub</span></a>
        <a className="card stat link" href={profile.cv} download><Icon n="down" s={26} /><span>CV (PDF)</span></a>
        <div className="card stat"><Icon n="pin" s={26} /><span>{profile.location[lang]}</span></div>
      </div>
    </section>
  );
}

function NotFound({ lang }: { lang: Lang }) {
  return (
    <section className="page nf">
      <h1 className="big">404</h1>
      <p className="desc">{ui.notFound[lang]}</p>
      <Link to="/" className="cta">{ui.home[lang]}</Link>
    </section>
  );
}

function VisitorTrophies({ lang }: { lang: Lang }) {
  const n = useUnlocked();
  const total = Object.keys(UNLOCKS).length;
  const fr = lang === "fr";
  return (
    <section className="block">
      <h2 className="bt">{fr ? "Vos trophées de visiteur" : "Your visitor trophies"}</h2>
      <div className="card visitor">
        <div className="vbar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={n ?? 0} aria-label={fr ? "Trophées débloqués" : "Trophies unlocked"}><i style={{ width: `${((n ?? 0) / total) * 100}%` }} /></div>
        <p><b>{n ?? 0} / {total}</b> {fr ? "débloqués en explorant ce portfolio. Indices : ouvrez un projet, lancez une requête SQL." : "unlocked while exploring this portfolio. Hints: open a project, run an SQL query."}</p>
      </div>
    </section>
  );
}

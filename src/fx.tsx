// Effets de la console : sons d'interface (synthétisés, aucun fichier), fond vivant, démarrage,
// trophées débloqués et jaquettes générées. Tout se calme avec « réduire les animations ».
import { useEffect, useRef, useState } from "react";
import type { Lang, Project } from "./data";

// ───────────────────────── sons ─────────────────────────
type Sfx = "tick" | "open" | "back" | "boot" | "trophy";
let ctx: AudioContext | null = null;
let soundOn = true;
export const setSound = (v: boolean) => { soundOn = v; };
function tone(f: number, start: number, dur: number, type: OscillatorType, gain: number) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.02);
}
export function sfx(kind: Sfx) {
  if (!soundOn || typeof window === "undefined") return;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    if (kind === "tick") tone(1320, 0, 0.05, "triangle", 0.035);
    if (kind === "open") { tone(660, 0, 0.09, "sine", 0.06); tone(990, 0.07, 0.14, "sine", 0.06); }
    if (kind === "back") { tone(780, 0, 0.08, "sine", 0.05); tone(520, 0.06, 0.12, "sine", 0.05); }
    if (kind === "boot") { [196, 294, 392, 587].forEach((f, i) => tone(f, i * 0.09, 1.8 - i * 0.2, "sine", 0.05)); tone(1175, 0.5, 1.2, "triangle", 0.015); }
    if (kind === "trophy") [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.35, "triangle", 0.045));
  } catch { /* pas d'audio : on continue sans son */ }
}

// ───────────────────────── trophées ─────────────────────────
export type Unlock = { id: string; title: { fr: string; en: string }; sub: { fr: string; en: string } };
export const UNLOCKS: Record<string, Unlock> = {
  start: { id: "start", title: { fr: "Bienvenue à bord", en: "Welcome aboard" }, sub: { fr: "Vous avez démarré le portfolio de Said", en: "You started Said's portfolio" } },
  project: { id: "project", title: { fr: "Curieux", en: "Curious" }, sub: { fr: "Premier projet ouvert", en: "First project opened" } },
  sql: { id: "sql", title: { fr: "Analyste", en: "Analyst" }, sub: { fr: "Première requête SQL exécutée", en: "First SQL query run" } },
  trophies: { id: "trophies", title: { fr: "Chasseur de trophées", en: "Trophy hunter" }, sub: { fr: "Vous avez consulté les certifications", en: "You checked the certifications" } },
};
const listeners = new Set<(u: Unlock) => void>();
export function unlock(id: string) {
  if (typeof window === "undefined" || !UNLOCKS[id]) return;
  try {
    const got: string[] = JSON.parse(localStorage.getItem("said_trophies") || "[]");
    if (got.includes(id)) return;
    localStorage.setItem("said_trophies", JSON.stringify([...got, id]));
  } catch { return; }
  sfx("trophy");
  listeners.forEach((f) => f(UNLOCKS[id]));
}
export function TrophyToast({ lang }: { lang: Lang }) {
  const [u, setU] = useState<Unlock | null>(null);
  useEffect(() => {
    let t = 0;
    const f = (x: Unlock) => { setU(x); clearTimeout(t); t = window.setTimeout(() => setU(null), 4600); };
    listeners.add(f);
    return () => { listeners.delete(f); clearTimeout(t); };
  }, []);
  if (!u) return null;
  return (
    <div className="toast" role="status" key={u.id}>
      <span className="toast-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6" /></svg></span>
      <span><small>{lang === "fr" ? "Trophée débloqué" : "Trophy unlocked"}</small><b>{u.title[lang]}</b><em>{u.sub[lang]}</em></span>
    </div>
  );
}

// ───────────────────────── fond vivant ─────────────────────────
export function Ambient() {
  useEffect(() => {
    const go = () => document.documentElement.classList.add("alive");
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const start = () => window.setTimeout(() => (ric ? ric(go, { timeout: 1500 }) : go()), 1200);
    if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
  }, []);
  const dust = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 37) % 100, d: 14 + ((i * 7) % 16), s: 2 + (i % 3), delay: -((i * 3.7) % 24),
  }));
  return (
    <div className="ambient" aria-hidden="true">
      <i className="orb o1" /><i className="orb o2" /><i className="orb o3" />
      <svg className="waves" viewBox="0 0 2880 400" preserveAspectRatio="none">
        <path className="w1" d="M0 260 C 240 180 480 340 720 260 S 1200 180 1440 260 S 1920 340 2160 260 S 2640 180 2880 260" />
        <path className="w2" d="M0 300 C 300 230 420 360 720 300 S 1140 230 1440 300 S 1860 360 2160 300 S 2580 230 2880 300" />
        <path className="w3" d="M0 220 C 200 280 520 160 720 220 S 1240 280 1440 220 S 1960 160 2160 220 S 2680 280 2880 220" />
      </svg>
      <div className="dust">{dust.map((p, i) => <b key={i} style={{ ["--x" as string]: `${p.x}%`, ["--d" as string]: `${p.d}s`, ["--s" as string]: `${p.s}px`, ["--delay" as string]: `${p.delay}s` }} />)}</div>
    </div>
  );
}

// ───────────────────────── démarrage ─────────────────────────
export function Boot({ lang, onDone }: { lang: Lang; onDone: () => void }) {
  const [step, setStep] = useState<"start" | "user">("start");
  const fr = lang === "fr";
  const booting = () => typeof document !== "undefined" && document.documentElement.classList.contains("boot");
  const toUser = () => { if (step === "start") { sfx("boot"); setStep("user"); } };
  const finish = () => {
    sfx("open");
    try { sessionStorage.setItem("said_boot", "1"); } catch { /* navigation privée */ }
    const h = document.documentElement;
    h.classList.add("boot-out");
    window.setTimeout(() => { h.classList.remove("boot", "boot-out"); onDone(); }, 650);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!booting()) return;
      if (step === "start") { e.preventDefault(); toUser(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); finish(); }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });
  return (
    <div className="boot-screen" role="dialog" aria-label={fr ? "Démarrage" : "Start-up"} onClick={toUser}>
      {step === "start" ? (
        <div className="boot-start">
          <div className="boot-logo" aria-label="SAID">{"SAID".split("").map((c, i) => <span key={i} style={{ ["--i" as string]: i }}>{c}</span>)}</div>
          <p className="boot-sub">{fr ? "Portfolio · Said Mhamdi" : "Portfolio · Said Mhamdi"}</p>
          <button className="boot-press" onClick={(e) => { e.stopPropagation(); toUser(); }}>{fr ? "Appuyez sur une touche" : "Press any key"}</button>
        </div>
      ) : (
        <div className="boot-user">
          <p className="boot-q">{fr ? "Qui joue ?" : "Who's playing?"}</p>
          <button className="user-card" onClick={(e) => { e.stopPropagation(); finish(); }} autoFocus>
            <img src="/avatar.webp" alt="" width={150} height={150} />
            <b>Said Mhamdi</b>
            <span>{fr ? "Ingénieur BI & Data" : "BI & Data Engineer"}</span>
          </button>
          <p className="boot-hint">{fr ? "Entrée pour commencer" : "Enter to start"}</p>
        </div>
      )}
    </div>
  );
}

// ───────────────────────── jaquettes générées ─────────────────────────
export function hue(id: string) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
export function Art({ p, big, play }: { p: Project; big?: boolean; play?: boolean }) {
  if (p.demo && big) return (
    <span className="art big demo" aria-hidden="true">
      <video src={`/demos/${p.demo}.mp4`} poster={`/demos/${p.demo}.jpg`} autoPlay muted loop playsInline preload="auto" />
    </span>
  );
  if (p.demo) return (
    <span className="art demo" aria-hidden="true">
      {play ? <video src={`/demos/${p.demo}.mp4`} poster={`/demos/${p.demo}.jpg`} autoPlay muted loop playsInline /> : <img src={`/demos/${p.demo}.jpg`} alt="" loading="lazy" decoding="async" />}
      <i className="play-badge"><svg viewBox="0 0 24 24" width="12" height="12"><path d="M7 5l12 7-12 7z" fill="currentColor" /></svg>Démo</i>
    </span>
  );
  const h = hue(p.id);
  let s = h + 11; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const id = `${p.id}-${big ? "b" : "s"}`;
  const orbs = Array.from({ length: 3 }, () => ({ x: 30 + r() * 150, y: 20 + r() * 90, rr: 30 + r() * 55 }));
  const bars = Array.from({ length: 9 }, () => 12 + Math.round(r() * 46));
  const initials = p.title.split(" · ")[0].replace(/[^A-Za-zÀ-ÿ0-9 ]/g, "").split(" ").map((w) => w[0]).join("").slice(0, 3);
  return (
    <span className={"art" + (big ? " big" : "")} aria-hidden="true">
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`hsl(${h} 70% 52%)`} />
            <stop offset=".55" stopColor={`hsl(${(h + 30) % 360} 65% 30%)`} />
            <stop offset="1" stopColor={`hsl(${(h + 60) % 360} 70% 12%)`} />
          </linearGradient>
          <radialGradient id={`orb-${id}`}><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <linearGradient id={`fade-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".5" /></linearGradient>
        </defs>
        <rect width="200" height="200" fill={`url(#bg-${id})`} />
        {orbs.map((o, i) => <circle key={i} cx={o.x} cy={o.y} r={o.rr} fill={`url(#orb-${id})`} opacity={0.5 - i * 0.12} />)}
        <g stroke="#fff" strokeOpacity=".16" strokeWidth=".6">
          {[132, 140, 150, 163, 180, 200].map((y) => <line key={y} x1="0" y1={y} x2="200" y2={y} />)}
          {Array.from({ length: 11 }, (_, i) => <line key={i} x1={100} y1={118} x2={-100 + i * 40} y2={200} />)}
        </g>
        <circle cx="140" cy="70" r="46" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.2" />
        <circle cx="140" cy="70" r="30" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="1" />
        <g fill={`url(#fade-${id})`}>{bars.map((b, i) => <rect key={i} x={22 + i * 17} y={128 - b} width="10" height={b} rx="2" />)}</g>
      </svg>
      {!big && <b>{initials}</b>}
    </span>
  );
}

// ───────────────────────── manette ─────────────────────────
export function useGamepad(on: { left: () => void; right: () => void; ok: () => void; back: () => void }) {
  const ref = useRef(on); ref.current = on;
  useEffect(() => {
    if (typeof navigator === "undefined" || !("getGamepads" in navigator)) return;
    let raf = 0; let prev: Record<string, boolean> = {}; let lastAxis = 0;
    const loop = (t: number) => {
      const pad = [...navigator.getGamepads()].find(Boolean);
      if (pad) {
        const b = (i: number) => !!pad.buttons[i]?.pressed;
        const now: Record<string, boolean> = { left: b(14), right: b(15), ok: b(0), back: b(1) };
        for (const k of Object.keys(now)) if (now[k] && !prev[k]) ref.current[k as keyof typeof on]();
        prev = now;
        const ax = pad.axes[0] ?? 0;
        if (Math.abs(ax) > 0.6 && t - lastAxis > 220) { lastAxis = t; (ax > 0 ? ref.current.right : ref.current.left)(); }
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    addEventListener("gamepadconnected", start);
    if ([...navigator.getGamepads()].some(Boolean)) start();
    return () => { removeEventListener("gamepadconnected", start); cancelAnimationFrame(raf); };
  }, []);
}
/** Petite vibration sur téléphone (ignorée ailleurs). */
export const buzz = (ms = 8) => { try { navigator.vibrate?.(ms); } catch { /* pas de vibreur */ } };
/** Trophées du visiteur déjà débloqués (lu après l'affichage, pour rester identique au pré-rendu). */
export function useUnlocked() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => { try { setN(JSON.parse(localStorage.getItem("said_trophies") || "[]").length); } catch { setN(0); } }, []);
  return n;
}

// Mini routeur sans dépendance : vraies adresses (/projects, /projects/dscs…), historique du navigateur,
// pré-rendu de chaque page à la construction (scripts/prerender.mjs).
import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from "react";

type Nav = { path: string; go: (to: string) => void };
const Ctx = createContext<Nav>({ path: "/", go: () => {} });

export const clean = (p: string) => ("/" + p.split(/[?#]/)[0].replace(/^\/+|\/+$/g, "")).replace(/^\/$/, "/") || "/";

export function Router({ url, children }: { url: string; children: React.ReactNode }) {
  const [path, setPath] = useState(clean(url));
  useEffect(() => {
    const pop = () => setPath(clean(location.pathname));
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, []);
  const go = (to: string) => {
    const p = clean(to);
    if (p !== path) history.pushState(null, "", p === "/" ? "/" : p + "/");
    setPath(p);
    scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(() => (document.querySelector("#contenu") as HTMLElement | null)?.focus({ preventScroll: true }));
  };
  return <Ctx.Provider value={{ path, go }}>{children}</Ctx.Provider>;
}

export const useRoute = () => useContext(Ctx);

export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { go } = useRoute();
  const href = clean(to) === "/" ? "/" : clean(to) + "/";
  return (
    <a {...rest} href={href} onClick={(e: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); go(to);
    }} />
  );
}

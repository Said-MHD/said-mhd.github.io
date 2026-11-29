import { renderToString } from "react-dom/server";
import App, { meta, routes } from "./App";

// Rendu HTML de chaque page à la construction (voir scripts/prerender.mjs).
export function render(url: string) {
  return renderToString(<App url={url} />);
}
export { meta, routes };

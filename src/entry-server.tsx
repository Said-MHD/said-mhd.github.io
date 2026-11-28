import { renderToString } from "react-dom/server";
import App from "./App";

// Rendu HTML de la page à la construction (voir scripts/prerender.mjs).
export function render() {
  return renderToString(<App />);
}

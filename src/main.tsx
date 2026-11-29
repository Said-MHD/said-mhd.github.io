import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "./styles.css";

const root = document.getElementById("root")!;
const app = <StrictMode><App url={location.pathname} /></StrictMode>;
// la page est pré-rendue à la construction : React s'y raccroche au lieu de tout redessiner
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);

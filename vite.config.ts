import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages : site utilisateur (said-mhd.github.io) servi à la racine.
export default defineConfig({ plugins: [react()], base: "/" });

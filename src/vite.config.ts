import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// O site tem uma só entrada (index.html). As páginas estão em src/app/routes.tsx
// e trocam sem recarregar (src/app/router.tsx).
export default defineConfig({
  plugins: [react(), tailwindcss()],
});

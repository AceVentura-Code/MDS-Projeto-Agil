import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Cada página HTML do site. Para acrescentar outra página, cria o .html e junta-o aqui.
    input: {
    main: "index.html",
    quiz: "quiz.html",
    devops: "devops.html",
    platform: "platform.html",
  },
});

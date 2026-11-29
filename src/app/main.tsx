import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import {RouterProvider, createRouter} from "@tanstack/react-router";
import { routeTree } from './routeTree.gen'

const router = createRouter({ routeTree, defaultViewTransition: true });

declare module  '@tanstack/react-router'{
    interface Register {
        router: typeof router
    }
}

// Ponto de entrada único: todas as páginas (ver routes.tsx) são mostradas pelo Site, sem recarregar.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router}/>
  </StrictMode>,
);

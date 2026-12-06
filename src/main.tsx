import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./i18n";
import { registerServiceWorker } from "./pwa";
import App from "./App";
import "./globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);

registerServiceWorker();

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import DownloadPage from "./pages/DownloadPage";
import PrivacyPage from "./pages/PrivacyPage";
import "./lib/theme";
import "./index.css";

const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
const page = path === "download" ? <DownloadPage /> : path === "privacidade" ? <PrivacyPage /> : <App />;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="desktop min-h-screen text-white">{page}</div>
  </StrictMode>,
);

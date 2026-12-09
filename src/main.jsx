import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import DownloadPage from "./pages/DownloadPage";
import LandingPage from "./pages/LandingPage";
import PrivacyPage from "./pages/PrivacyPage";
import "./lib/theme";
import "./lib/layout";
import "./index.css";
import "./web.css";

const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
const page =
  path === "download" ? (
    <DownloadPage platform="android" />
  ) : path === "download/pc" ? (
    <DownloadPage platform="pc" />
  ) : path === "privacidade" ? (
    <PrivacyPage />
  ) : path === "landing" ? (
    <LandingPage />
  ) : (
    <App />
  );

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="min-h-screen text-white">{page}</div>
  </StrictMode>,
);

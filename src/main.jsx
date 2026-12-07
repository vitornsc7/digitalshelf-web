import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import DownloadPage from "./pages/DownloadPage";
import "./lib/theme";
import "./index.css";

const isDownload = /^\/download\/?$/.test(window.location.pathname);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="desktop min-h-screen text-white">{isDownload ? <DownloadPage /> : <App />}</div>
  </StrictMode>,
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./lib/theme";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="desktop min-h-screen text-white">
      <App />
    </div>
  </StrictMode>,
);

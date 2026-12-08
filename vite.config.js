import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "fs";
import { resolve } from "path";

const { version } = JSON.parse(readFileSync(resolve(import.meta.dirname, "package.json"), "utf-8"));

export default defineConfig(({ mode }) => ({
  base: "/",
  resolve: {
    alias: {
      "virtual:mock-drive": resolve(
        import.meta.dirname,
        mode === "mock" ? "src/dev/mockDrive.js" : "src/dev/noMock.js",
      ),
    },
  },
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  build: {
    target: "es2022",
  },
}));

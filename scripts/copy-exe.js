import { copyFileSync, existsSync, readFileSync, statSync, writeFileSync } from "fs";
import { resolve } from "path";

const root = resolve(import.meta.dirname, "..");
const desktop = resolve(root, "../digitalshelf");
const RELEASE_URL = "https://github.com/vitornsc7/digitalshelf-web/releases/latest/download/DigitalShelf.exe";
const args = process.argv.slice(2);
const urlIndex = args.indexOf("--url");
const local = args.includes("--local");
const url = local ? null : urlIndex >= 0 ? args[urlIndex + 1] : RELEASE_URL;
const source = resolve(args.find((arg, index) => !arg.startsWith("--") && (urlIndex < 0 || index !== urlIndex + 1)) || resolve(desktop, "release/DigitalShelf.exe"));

if (!existsSync(source)) {
  console.error(`Executável não encontrado em ${source}. Rode "npm run desktop:build" no digitalshelf ou informe o caminho.`);
  process.exit(1);
}

const releaseBuild = resolve(desktop, "release/build.json");
const buildFile = existsSync(releaseBuild) ? releaseBuild : resolve(desktop, "dist/build.json");
const build = existsSync(buildFile) ? JSON.parse(readFileSync(buildFile, "utf8")) : {};

if (!url) copyFileSync(source, resolve(root, "public/DigitalShelf.exe"));
writeFileSync(
  resolve(root, "public/exe.json"),
  `${JSON.stringify({ version: build.version || null, build: build.build || null, builtAt: build.builtAt || null, size: statSync(source).size, ...(url ? { url } : {}) }, null, 2)}\n`,
);

console.log(url ? `Executável ${build.version || "?"} registrado com o link ${url}` : `Executável ${build.version || "?"} copiado para public/DigitalShelf.exe`);

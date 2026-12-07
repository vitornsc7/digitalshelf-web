import { copyFileSync, existsSync, readFileSync, statSync, writeFileSync } from "fs";
import { resolve } from "path";
import JSZip from "jszip";

const root = resolve(import.meta.dirname, "..");
const source = resolve(
  process.argv[2] || resolve(root, "../digitalshelf/android/app/build/outputs/apk/release/app-release.apk"),
);

if (!existsSync(source)) {
  console.error(`APK não encontrado em ${source}. Rode "npm run android:build" no digitalshelf ou informe o caminho.`);
  process.exit(1);
}

const zip = await JSZip.loadAsync(readFileSync(source));
const entry = zip.file("assets/public/build.json");
const build = entry ? JSON.parse(await entry.async("string")) : {};

copyFileSync(source, resolve(root, "public/DigitalShelf.apk"));
writeFileSync(
  resolve(root, "public/apk.json"),
  `${JSON.stringify({ version: build.version || null, build: build.build || null, builtAt: build.builtAt || null, size: statSync(source).size }, null, 2)}\n`,
);

console.log(`APK ${build.version || "?"} copiado para public/DigitalShelf.apk`);

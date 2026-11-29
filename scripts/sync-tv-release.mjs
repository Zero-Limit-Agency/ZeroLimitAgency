import { execFileSync } from "node:child_process";
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const [sourceDir, mode] = process.argv.slice(2);
if (!sourceDir || (mode && mode !== "--check")) {
  throw new Error("Usage : node scripts/sync-tv-release.mjs <dépôt ZeroLimitAI> [--check]");
}
const source = resolve(sourceDir);
const revision = execFileSync("git", ["-C", source, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const assets = "sites/tv/public";
const files = await readdir(resolve(source, assets, "tv-site"), { recursive: true, withFileTypes: true });
const mappings = [
  [`${assets}/index.html`, "tv-runtime/index.html"],
  ...files.filter((file) => file.isFile()).map((file) => {
    const relative = resolve(file.parentPath || file.path, file.name).slice(resolve(source, assets).length + 1);
    return [`${assets}/${relative}`, `public/${relative}`];
  }),
];

if (mode === "--check") {
  for (const [from, to] of mappings) {
    const [original, bundled] = await Promise.all([readFile(resolve(source, from)), readFile(to)]);
    if (!original.equals(bundled)) throw new Error(`Le fichier TV ${to} diffère de la source.`);
  }
  const metadata = JSON.parse(await readFile("tv-runtime/source.json", "utf8"));
  if (metadata.revision !== revision) throw new Error("La révision TV enregistrée diffère de la source.");
} else {
  const changes = execFileSync("git", ["-C", source, "status", "--porcelain", "--", assets], { encoding: "utf8" });
  if (changes.trim()) throw new Error("Enregistre les fichiers publics TV dans Git avant de les synchroniser.");
  await mkdir("tv-runtime", { recursive: true });
  await cp(resolve(source, assets, "index.html"), "tv-runtime/index.html");
  await cp(resolve(source, assets, "tv-site"), "public/tv-site", { recursive: true });
  await writeFile("tv-runtime/source.json", JSON.stringify({ repo: "nfr33z3r/ZeroLimitAI", revision }, null, 2) + "\n");
}
console.log(`Fichiers TV vérifiés pour ${revision}.`);

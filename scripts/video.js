// Abre la app sobre el último ensayo REST cerrado, sin tocar las campañas habituales.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
if (existsSync(".env")) process.loadEnvFile(".env");
const candidates = existsSync(".local")
  ? readdirSync(".local")
      .filter((name) => /^ensayo-[a-zA-Z0-9]{6}$/.test(name))
      .map((name) => resolve(".local", name))
      .filter(
        (dir) =>
          existsSync(dir + "/informe.html") &&
          existsSync(dir + "/.local/projects.json"),
      )
      .sort(
        (a, b) =>
          statSync(b + "/informe.html").mtimeMs -
          statSync(a + "/informe.html").mtimeMs,
      )
  : [];
const folder = candidates.find((dir) => {
  const [p] = JSON.parse(readFileSync(dir + "/.local/projects.json", "utf8"));
  return (
    p?.asset === "USDC" && p.paid === p.goal && p.steps.every((h) => h.released)
  );
});
if (!folder)
  throw Error(
    "No hay ensayo REST local cerrado. Usa la presentación guardada en /jurado-rest o ejecuta npm run testnet:rest.",
  );
process.chdir(folder);
process.env.PORT = "4182";
await import("../server.js");

// Dos expedientes ficticios. No se usa la carpeta .local de otras demos.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseEnv } from "node:util";
const base = resolve(".");
const local = existsSync(".env") ? parseEnv(readFileSync(".env", "utf8")) : {};
for (const key of ["GEMINI_API_KEY", "GEMINI_MODEL"])
  if (local[key]) process.env[key] = local[key];
delete process.env.TRUSTLESS_WORK_API_KEY;
delete process.env.RENOVA_AI_DEMO;
process.env.PORT = "4211";
process.chdir(mkdtempSync(join(tmpdir(), "renova-escuela-")));
mkdirSync(".local", { recursive: true });
writeFileSync(".local/revision.txt", "DEMO-11");
const { learningCases } = await import("./learning-cases.js");
await learningCases(base);
console.log("Escuela de prueba · http://127.0.0.1:4211/#route/inicio");
await import("../server.js");

import assert from "node:assert/strict";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { configured } from "../lib/gemini.js";
import { evaluate } from "../lib/coach.js";
import { analyze } from "../lib/evidence.js";

// Ejecutar solo a petición del operador. Consume cuota y usa datos ficticios.
assert.ok(configured(), "Configura GEMINI_API_KEY en .env");
import { plan, work } from "./ai-sample.js";
const invoice = readFileSync(
  new URL("../demo/factura-sonido.pdf", import.meta.url),
);
const coach = await evaluate(plan, work, true);
console.log(
  coach.engine,
  coach.modules.map((m) => m.score),
  coach.question,
);
const h = { ...plan.steps[1], kind: "invoice", start: "2026-12-18T17:00:00Z" };
const result = await analyze(invoice, h, true);
console.log(
  result.engine,
  result.level,
  result.score,
  result.good,
  result.alerts,
);
assert.equal(coach.engine, "Gemini");
assert.equal(coach.modules.length, 3);
assert.equal(result.engine, "Gemini");
assert.ok(result.good.includes("Total coincide con el presupuesto"));
assert.ok(result.good.includes("Contenido compatible"));

const mismatch = await analyze(invoice, { ...h, amount: 350000 }, true);
console.log(mismatch.engine, mismatch.level, mismatch.alerts);
assert.equal(mismatch.engine, "Gemini");
assert.equal(mismatch.level, "red");
assert.ok(mismatch.alerts.includes("Monto distinto al presupuesto"));
mkdirSync(".local", { recursive: true });
writeFileSync(
  ".local/ia-resultados.json",
  JSON.stringify({ coach, result, mismatch }),
);

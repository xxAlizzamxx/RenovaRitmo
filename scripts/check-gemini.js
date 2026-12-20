import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { configured } from "../lib/gemini.js";
import { evaluate } from "../lib/coach.js";
import { analyze } from "../lib/evidence.js";

// Ejecutar solo a petición del operador. Consume cuota y usa datos ficticios.
assert.ok(configured(), "Configura GEMINI_API_KEY en .env");
const plan = {
  title: "Música circular",
  story: "Jornadas musicales de reciclaje en Barranquilla.",
  goal: 750000,
  steps: [
    {
      title: "Dos tambores",
      amount: 500000,
      deliverable: "Dos tambores para las jornadas",
    },
    {
      title: "Equipo de sonido",
      amount: 250000,
      deliverable: "Factura del parlante portátil",
    },
  ],
};
const work = [
  {
    audience: "Familias del barrio",
    message:
      "Participa en Música circular. Nuestra meta es de $750.000 para dos tambores y un parlante.",
  },
  { step: 1, proof: "Factura de compra y video del parlante funcionando." },
  {
    balance: 250000,
    record:
      "Archivar la factura y registrar cada pago con fecha, concepto e importe.",
  },
];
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

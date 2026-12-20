import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { evaluate } from "../lib/coach.js";
import { analyze } from "../lib/evidence.js";
const plan = {
  title: "Huerta",
  story: "Aprender a sembrar en el barrio",
  goal: 500000,
  steps: [
    { title: "Semillas", amount: 300000, deliverable: "Acta de entrega" },
    { title: "Taller", amount: 200000, deliverable: "Lista de asistencia" },
  ],
};
const work = [
  {
    audience: "vecinos",
    message:
      "Ayuda a la huerta de los vecinos. Nuestra meta es de $600.000 para sembrar.",
  },
  { step: 0, proof: "Factura de 10 bolsas de semillas" },
  { balance: 200000, record: "Guardar la factura con fecha y valor" },
];
const moduleResult = { score: 84, feedback: "Indica el número de familias." };
const response = {
  marketing: moduleResult,
  formulacion: moduleResult,
  contabilidad: moduleResult,
  question: "¿Quién recibe las semillas?",
  alerts: [],
};
let calls;
function mock(t, result) {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push(JSON.parse(options.body));
    return Response.json({
      candidates: [
        {
          finishReason: "STOP",
          content: { parts: [{ text: JSON.stringify(result) }] },
        },
      ],
    });
  });
}
beforeEach(() => {
  calls = [];
  process.env.GEMINI_API_KEY = "simulada";
});
test("Sin consentimiento no hay tráfico y se detecta una meta incoherente", async (t) => {
  mock(t, response);
  const r = await evaluate(plan, work, false);
  assert.equal(calls.length, 0);
  assert.match(r.alerts[0], /cifra/);
  assert.equal(r.ready, false);
  assert.equal(r.engine, "Reglas locales");
});
test("La rúbrica conserva las alertas numéricas aunque Gemini no las marque", async (t) => {
  mock(t, response);
  const r = await evaluate(plan, work, true);
  assert.equal(r.engine, "Gemini");
  assert.equal(r.modules.length, 3);
  assert.ok(r.modules[0].score < 70);
  assert.equal(r.ready, false);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].contents[0].parts.length, 1);
});
test("Una respuesta inválida se identifica como revisión local", async (t) => {
  mock(t, { ...response, marketing: { score: 101 } });
  const r = await evaluate(plan, work, true);
  assert.equal(r.engine, "Reglas locales");
  assert.ok(r.fallback);
});
test("La comprobación visual contrasta el código sin indicarlo al modelo", async (t) => {
  mock(t, {
    concept: "yes",
    paper: "yes",
    code: "RENOVA-XYZ",
    quality: "clear",
    date: null,
    amount: null,
  });
  const r = await analyze(
    Buffer.from("89504e470d0a1a0a", "hex"),
    { ...plan.steps[0], kind: "photo", code: "RENOVA-XYZ" },
    true,
  );
  assert.equal(r.level, "green");
  assert.equal(r.engine, "Gemini");
  assert.ok(!JSON.stringify(calls).includes("RENOVA-XYZ"));
});
test("Sin clave el modelo no recibe datos", async (t) => {
  mock(t, response);
  delete process.env.GEMINI_API_KEY;
  const r = await evaluate(plan, work, true);
  assert.equal(calls.length, 0);
  assert.equal(r.engine, "Reglas locales");
});
test("Gemini recibe el entregable elegido y deja los saldos al cálculo local", async (t) => {
  mock(t, response);
  await evaluate(
    plan,
    [work[0], { step: 1, proof: "Acta del taller" }, work[2]],
    true,
  );
  const prompt = calls[0].contents[0].parts[0].text;
  const data = JSON.parse(prompt.slice(prompt.indexOf("{")));
  assert.equal(data.formulacion.entrega, plan.steps[1].deliverable);
  assert.deepEqual(data.contabilidad, { registro: work[2].record });
  assert.ok(!("step" in data.formulacion));
});

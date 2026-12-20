import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const cwd = process.cwd(),
  temp = mkdtempSync(join(tmpdir(), "renova-learning-"));
process.chdir(temp);
const { school, register } = await import("../lib/school.js");
const { learningKit } = await import("../lib/learning.js");
const { sample } = await import("../lib/project.js");
after(() => {
  process.chdir(cwd);
  rmSync(temp, { recursive: true, force: true });
});
const create = () =>
  register({
    name: "EcoRitmo",
    town: "Soledad",
    line: "Economía circular",
    mission: "Misión de ejemplo sin datos reales.",
    experience: "Una jornada comunitaria.",
  });
const start = {
  action: "diagnose",
  context: [2, 1, 0],
  answers: [1, 2, 0, 0, 1, 2],
};
const finish = { action: "finishSchool", answers: [0, 1, 2, 0, 1, 2] };
const practices = [
  {
    id: 0,
    audience: "Vecinos",
    message: "Trae tus botellas el sábado al parque del barrio.",
  },
  { id: 1, step: 0, proof: "Una factura de compra y el acta de entrega." },
  { id: 2, balance: 500000, record: "Anoto monto y fecha de la factura." },
];
test("La línea de base precede las prácticas y el cierre usa seis preguntas distintas", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => {
    throw Error("Sin red");
  });
  const p = create();
  await assert.rejects(school(p, { ...start, answers: [0] }));
  await school(p, start);
  assert.deepEqual(p.learning.before.counts, [2, 1, 0]);
  assert.deepEqual(p.learning.route.order, [2, 1, 0]);
  await assert.rejects(school(p, start));
  await school(p, { action: "plan", ...sample });
  assert.match(p.learning.route.tips[2], /500/);
  await assert.rejects(school(p, finish));
  for (const i of [2, 1, 0])
    await school(p, { action: "lesson", ...practices[i] });
  await school(p, { ...finish, total: 2 });
  assert.equal(p.learning.after.total, 6);
  assert.equal(p.learning.before.total, 3);
  await assert.rejects(school(p, finish));
  assert.equal(fetch.mock.callCount(), 0);
  assert.ok(
    learningKit.before.every(
      (q, i) => q.question !== learningKit.after[i].question,
    ),
  );
  const saved = JSON.parse(readFileSync(".local/projects.json")).find(
    (x) => x.key === p.key,
  );
  assert.deepEqual(saved.learning, p.learning);
  await school(p, {
    ...sample,
    action: "plan",
    goal: 1000000,
    title: "Versión nueva",
  });
  assert.equal(p.learning, undefined);
  assert.equal(p.schoolHistory[0].after.total, 6);
});
test("No inventa un diagnóstico retrospectivo para expedientes anteriores", async () => {
  const p = create();
  await school(p, { action: "plan", ...sample });
  await school(p, { action: "lesson", ...practices[0] });
  await assert.rejects(school(p, start));
  await assert.rejects(school(p, finish));
});
test("Gemini solo recibe contexto mínimo con permiso y no cambia la puntuación", async (t) => {
  process.env.GEMINI_API_KEY = "simulada";
  const remote = {
    prioridad: [2, 1, 0],
    marketing: "Convoca a los vecinos del barrio.",
    formulacion: "Describe cómo contarás los tambores.",
    contabilidad: "Relaciona el pago con la factura.",
  };
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push(options.body);
    return Response.json({
      candidates: [
        {
          finishReason: "STOP",
          content: { parts: [{ text: JSON.stringify(remote) }] },
        },
      ],
    });
  });
  const p = create();
  await school(p, { action: "plan", ...sample });
  await school(p, start);
  assert.equal(calls.length, 0);
  await school(p, { action: "personalize", consent: true });
  assert.equal(p.learning.route.engine, "Gemini");
  assert.ok(calls[0].includes(sample.title));
  assert.ok(
    !calls[0].includes(p.org.mission) && !calls[0].includes(p.org.name),
  );
  remote.prioridad = [1, 1, 0];
  await school(p, { action: "personalize", consent: true });
  assert.equal(p.learning.route.fallback, true);
  assert.equal(p.learning.before.total, 3);
});

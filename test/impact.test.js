import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { impactTotals, validatedImpact } from "../public/donor.js";
import { portfolio } from "../public/panel.js";
const cwd = process.cwd(),
  dir = mkdtempSync(join(tmpdir(), "impact-renova-"));
process.chdir(dir);
const { budget, sample, projects } = await import("../lib/project.js");
const { impactAction, impactFile } = await import("../lib/impact.js");
after(() => {
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
});
const pin = "review-test";
writeFileSync(".local/revision.txt", pin);
const targets = { people: 40, waste: 100 };
const base = {
  id: "campaign",
  title: "Ritmo",
  steps: [],
  log: [],
  raised: 0,
  paid: 0,
};
const send = {
  action: "sendResults",
  previous: "",
  values: { people: 32, waste: 85.5 },
  summary: "Recolectamos botellas de plástico en el barrio.",
  method: "Peso de las bolsas y conteo de asistentes.",
  file: Buffer.from("%PDF-1.4 prueba %%EOF").toString("base64"),
};
const review = { action: "reviewResults", pin, decision: "Validado" };
test("Distingue cantidades enteras y medidas decimales y conserva planes antiguos", () => {
  assert.deepEqual(budget({ ...sample, targets }).targets, targets);
  assert.equal(budget(sample).targets, undefined);
  for (const invalid of [
    {},
    { people: -1 },
    { events: 1.1 },
    { waste: 1.001 },
    { name: 2 },
    { trees: 0 },
  ])
    assert.throws(() => budget({ ...sample, targets: invalid }));
  const x = { ...base };
  impactAction(x, { action: "setGoals", targets });
  assert.throws(() => impactAction(x, { action: "setGoals", targets }));
  for (const values of [
    { people: 4 },
    { people: 1, waste: -2 },
    { people: 1, waste: 4, land: 4 },
  ])
    assert.throws(() => impactAction(x, { ...send, values }));
  assert.throws(() => impactAction(x, { ...send, file: "" }));
  assert.throws(() => impactAction(x, { ...send, step: 0 }));
});
test("Solo se publica el último acumulado validado, incluso tras una devolución", () => {
  const x = { ...base, targets };
  projects.push(x);
  impactAction(x, send);
  const id = x.results[0].id;
  assert.equal(portfolio([x]).tasks[0].area, "results");
  assert.equal(validatedImpact(x), undefined);
  assert.throws(() => impactAction(x, send));
  assert.throws(() => impactAction(x, { ...review, id, pin: "otro" }));
  assert.throws(() => impactFile(x, { id, pin: "otro" }));
  assert.equal(impactFile(x, { id, pin }).ext, "pdf");
  impactAction(x, { ...review, id });
  assert.equal(portfolio([x]).tasks.length, 0);
  assert.throws(() => impactAction(x, { ...review, id }));
  impactAction(x, {
    ...send,
    previous: id,
    values: { people: 36, waste: 120 },
  });
  assert.deepEqual(impactTotals([x]), { campaigns: 1, totals: send.values });
  const second = x.results.at(-1).id;
  assert.throws(() => impactAction(x, { ...review, id }));
  assert.throws(() =>
    impactAction(x, { ...review, id: second, decision: "Devuelto" }),
  );
  impactAction(x, {
    ...review,
    id: second,
    decision: "Devuelto",
    reason: "Corregir la unidad de peso",
  });
  assert.equal(validatedImpact(x).id, id);
  const values = { people: 38, waste: 105.25 };
  impactAction(x, { ...send, previous: second, values });
  impactAction(x, { ...review, id: x.results.at(-1).id });
  const saved = JSON.parse(readFileSync(".local/projects.json"));
  assert.deepEqual(impactTotals(saved), { campaigns: 1, totals: values });
  assert.equal(saved[0].paid, 0);
});
test("Comprueba de nuevo el archivo del hito antes de validar", () => {
  const file = Buffer.from("Acta de entrega");
  const hash = createHash("sha256").update(file).digest("hex");
  const path = ".local/proofs/" + hash;
  writeFileSync(path, file);
  const x = { ...base, targets, steps: [{ approved: "tx", digest: hash }] };
  impactAction(x, { ...send, step: 0 });
  writeFileSync(path, "Modificado");
  assert.throws(
    () => impactAction(x, { ...review, id: x.results[0].id }),
    /cambió/,
  );
  assert.equal(validatedImpact(x), undefined);
});

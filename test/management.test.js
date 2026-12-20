import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  institution,
  groupOf,
  ready,
  ledger,
  today,
  proposalFields,
} from "../public/management.js";
const cwd = process.cwd(),
  dir = mkdtempSync(join(tmpdir(), "renova-org-"));
process.chdir(dir);
const { manage } = await import("../lib/management.js");
const { projects, sample } = await import("../lib/project.js");
const { register } = await import("../lib/school.js");
after(() => {
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
});
const org = {
  name: "EcoRitmo",
  town: "Soledad",
  line: "Economía circular",
  mission: "Organizamos jornadas de reciclaje local.",
  experience: "Tres jornadas en el barrio.",
};
test("El portafolio compartido no modifica la identidad aprobada ni transfiere sellos", () => {
  const root = register(org),
    other = register(org);
  root.sealed = true;
  const next = manage(root, {
    action: "addProject",
    draftTitle: "Barrio limpio",
  });
  assert.ok(!next.sealed && !next.docs && !next.id);
  const edit = {
    ...org,
    action: "saveInstitution",
    name: "EcoRitmo comunitario",
  };
  assert.throws(() => manage(next, { ...edit, link: "javascript:alert(1)" }));
  manage(next, edit);
  assert.equal(institution(projects, next).name, edit.name);
  assert.equal(institution(projects, other).name, org.name);
  assert.equal(root.org.name, org.name);
  assert.equal(groupOf(projects, root).length, 2);
  const saved = JSON.parse(readFileSync(".local/projects.json"));
  assert.equal(institution(saved, next).name, edit.name);
});
test("La convocatoria admite borradores y valida fechas y desglose por hito", () => {
  const x = register(org);
  x.plan = sample;
  const schedule = sample.steps.map((h) => ({
    title: h.title,
    amount: h.amount,
    activity: h.deliverable,
    from: "2026-12-01",
    until: "2026-12-31",
    items: [{ concept: h.title, units: 2, price: h.amount / 2 }],
  }));
  const d = { action: "saveProposal", schedule };
  manage(x, d);
  assert.ok(!ready(x));
  Object.keys(proposalFields).forEach((k) => (d[k] = "Objetivo de prueba"));
  manage(x, d);
  assert.ok(ready(x));
  schedule[0].items[0].price++;
  assert.throws(() => manage(x, d), /supera/);
  schedule[0].from = "2027-01-01";
  assert.throws(() => manage(x, d), /finalizar/);
  assert.ok(ready(x));
  assert.equal(x.plan.goal, 1000000);
});
test("Distingue custodia, desembolsos netos, registro y anulación de gastos", () => {
  const x = register(org);
  Object.assign(x, {
    id: "test",
    plan: sample,
    provider: "trustless-work-v1",
    steps: structuredClone(sample.steps),
    paid: 250000,
    raised: 1000000,
  });
  x.steps[1].released = "tx";
  const d = {
    action: "addExpense",
    step: 1,
    concept: "Parlante",
    amount: 240000,
    date: today(),
    reference: "R-1",
  };
  assert.throws(() => manage(x, { ...d, step: 0 }));
  assert.throws(() => manage(x, { ...d, date: "2026-02-30" }));
  manage(x, d);
  assert.throws(() => manage(x, { ...d, reference: "r-1" }));
  const l = ledger(x);
  assert.deepEqual(
    [l.expected, l.held, l.received, l.fee, l.spent, l.available],
    [997000, 750000, 249250, 750, 240000, 9250],
  );
  const undo = {
    action: "voidExpense",
    id: x.expenses[0].id,
    reason: "Registro equivocado",
  };
  manage(x, undo);
  assert.throws(() => manage(x, undo));
  assert.equal(ledger(x).spent, 0);
  assert.equal(x.expenses.length, 1);
  assert.equal(x.paid, 250000);
});

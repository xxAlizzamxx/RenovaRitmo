import test from "node:test";
import assert from "node:assert/strict";
import { portfolio } from "../public/panel.js";
const project = {
  id: "test",
  raised: 500,
  paid: 100,
  goal: 800,
  sealed: true,
  log: [{ donation: true, hash: "abc", amount: 500 }],
  requests: [
    { status: "Enviado", hash: "abc", amount: 500 },
    { status: "Pendiente", date: 1, amount: 300 },
  ],
  steps: [
    { digest: "a", released: "tx" },
    { digest: "b", approved: "ok" },
    { digest: "c" },
    { note: "Corregir" },
  ],
};
test("No suma solicitudes ni duplica depósitos vinculados", () => {
  const { sections, raised, paid, held, review } = portfolio(
    [project, { requested: true }],
    10,
  );
  assert.deepEqual([raised, paid, held, review], [500, 100, 400, 300]);
  assert.equal(sections.gifts.length, 2);
  assert.equal(sections.orgs.length, 2);
  assert.equal(sections.campaigns.length, 1);
});
test("Separa tareas de sello, evidencia y firma al vencer un aporte", () => {
  const { tasks, sections, review } = portfolio(
    [project, { requested: true }],
    86400001,
  );
  assert.deepEqual(
    tasks.map((t) => [t.area, t.ref]),
    [
      ["orgs", ""],
      ["proofs", "2"],
      ["payments", "1"],
    ],
  );
  assert.equal(review, 0);
  assert.equal(sections.payments.length, 2);
  assert.ok(sections.gifts.some((r) => r.status === "Vencido"));
  assert.equal(portfolio([]).held, 0);
});

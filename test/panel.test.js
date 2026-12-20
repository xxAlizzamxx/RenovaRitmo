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

test("Ordena depósitos ISO y solicitudes numéricas por fecha sin perder prioridad", () => {
  const { sections } = portfolio(
    [
      {
        ...project,
        log: [
          { donation: true, date: "2026-01-01T00:00:00Z", hash: "old" },
          { donation: true, date: "2026-01-03T00:00:00Z", hash: "new" },
        ],
        requests: [
          { id: "review", status: "Pendiente", date: 1 },
          {
            id: "other",
            status: "Rechazado",
            date: Date.parse("2026-01-02T00:00:00Z"),
          },
        ],
      },
    ],
    10,
  );
  assert.deepEqual(
    sections.gifts.map((r) => r.ref),
    ["req-review", "tx-new", "req-other", "tx-old"],
  );
});

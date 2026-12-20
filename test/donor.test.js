import test from "node:test";
import assert from "node:assert/strict";
import { searchCatalog, contributions, percent } from "../public/donor.js";
const project = {
  id: "abc",
  title: "Ciénaga",
  org: { line: "Conservación" },
  raised: 90,
  goal: 100,
  log: [{ donation: true, hash: "tx", amount: 90 }],
};
test("El catálogo excluye borradores, filtra por causa, texto y recaudo", () => {
  const list = [
    project,
    { ...project, id: null },
    { ...project, id: "xyz", raised: 100 },
  ];
  assert.deepEqual(
    searchCatalog(list, {
      query: "cienaga",
      line: "Conservación",
      status: "open",
    }),
    [project],
  );
  assert.equal(searchCatalog(list, { status: "complete" }).length, 1);
  assert.equal(searchCatalog(list, { line: "Economía circular" }).length, 0);
  assert.equal(percent(99999, 100000), 99);
  assert.equal(percent(0, 0), 0);
});
test("Mi impacto exige un depósito confirmado por perfil, monto y transacción", () => {
  const r = { hash: "tx", profile: "Luna", amount: 90, status: "Enviado" };
  const rows = contributions(
    [
      {
        ...project,
        requests: [
          r,
          r,
          { ...r, profile: "Sol" },
          { ...r, amount: 100 },
          { ...r, status: "Pendiente" },
          { ...r, hash: "ausente" },
        ],
      },
    ],
    "Luna",
  );
  assert.equal(rows.length, 4);
  assert.equal(rows.filter((x) => x.index >= 0).length, 1);
  assert.equal(contributions([project], "Luna").length, 0);
});

test("Los tres desembolsos suman el bruto, la comisión y el neto del ensayo", async () => {
  const { payout } = await import("../public/donor.js");
  const amounts = [500000, 250000, 250000].map(payout);
  const total = payout(1000000);
  assert.equal(total.net, 997000);
  assert.equal(total.fee, 3000);
  assert.equal(total.grossForNet, 1003010);
  for (const key of ["grossStroops", "feeStroops", "netStroops"])
    assert.equal(
      amounts.reduce((n, x) => n + x[key], 0),
      total[key],
    );
});
test("Calcula el bruto mínimo sin redondear comisiones a pesos enteros", async () => {
  const { payout } = await import("../public/donor.js");
  for (const target of [1, 9, 997, 250000, 1000000, 9970000]) {
    const { grossForNet } = payout(target);
    assert.ok(payout(grossForNet).net >= target);
    assert.ok(payout(grossForNet - 1).net < target);
  }
  for (const value of [-1, 0.4, Infinity, 10000001])
    assert.throws(() => payout(value));
});

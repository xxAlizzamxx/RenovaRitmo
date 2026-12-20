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

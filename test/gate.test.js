import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const cwd = process.cwd();
const sandbox = mkdtempSync(join(tmpdir(), "renova-gate-"));
process.chdir(sandbox);
const { assess, gate } = await import("../lib/gate.js");
after(() => {
  process.chdir(cwd);
  rmSync(sandbox, { recursive: true, force: true });
});
const d = {
  profile: "Luna · Persona",
  code: "DEMO-101",
  amount: 50000,
  declared: "on",
  origin: "Ahorros",
};
test("Requiere identidad, declaración y origen coherentes", () => {
  for (const change of [
    { code: "X" },
    { declared: false },
    { origin: "Ventas" },
  ])
    assert.throws(() => assess([], { ...d, ...change }));
  assert.equal(assess([], d).status, "Autorizado");
});
test("Vincula beneficiario y empresa, y detecta repetición", () => {
  const org = {
    ...d,
    profile: "Sol · Empresa",
    code: "DEMO-202",
    origin: "Ventas",
  };
  assert.throws(() => assess([], org));
  const a = assess([], { ...org, owner: "Luna" });
  assert.equal(a.status, "Pendiente");
  assert.equal(assess([a], d).status, "Pendiente");
  assert.equal(assess([assess([], d), assess([], d)], d).status, "Pendiente");
});
test("Bloquea el depósito pendiente, rechazado o sin autorización", async () => {
  const p = { goal: 500000, raised: 0, id: "demo" };
  await assert.rejects(gate(p, { action: "donate" }));
  await gate(p, { ...d, action: "screen", amount: 250000 });
  const request = p.requests[0].id;
  const donate = { action: "donate", request, code: d.code };
  await assert.rejects(gate(p, donate));
  const review = {
    action: "decide",
    request,
    decision: "Rechazado",
    reason: "Soporte insuficiente",
  };
  await assert.rejects(gate(p, review));
  review.pin = readFileSync(".local/revision.txt", "utf8").trim();
  await gate(p, review);
  await assert.rejects(gate(p, review));
  await assert.rejects(gate(p, donate));
  assert.equal(p.raised, 0);
});

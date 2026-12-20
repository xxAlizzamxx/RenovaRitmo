import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { portfolio } from "../public/panel.js";
const cwd = process.cwd(),
  dir = mkdtempSync(join(tmpdir(), "renova-cert-"));
process.chdir(dir);
const { gate } = await import("../lib/gate.js");
const { projects } = await import("../lib/project.js");
const pin = readFileSync(".local/revision.txt", "utf8").trim();
after(() => {
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
});
const hash = "c".repeat(64);
const r = {
  id: "aporte",
  profile: "Luna · Persona",
  status: "Enviado",
  amount: 250000,
  hash,
};
const p = {
  id: "contract",
  asset: "USDC",
  title: "Campaña",
  requests: [r],
  log: [
    { donation: true, hash, amount: r.amount, date: new Date().toISOString() },
  ],
  steps: [],
  paid: 0,
  raised: r.amount,
};
projects.push(p);
const ask = { action: "askCertificate", request: r.id, code: "DEMO-101" };
const review = {
  action: "reviewCertificate",
  request: r.id,
  pin,
  decision: "Emitir",
};
test("Requiere titular de prueba, importe conciliado y confirmación", async () => {
  for (const change of [
    { status: "Pendiente" },
    { amount: 1 },
    { hash: "otro" },
  ])
    await assert.rejects(
      gate({ ...p, requests: [{ ...r, ...change }] }, ask),
      /confirmado/,
    );
  await assert.rejects(gate(p, { ...ask, code: "DEMO-202" }), /documento/);
  await assert.rejects(gate(p, review), /vigente/);
});
test("La revisión conserva devoluciones y emite un único certificado por depósito", async () => {
  await gate(p, ask);
  const pending = { ...review, requested: r.certificate.requested };
  assert.equal(portfolio([p]).tasks[0].area, "certificates");
  await assert.rejects(gate(p, ask));
  await assert.rejects(gate(p, { ...pending, pin: "error" }), /Clave/);
  await assert.rejects(
    gate(p, { ...pending, decision: "Devolver", reason: "" }),
  );
  await gate(p, {
    ...pending,
    decision: "Devolver",
    reason: "Falta contrastar el soporte",
  });
  await gate(p, ask);
  await assert.rejects(gate(p, { ...pending, requested: 0 }), /vigente/);
  await gate(p, {
    ...review,
    requested: r.certificate.requested,
    amount: 12,
    hash: "otro",
  });
  const c = r.certificate;
  assert.equal(c.amount, 250000);
  assert.equal(c.hash, hash);
  assert.equal(c.history.length, 1);
  assert.match(c.number, /^RR-/);
  assert.equal(portfolio([p]).tasks.length, 0);
  assert.equal(
    JSON.parse(readFileSync(".local/projects.json"))[0].requests[0].certificate
      .number,
    c.number,
  );
  await assert.rejects(gate(p, ask));
  await assert.rejects(gate(p, review));
  assert.equal(p.log.length, 1);
});

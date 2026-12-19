import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const cwd = process.cwd();
const dir = mkdtempSync(join(tmpdir(), "renova-tw-"));
process.chdir(dir);
const { act, draft, sample, verify } = await import("../lib/project.js");
const { provider } = await import("../lib/trustless.js");
after(() => {
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
});

const base = {
  deploy: async () => ({
    id: "escrow",
    provider,
    hash: "created",
    engagement: "id",
    receiver: "org",
    approver: "foundation",
    releaseSigner: "treasury",
  }),
  fund: async () => ({ hash: "funded" }),
  evidence: async (p, i) => ({ hash: "submitted" + i }),
  approve: async (p, i) => ({ hash: "approved" + i }),
  release: async (p, i) => ({ hash: "released" + i }),
};
async function run(p, action, index = 0, extra = {}, api = base) {
  return act(
    p,
    { action, index, digest: p.steps[index]?.digest, ...extra },
    api,
  );
}
async function campaign(amount = 900000) {
  const p = draft("Demo de prueba");
  for (const [id, answer] of [1, 0, 2].entries())
    await run(p, "lesson", 0, { id, answer });
  await run(p, "seal");
  await run(p, "publish", 0, sample);
  await run(p, "donate", 0, { amount });
  return p;
}
const submit = (p, index = 0, body = "Comprobante " + p.key + index) =>
  run(p, "submit", index, {
    summary: "Documento sin datos personales.",
    file: Buffer.from(body).toString("base64"),
  });

test("Trustless Work permite pagar el segundo hito antes del primero con firmas separadas", async () => {
  const p = await campaign();
  await submit(p, 1);
  await assert.rejects(run(p, "release", 1), /Aprueba/);
  await run(p, "approve", 1);
  assert.equal(p.paid, 0);
  assert.equal(p.steps[1].approved, "approved1");
  await assert.rejects(
    run(p, "review", 1, { approve: false, note: "Cambiar el soporte" }),
    /revocar/,
  );
  await assert.rejects(run(p, "approve", 1), /aprobado/);
  await run(p, "release", 1);
  assert.equal(p.steps[0].released, undefined);
  assert.equal(p.paid, 250000);
  assert.equal(p.steps[1].feeStroops, 750000);
  assert.equal(p.steps[1].released, "released1");
  await assert.rejects(run(p, "release", 1), /disponible/);
});
test("Una solicitud local de corrección permite sustituir la evidencia y bloquea la huella anterior", async () => {
  const p = await campaign();
  await submit(p);
  const digest = p.steps[0].digest;
  await run(p, "review", 0, { approve: false, note: "Falta adjuntar el acta" });
  assert.equal(p.steps[0].returnedDigest, digest);
  assert.equal(p.log[0].hash, null);
  await submit(p, 0, "Nueva factura");
  await assert.rejects(run(p, "approve", 0, { digest }), /vigente/);
  await run(p, "approve");
  assert.equal(p.paid, 0);
});
test("El saldo reservado para pagos aprobados no se puede comprometer dos veces", async () => {
  const p = await campaign(650000);
  await submit(p, 0);
  await submit(p, 1);
  await run(p, "approve", 0);
  await assert.rejects(run(p, "approve", 1), /reservado/);
  await run(p, "donate", 0, { amount: 100000 });
  await run(p, "approve", 1);
  assert.ok(p.steps[1].approved);
});
test("La tesorería rechaza un soporte modificado en disco", async () => {
  const p = await campaign();
  await submit(p);
  await run(p, "approve");
  writeFileSync(".local/proofs/" + p.steps[0].digest, "Alterado");
  await assert.rejects(run(p, "release"), /soporte cambió/);
  assert.equal(p.paid, 0);
});
test("Ante un pago fallido la aprobación se conserva para reintentar", async () => {
  const p = await campaign();
  await submit(p);
  await run(p, "approve");
  await assert.rejects(
    run(
      p,
      "release",
      0,
      {},
      {
        ...base,
        release: async () => {
          throw Error("red");
        },
      },
    ),
    /red/,
  );
  assert.equal(p.steps[0].approved, "approved0");
  assert.equal(p.paid, 0);
  await run(p, "release");
  assert.equal(p.paid, 500000);
});
test("Se detectan diferencias en roles, importes, disputas y huellas del contrato", async () => {
  const p = await campaign();
  const state = {
    provider,
    engagement: "id",
    roles: {
      approver: "foundation",
      platform: "foundation",
      service_provider: "org",
      release_signer: "treasury",
    },
    goal: p.goal,
    raised: p.raised,
    paid: 0,
    steps: p.steps.map((s) => ({
      receiver: "org",
      amount: s.amount,
      digest: null,
      released: false,
      approved: false,
    })),
  };
  assert.ok(verify(p, state));
  for (const change of [
    { approved: true },
    { released: true },
    { amount: 1 },
    { receiver: "otro" },
    { digest: "otro" },
    { disputed: true },
    { resolved: true },
  ]) {
    const altered = structuredClone(state);
    Object.assign(altered.steps[1], change);
    assert.ok(!verify(p, altered));
  }
  state.roles.release_signer = "otro";
  assert.ok(!verify(p, state));
});

test("Una devolución no permite reutilizar el mismo soporte en otra campaña", async () => {
  const a = await campaign(),
    b = await campaign();
  const file = "Soporte de prueba compartido";
  await submit(a, 0, file);
  await run(a, "review", 0, { approve: false, note: "Corrige la factura" });
  await assert.rejects(submit(b, 1, file), /duplicada/);
  assert.equal(b.steps[1].digest, undefined);
});

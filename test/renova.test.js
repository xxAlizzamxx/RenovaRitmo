import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { tmpdir } from "node:os";

const cwd = process.cwd();
const sandbox = mkdtempSync(join(tmpdir(), "renova-test-"));
process.chdir(sandbox);
const { draft, budget, sample, act, verify } =
  await import("../lib/project.js");
after(() => {
  process.chdir(cwd);
  rmSync(sandbox, { recursive: true, force: true });
});

const fake = {
  deploy: async (amounts) => {
    assert.deepEqual(amounts, [500000, 250000, 250000]);
    return { id: "test", hash: "deployment" };
  },
  donate: async () => ({ hash: "gift" }),
  submit: async () => ({ hash: "proof" }),
  review: async () => ({ hash: "decision" }),
};
const step = (p, action, data = {}) => act(p, { action, ...data }, fake);
const qualify = async (p) => {
  for (const [id, answer] of [1, 0, 2].entries())
    await step(p, "lesson", { id, answer });
  await step(p, "seal");
};
const start = async () => {
  const p = draft("Grupo de ejemplo");
  await qualify(p);
  await step(p, "publish", sample);
  return p;
};
let fixture = 0;
test.beforeEach(() => {
  fixture++;
});
const evidence = {
  index: 0,
  get file() {
    return Buffer.from("Factura de prueba " + fixture).toString("base64");
  },
  summary: "Dos tambores de prueba.",
};

test("Los módulos no se pueden duplicar y el sello exige aprobar los tres", async () => {
  const p = draft("Colectivo de prueba");
  await assert.rejects(step(p, "publish", sample), /Sello/);
  await assert.rejects(step(p, "lesson", { id: 0, answer: 0 }), /Revisa/);
  await step(p, "lesson", { id: 0, answer: 1 });
  await assert.rejects(step(p, "lesson", { id: 0, answer: 1 }), /disponible/);
  await assert.rejects(step(p, "seal"), /tres módulos/);
  assert.equal(p.sealed, false);
});
test("La suma de hitos y los montos enteros son obligatorios", () => {
  assert.throws(() => budget({ ...sample, goal: 1000001 }), /exactamente/);
  for (const amount of [0, 2.9, -1, Infinity, NaN, "500000"]) {
    const altered = structuredClone(sample);
    altered.steps[0].amount = amount;
    assert.throws(() => budget(altered), /monto/);
  }
});
test("El presupuesto queda fijo al publicar y se respeta el tope", async () => {
  const p = await start();
  await assert.rejects(step(p, "publish", sample), /publicar/);
  for (const amount of [0, -1, 0.01, 1000001])
    await assert.rejects(step(p, "donate", { amount }), /aporte/);
  await step(p, "donate", { amount: p.goal });
  await assert.rejects(step(p, "donate", { amount: 1 }), /aporte/);
  assert.equal(p.raised, p.goal);
});
test("Una falla al enviar no genera certificado ni cambia el saldo", async () => {
  const p = await start();
  const n = p.log.length;
  await assert.rejects(
    act(
      p,
      { action: "donate", amount: 1 },
      {
        donate: async () => {
          throw Error("sin red");
        },
      },
    ),
    /sin red/,
  );
  assert.equal(p.raised, 0);
  assert.equal(p.log.length, n);
});
test("Se exige cobertura, evidencia, huella vigente y orden de ejecución", async () => {
  const p = await start();
  await assert.rejects(step(p, "submit", evidence), /Faltan/);
  await step(p, "donate", { amount: 650000 });
  await assert.rejects(
    step(p, "review", { index: 0, approve: true }),
    /evidencia/,
  );
  await assert.rejects(step(p, "submit", { ...evidence, index: 1 }), /hito/);
  await step(p, "submit", evidence);
  await assert.rejects(
    step(p, "review", { index: 0, digest: "incorrecta", approve: true }),
    /evidencia/,
  );
  assert.equal(p.paid, 0);
});
test("Una corrección retiene fondos y la aprobación no se puede repetir", async () => {
  const p = await start();
  await step(p, "donate", { amount: 650000 });
  await step(p, "submit", evidence);
  const first = p.steps[0].digest;
  await step(p, "review", {
    index: 0,
    approve: false,
    digest: first,
    note: "Falta factura",
  });
  assert.equal(p.paid, 0);
  assert.equal(p.steps[0].digest, undefined);
  await step(p, "submit", {
    ...evidence,
    file: Buffer.from("acta corregida").toString("base64"),
  });
  const digest = p.steps[0].digest;
  const decision = { index: 0, approve: true, digest };
  await assert.rejects(step(p, "review", { ...decision, digest: first }));
  await step(p, "review", decision);
  await assert.rejects(step(p, "review", decision));
  assert.equal(p.raised - p.paid, 150000);
  const state = {
    goal: 1000000,
    raised: 650000,
    paid: 500000,
    proofs: [digest],
  };
  assert.ok(verify(p, state));
  assert.ok(!verify(p, { ...state, proofs: [first] }));
  assert.equal(
    createHash("sha256")
      .update(readFileSync(".local/proofs/" + digest))
      .digest("hex"),
    digest,
  );
});
test("Un mismo archivo no justifica dos pagos y la campaña puede cerrar", async () => {
  const p = await start();
  await step(p, "donate", { amount: p.goal });
  for (let index = 0; index < 3; index++) {
    if (index > 0)
      await assert.rejects(
        step(p, "submit", { ...evidence, index }),
        /otro hito/,
      );
    const file = index
      ? Buffer.from("informe " + index).toString("base64")
      : evidence.file;
    await step(p, "submit", { ...evidence, index, file });
    await step(p, "review", {
      index,
      approve: true,
      digest: p.steps[index].digest,
    });
  }
  assert.equal(p.paid, p.goal);
  await assert.rejects(step(p, "submit", { ...evidence, index: 3 }));
});

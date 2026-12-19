import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const cwd = process.cwd(),
  dir = mkdtempSync(join(tmpdir(), "renova-school-"));
process.chdir(dir);
const { school, register, download } = await import("../lib/school.js");
const { sample } = await import("../lib/project.js");
const pin = "solo-prueba";
writeFileSync(".local/revision.txt", pin);
after(() => {
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
});
const org = {
  name: "Tamboras",
  town: "Soledad",
  line: "Economía circular",
  mission: "Cuidamos el río con jornadas musicales.",
  experience: "Tres jornadas comunitarias.",
};
const doc = (slot) => ({
  action: "document",
  slot,
  file: Buffer.from("%PDF-1.4 demo " + slot + " %%EOF").toString("base64"),
});
test("Comprueba documentos y protege la descarga de la fundación", async () => {
  const p = register(org);
  await assert.rejects(school(p, { ...doc("rut"), file: "no" }));
  await assert.rejects(school(p, doc("../ruta")));
  await school(p, doc("rut"));
  await assert.rejects(school(p, { ...doc("rut"), slot: "aval" }));
  assert.throws(() => download(p, { slot: "rut", pin: "errado" }));
  assert.equal(
    download(p, { slot: "rut", pin }).toString("base64"),
    doc("rut").file,
  );
});
test("La práctica depende del presupuesto y cambiar el plan reinicia los ejercicios", async () => {
  const p = register(org);
  await school(p, { action: "plan", ...sample });
  const d = {
    action: "lesson",
    id: 2,
    record: "Guardar los comprobantes de entrega.",
  };
  await assert.rejects(school(p, { ...d, balance: 1 }));
  await school(p, { ...d, balance: 500000 });
  assert.deepEqual(p.lessons, [2]);
  await school(p, { action: "plan", ...sample, title: "Otro proyecto" });
  assert.deepEqual(p.lessons, []);
});
test("Solo la fundación decide sobre un expediente completo y bloqueado", async () => {
  const p = register(org);
  const submit = () => school(p, { action: "requestSeal" });
  await assert.rejects(submit());
  await school(p, { action: "plan", ...sample });
  for (const slot of ["rut", "camara", "aval"]) await school(p, doc(slot));
  await school(p, {
    action: "lesson",
    id: 0,
    audience: "Vecinos",
    message: "Ayúdanos a recoger residuos al ritmo de la música.",
  });
  await school(p, {
    action: "lesson",
    id: 1,
    step: 1,
    proof: "Acta de entrega y evidencia del equipo.",
  });
  await school(p, {
    action: "lesson",
    id: 2,
    balance: 500000,
    record: "Archivo de facturas y recibos.",
  });
  await submit();
  await assert.rejects(school(p, { action: "seal" }));
  await assert.rejects(school(p, { action: "plan", ...sample }));
  await school(p, {
    action: "returnSeal",
    pin,
    feedback: "Aclarar la fecha de entrega.",
  });
  assert.ok(p.feedback);
  await submit();
  await school(p, { action: "seal", pin });
  assert.ok(p.sealed);
  await assert.rejects(school(p, { action: "identity", ...org }));
});

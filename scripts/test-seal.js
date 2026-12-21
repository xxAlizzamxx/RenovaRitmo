// Ejecutar manualmente. Usa un espacio ficticio aislado, solo en Testnet.
import { mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
mkdirSync(".local", { recursive: true });
process.chdir(mkdtempSync(".local/sello-"));
const { register, school } = await import("../lib/school.js");
const { sample } = await import("../lib/project.js");
const { validSeal } = await import("../lib/seal.js");
const pin = randomUUID();
writeFileSync(".local/revision.txt", pin, { mode: 0o600 });
const p = register({
  name: "EcoRitmo · Ensayo de sello",
  town: "Soledad", line: "Economía circular",
  mission: "Reciclar al ritmo de la música.",
  experience: "Tres jornadas comunitarias.",
});
const run = (action, data = {}) => school(p, { action, ...data });
await run("plan", sample);
for (const slot of ["rut", "camara", "aval"])
  await run("document", { slot, file: Buffer.from("%PDF-1.4 demo " + slot + " %%EOF").toString("base64") });
await run("lesson", { id: 0, audience: "Vecinos", message: "Reciclemos en el barrio al ritmo de los tambores." });
await run("lesson", { id: 1, step: 1, proof: "Acta de entrega y evidencia del equipo." });
await run("lesson", { id: 2, balance: 500000, record: "Archivo de facturas y recibos." });
for (const revoke of [true, false]) {
  await run("requestSeal");
  await run("seal", { pin, stellar: "on" });
  console.log("Emisión", p.credential.tx);
  assert.ok(await validSeal(p));
  assert.equal(await validSeal({ ...p, plan: { ...p.plan, goal: 1 } }), false);
  if (revoke) {
    await run("revokeSeal", { pin });
    console.log("Revocación", p.credential.revoked);
    assert.equal(await validSeal({ ...p, credential: { ...p.credential, revoked: null } }), false);
    await assert.rejects(run("publish"), /sello/);
  }
}
writeFileSync("public-seal.json", JSON.stringify(p.credential, null, 2) + "\n");
console.log("Verificado", process.cwd());

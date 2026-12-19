import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { status, manifest } from "../lib/trustless.js";

// Public chain reads only. No private key from the demo is required.
const id = "CDGJOKSRQIKUGCJOMC7N7KUAZEVV3VLSH46T4EZ4TE2OZEIN5SZUKDDK";
const state = await status(id);
assert.equal(state.engagement, "d04afe79-a54b-40fd-a30e-cfc76f7682da");
assert.notEqual(state.roles.approver, state.roles.release_signer);
assert.deepEqual(
  state.steps.map((s) => s.amount),
  [500000, 250000, 250000],
);
const files = ["acta-entrega.txt", "sonido.txt"];
for (const [i, file] of files.entries()) {
  const step = state.steps[i];
  const proof = createHash("sha256")
    .update(readFileSync("demo/" + file))
    .digest("hex");
  assert.equal(step.digest, proof);
  assert.ok(step.approved && step.released && !step.resolved && !step.disputed);
  console.log("Hito", i + 1, "aprobado y pagado. Evidencia verificada", proof);
}
assert.ok(
  state.raised >= 900000 && state.paid >= 750000 && state.paid <= state.raised,
);
console.log(manifest.protocol, id);
console.table({
  aportes: state.raised / 10000,
  pagosBrutos: state.paid / 10000,
  comisiones: state.feeStroops / 1e7,
  netoColectivo: (state.paid * 1000 - state.feeStroops) / 1e7,
  enCustodia: (state.raised - state.paid) / 10000,
});
console.log("Importes en XLM de prueba.");

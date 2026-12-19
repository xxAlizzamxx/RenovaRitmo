import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { status } from "../lib/stellar.js";

// Read the demonstration contract independently of the local projects.
const id = "CBGJOVSH24IUTEWHLBQGC5MQIEEIG5EB3N657S4QC5M25K7IDGRBWNL2";
const data = await status(id);
const bytes = readFileSync("demo/acta-entrega.txt");
const digest = createHash("sha256").update(bytes).digest("hex");
assert.equal(data.proofs[0], digest, "La huella del primer hito no coincide.");
assert.equal(data.goal, 1000000);
assert.ok(data.paid >= 500000 && data.paid <= data.raised);
console.log("Primer hito verificado con Stellar Testnet.", id);
console.table({
  recaudado: data.raised / 10000,
  liberado: data.paid / 10000,
  custodia: (data.raised - data.paid) / 10000,
});
console.log("Valores en XLM de prueba. Huella verificada", digest);

// Lectura pública del ensayo. No firma ni envía transacciones.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  Address,
  Networks,
  TransactionBuilder,
  scValToNative,
} from "@stellar/stellar-sdk";
import { server } from "../lib/stellar.js";
import { manifest, status } from "../lib/trustless.js";
import { factory } from "../lib/relay.js";
const rest = process.argv.includes("--rest");
const receipt = JSON.parse(
  readFileSync(rest ? "demo/ensayo-rest.json" : "demo/ensayo-completo.json"),
);
const state = await status(receipt.id);
assert.equal(state.asset, rest ? "USDC" : "XLM");
const { approver, release_signer, service_provider } = state.roles;
assert.equal(new Set([approver, release_signer, service_provider]).size, 3);
assert.deepEqual(
  [state.goal, state.raised, state.paid],
  [1000000, 1000000, 1000000],
);
assert.deepEqual(
  state.steps.map((s) => s.amount),
  [500000, 250000, 250000],
);

let ledger = 0;
async function invocation(hash, method, source, contract = receipt.id) {
  const r = await server.getTransaction(hash);
  assert.equal(
    r.status,
    "SUCCESS",
    "Sin confirmación RPC para " +
      hash +
      ". Testnet conserva un historial limitado.",
  );
  assert.ok(r.ledger > ledger);
  ledger = r.ledger;
  const tx = TransactionBuilder.fromXDR(
    r.envelopeXdr.toXDR("base64"),
    Networks.TESTNET,
  );
  assert.equal(Buffer.from(tx.hash()).toString("hex"), hash);
  assert.equal(tx.operations.length, 1);
  const op = tx.operations[0],
    call = op.func.invokeContract;
  assert.equal(
    Address.fromScAddress(call.contractAddress).toString(),
    contract,
  );
  assert.equal(call.functionName.toString(), method);
  if (source) assert.equal(op.source || tx.source, source);
  console.log(ledger, method, hash);
  return call.args.map((v) => scValToNative(v));
}
await invocation(
  receipt.deploy,
  "tw_new_multi_release_escrow",
  approver,
  rest ? factory : manifest.factory,
);
const funding = await invocation(receipt.fund, "fund_escrow");
assert.equal(funding[2], 1000000000n);
for (const i of [1, 0, 2]) {
  const row = receipt.steps[i],
    h = state.steps[i];
  assert.ok(h.approved && h.released && !h.disputed && !h.resolved);
  assert.equal(h.receiver, service_provider);
  assert.equal(h.digest, createHash("sha256").update(row.proof).digest("hex"));
  const [updates] = await invocation(
    row.submitted,
    "change_milestone_status",
    service_provider,
  );
  assert.equal(updates.length, 1);
  assert.equal(updates[0].index, i);
  assert.equal(updates[0].evidence, h.digest);
  const approval = await invocation(
    row.approved,
    "approve_milestone",
    approver,
  );
  assert.equal(approval[0], i);
  const release = await invocation(
    row.released,
    "release_milestone_funds",
    release_signer,
  );
  assert.equal(release[2], i);
}
console.log(
  "Confirmados tres pagos en orden 2, 1, 3. Custodia final de 0 unidades.",
);

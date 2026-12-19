// Rebuild after a Testnet reset from the pinned Trustless Work source (see README).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { Address, Operation, contract } from "@stellar/stellar-sdk";
import { roles, send, setup } from "../lib/stellar.js";

const wasm = readFileSync(process.argv[2]);
const spec = contract.Spec.fromWasm(wasm);
for (const method of [
  "tw_new_multi_release_escrow",
  "initialize_escrow",
  "fund_escrow",
  "approve_milestone",
  "release_milestone_funds",
  "change_milestone_status",
  "get_escrow",
]) {
  spec.getFunc(method);
}
const hash = createHash("sha256").update(wasm).digest("hex");
await setup();
const upload = await send(roles.foundation, [
  Operation.uploadContractWasm({ wasm }),
]);
if (Buffer.from(upload.value).toString("hex") !== hash)
  throw Error("El WASM cargado no coincide");
const deployment = await send(roles.foundation, [
  Operation.createCustomContract({
    address: new Address(roles.foundation.publicKey()),
    wasmHash: upload.value,
    constructorArgs: [],
  }),
]);
const manifest = {
  network: "testnet",
  protocol: "Trustless Work Multi-Release V1",
  source:
    "https://github.com/Trustless-Work/trustlesswork-smart-contract-stellar/tree/2e30adc7fd29045c0c73631c13dedabb106685e5",
  wasmHash: hash,
  factory: deployment.value,
  upload: upload.hash,
  deploy: deployment.hash,
};
writeFileSync(
  "contract/trustless-testnet.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(manifest);

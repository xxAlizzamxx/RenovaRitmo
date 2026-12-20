import test from "node:test";
import assert from "node:assert/strict";
import {
  Keypair,
  Contract,
  Networks,
  TransactionBuilder,
  Account,
  nativeToScVal as sc,
} from "@stellar/stellar-sdk";
import { factory, token, submitRest, validate } from "../lib/relay.js";
const owner = Keypair.random();
function example() {
  return new TransactionBuilder(new Account(owner.publicKey(), "10"), {
    fee: "10000",
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      new Contract(token).call("approve_milestone", sc(2, { type: "u32" })),
    )
    .setTimeout(90)
    .build();
}
test("Rechaza un XDR con otra cuenta, contrato, función o hito antes de firmar", () => {
  const tx = example();
  const check = (
    source = owner.publicKey(),
    contract = token,
    method = "approve_milestone",
    args = [2],
  ) => validate(tx, source, contract, method, args);
  check();
  assert.throws(() => check(Keypair.random().publicKey()));
  assert.throws(() => check(undefined, factory));
  assert.throws(() => check(undefined, undefined, "release_milestone_funds"));
  assert.throws(() => check(undefined, undefined, undefined, [0]));
  tx.sign(owner);
  assert.throws(() => check());
});
test("El envío REST usa el hash local y no sigue redirecciones", async (t) => {
  const tx = example();
  tx.sign(owner);
  const prev = process.env.TRUSTLESS_WORK_API_KEY;
  process.env.TRUSTLESS_WORK_API_KEY = "prueba";
  t.after(() => {
    if (prev === undefined) delete process.env.TRUSTLESS_WORK_API_KEY;
    else process.env.TRUSTLESS_WORK_API_KEY = prev;
  });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(
      url,
      "https://dev.api.trustlesswork.com/helper/send-transaction",
    );
    assert.equal(options.redirect, "error");
    assert.equal(options.headers["x-api-key"], "prueba");
    assert.deepEqual(JSON.parse(options.body), { signedXdr: tx.toXDR() });
    return Response.json({ status: "SUCCESS", hash: "externo" });
  });
  const res = await submitRest(tx);
  assert.equal(res.hash, Buffer.from(tx.hash()).toString("hex"));
});

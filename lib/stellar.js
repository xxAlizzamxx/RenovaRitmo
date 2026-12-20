import { submitRest } from "./relay.js";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import {
  Account,
  Address,
  Asset,
  Contract,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
  nativeToScVal as sc,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";

const networkPassphrase = Networks.TESTNET;
export const server = new rpc.Server("https://soroban-testnet.stellar.org", {
  timeout: 25000,
});
const native = Asset.native().contractId(networkPassphrase);
const wasmPath = "contract/renova_ritmo.wasm";
const address = (key) => new Address(key.publicKey()).toScVal();
const money = (cop) => sc(BigInt(cop) * 1000n, { type: "i128" });
const index = (i) => sc(i, { type: "u32" });
const digest = (hex) => sc(Buffer.from(hex, "hex"));
mkdirSync(".local", { recursive: true });
const path = ".local/testnet.json";
if (!existsSync(path)) {
  const secrets = Array.from({ length: 3 }, () => Keypair.random().secret());
  writeFileSync(path, JSON.stringify(secrets), { mode: 0o600, flag: "wx" });
}
const [foundation, collective, donor] = JSON.parse(readFileSync(path)).map(
  (s) => Keypair.fromSecret(s),
);
export const roles = { foundation, collective, donor };

export async function funded(key) {
  try {
    await server.getAccount(key.publicKey());
    return true;
  } catch (e) {
    if (!/not found|not exist|404/i.test(e.message)) throw e;
    return false;
  }
}
export async function setup() {
  if (!(await funded(foundation))) {
    const res = await fetch(
      "https://friendbot.stellar.org/?addr=" + foundation.publicKey(),
      { signal: AbortSignal.timeout(60000) },
    );
    if (!res.ok) throw new Error("Friendbot " + res.status);
    await wait(4000);
  }
  const ops = [];
  for (const key of [collective, donor]) {
    if (!(await funded(key)))
      ops.push(
        Operation.createAccount({
          destination: key.publicKey(),
          startingBalance: "2500",
        }),
      );
  }
  if (ops.length) await send(foundation, ops, false);
}

async function txFor(key, ops) {
  const a = await server.getAccount(key.publicKey());
  const tx = new TransactionBuilder(a, { fee: "10000", networkPassphrase });
  for (const op of ops) tx.addOperation(op);
  return tx.setTimeout(100).build();
}
export async function send(key, ops, prepare = true) {
  let tx = await txFor(key, ops);
  if (prepare) tx = await server.prepareTransaction(tx);
  return broadcast(key, tx, false);
}
export async function broadcast(key, tx, trustless = true) {
  tx.sign(key);
  let sent;
  if (trustless) {
    const hash = Buffer.from(tx.hash()).toString("hex");
    try {
      sent = await submitRest(tx);
      console.log("Trustless Work REST", hash);
    } catch (e) {
      // El envío pudo llegar pese al error HTTP. Consultar la red sin retransmitir.
      console.error(
        "No hubo confirmación REST",
        e.message.startsWith("Trustless Work HTTP")
          ? e.message
          : "error de conexión",
        hash,
      );
      sent = { status: "PENDING", hash };
    }
  } else sent = await server.sendTransaction(tx);
  if (sent.status !== "PENDING")
    throw Error("Envío rechazado " + sent.status + " " + sent.hash);
  for (let i = 0; i < 30; i++) {
    await wait(1700);
    const result = await server.getTransaction(sent.hash);
    if (result.status === "SUCCESS")
      return {
        hash: sent.hash,
        value: result.returnValue && scValToNative(result.returnValue),
      };
    if (result.status === "FAILED")
      throw Error("Falló la transacción " + sent.hash);
  }
  throw Error("Confirmación pendiente. Verifica en Stellar " + sent.hash);
}

export async function deploy(budget) {
  await setup();
  const wasm = readFileSync(wasmPath);
  const uploaded = await send(foundation, [
    Operation.uploadContractWasm({ wasm }),
  ]);
  const result = await send(foundation, [
    Operation.createCustomContract({
      address: new Address(foundation.publicKey()),
      wasmHash: uploaded.value,
      constructorArgs: [
        address(foundation),
        address(collective),
        new Address(native).toScVal(),
        xdr.ScVal.scvVec(budget.map(money)),
      ],
    }),
  ]);
  return { id: result.value, hash: result.hash };
}
export async function status(id) {
  // Simulations do not need a funded local account or a live sequence number.
  const tx = new TransactionBuilder(new Account(foundation.publicKey(), "0"), {
    fee: "10000",
    networkPassphrase,
  })
    .addOperation(new Contract(id).call("status"))
    .setTimeout(100)
    .build();
  const sim = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim))
    throw Error(sim.error ?? "No fue posible leer el contrato");
  const state = scValToNative(sim.result.retval);
  return {
    raised: Number(state.raised / 1000n),
    paid: Number(state.paid / 1000n),
    goal: Number(state.goal / 1000n),
    pending: state.pending && Buffer.from(state.pending).toString("hex"),
    proofs: state.proofs.map((b) => Buffer.from(b).toString("hex")),
  };
}
export async function donate(id, cop, source = "donor") {
  const key = roles[source];
  return send(key, [new Contract(id).call("donate", address(key), money(cop))]);
}
export async function submit(id, i, hex) {
  return send(collective, [
    new Contract(id).call("submit", index(i), digest(hex)),
  ]);
}
export async function review(id, i, hex, approve) {
  return send(foundation, [
    new Contract(id).call("review", index(i), digest(hex), sc(approve)),
  ]);
}

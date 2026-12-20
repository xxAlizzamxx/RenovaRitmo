import {
  Asset,
  Networks,
  Address,
  TransactionBuilder,
  scValToNative,
} from "@stellar/stellar-sdk";
import { isDeepStrictEqual } from "node:util";
export const factory =
  "CAZZOSFFNQQSDOLPPGN5BDITMNSLZITXW4S7V5ISM5EAB2THBD7F2AHR";
export const restHash =
  "5618791548edfc44074e4b79e5d1b29f5712ff98eead12d22fb4d7f04d4edbf2";
export const usdc = new Asset(
  "USDC",
  "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
);
export const token = usdc.contractId(Networks.TESTNET);
export const restEnabled = () =>
  Boolean(process.env.TRUSTLESS_WORK_API_KEY?.trim()) &&
  process.env.TRUSTLESS_WORK_REST !== "off";
const base = "https://dev.api.trustlesswork.com";
async function request(path, body) {
  if (!restEnabled())
    throw Error("Configura Trustless Work REST para esta campaña.");
  const res = await fetch(base + path, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(45000),
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.TRUSTLESS_WORK_API_KEY.trim(),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Error("Trustless Work HTTP " + res.status + " en " + path);
  return data;
}
export function validate(tx, source, target, method, expected) {
  const op = tx.operations?.[0],
    call = op?.func?.invokeContract;
  if (
    !call ||
    tx.operations.length !== 1 ||
    tx.source !== source ||
    (op.source && op.source !== source) ||
    tx.signatures.length ||
    BigInt(tx.fee) > 20000000n ||
    Address.fromScAddress(call.contractAddress).toString() !== target ||
    call.functionName.toString() !== method
  )
    throw Error("Transacción REST inesperada");
  const args = call.args.map((a) => scValToNative(a));
  if (target === factory) {
    if (args[2]?.length !== 32) throw Error("Salt inválido");
    expected[2] = args[2];
  }
  if (!isDeepStrictEqual(args, expected)) {
    if (method === "release_milestone_funds")
      console.error("Cuenta de comisión Testnet propuesta", args[1]);
    throw Error("Argumentos REST inesperados en " + method);
  }
}
export async function buildRest(key, target, method, body, expected) {
  const path =
    target === factory
      ? "/deployer/multi-release"
      : "/escrow/multi-release/" + method.replaceAll("_", "-");
  const data = await request(path, body);
  const tx = TransactionBuilder.fromXDR(
    data.unsignedTransaction,
    Networks.TESTNET,
  );
  validate(tx, key.publicKey(), target, method, expected);
  return tx;
}
export async function submitRest(tx) {
  const hash = Buffer.from(tx.hash()).toString("hex");
  const data = await request("/helper/send-transaction", {
    signedXdr: tx.toXDR(),
  });
  if (!["SUCCESS", "PENDING"].includes(data.status))
    throw Error("Estado REST sin confirmar");
  return { hash, status: "PENDING" };
}

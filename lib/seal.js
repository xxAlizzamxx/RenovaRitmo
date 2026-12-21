import { createHash, randomUUID } from "node:crypto";
import { Horizon, Networks, Operation, TransactionBuilder } from "@stellar/stellar-sdk";
import { roles, setup } from "./stellar.js";

const horizon = new Horizon.Server("https://horizon-testnet.stellar.org", { timeout: 20000 });
const issuer = roles.foundation.publicKey();
const sha = (value) => createHash("sha256").update(value).digest("hex");

// El identificador aleatorio evita publicar índices de documentos o personas.
export function credential(p, id = randomUUID()) {
  return {
    id, issuer,
    digest: sha(JSON.stringify(["renova-v1", id, issuer, roles.collective.publicKey(),
      p.key, p.orgKey || p.key, p.plan, [0, 1, 2], "documentos-revisados"])),
  };
}
const name = (c) => "renova:v1:" + c.id;
const value = (c) => Buffer.from(c.digest, "hex");

export async function validSeal(p) {
  const c = p.credential;
  if (!c?.tx || c.revoked || c.issuer !== issuer ||
      c.digest !== credential(p, c.id).digest) return false;
  const account = await horizon.loadAccount(issuer);
  return account.data_attr[name(c)] === value(c).toString("base64");
}

async function write(c, remove) {
  const account = await horizon.loadAccount(issuer);
  const existing = account.data_attr[name(c)];
  if (remove ? existing !== value(c).toString("base64") : existing !== undefined)
    throw Error("Estado del sello inesperado");
  const tx = new TransactionBuilder(account, { fee: "1000", networkPassphrase: Networks.TESTNET })
    .addOperation(Operation.manageData({ name: name(c), value: remove ? null : value(c) }))
    .setTimeout(90).build();
  tx.sign(roles.foundation);
  const hash = Buffer.from(tx.hash()).toString("hex");
  let result;
  try {
    result = await horizon.submitTransaction(tx);
  } catch {
    // Una desconexión tras el envío no implica que la transacción falló.
    result = await horizon.transactions().transaction(hash).call();
  }
  if (result.hash !== hash || result.successful === false)
    throw Error("Registro del sello sin confirmar");
  return result.hash;
}

export async function issueSeal(p) {
  await setup();
  const c = credential(p);
  return { ...c, tx: await write(c, false) };
}

export async function revokeSeal(p) {
  if (!(await validSeal(p))) throw Error("Sello no vigente");
  return write(p.credential, true);
}

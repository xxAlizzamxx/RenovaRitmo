import {
  factory,
  restHash,
  usdc,
  token,
  restEnabled,
  buildRest,
} from "./relay.js";
import { broadcast } from "./stellar.js";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  Account,
  Address,
  Asset,
  Contract,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
  contract,
  nativeToScVal as sc,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import { server, roles, funded, setup, send } from "./stellar.js";

export const provider = "trustless-work-v1";
export const manifest = JSON.parse(
  readFileSync(new URL("../contract/trustless-testnet.json", import.meta.url)),
);
const { foundation, collective } = roles;
const networkPassphrase = Networks.TESTNET;
const native = Asset.native().contractId(networkPassphrase);
const addr = (account) => new Address(account.publicKey()).toScVal();
const at = (index) => sc(index, { type: "u32" });
const amount = (cop) => BigInt(cop) * 1000n;
const bytes = (hex) => sc(Buffer.from(hex, "hex"));
const vec = (values) => xdr.ScVal.scvVec(values);
const verified = new Map();
const hashes = new Map();

function guard(ok, message) {
  if (!ok) throw Object.assign(Error(message), { expected: true });
}

// Check the exact upstream contract executable before using its ABI.
async function specification(id) {
  if (!verified.has(id)) {
    const wasm = await server.getContractWasmByContractId(id);
    const hash = createHash("sha256").update(wasm).digest("hex");
    hashes.set(id, hash);
    guard(
      [manifest.wasmHash, restHash].includes(hash),
      "El contrato no corresponde a Trustless Work V1.",
    );
    verified.set(id, contract.Spec.fromWasm(wasm));
  }
  return verified.get(id);
}

// Isolated Testnet fixtures. The release signer is distinct from the approver.
// The develop contract accepts a test destination for the 30 bps fee.
function fixtures() {
  const file = ".local/tw-testnet.json";
  if (!existsSync(file)) {
    const keys = Array.from({ length: 3 }, () => Keypair.random().secret());
    writeFileSync(file, JSON.stringify(keys), { mode: 0o600, flag: "wx" });
  }
  const [treasury, arbiter, fee] = JSON.parse(readFileSync(file)).map((s) =>
    Keypair.fromSecret(s),
  );
  return { treasury, arbiter, fee };
}
async function setupRoles() {
  await setup();
  const extra = fixtures();
  const ops = [];
  for (const key of Object.values(extra)) {
    if (!(await funded(key)))
      ops.push(
        Operation.createAccount({
          destination: key.publicKey(),
          startingBalance: "20",
        }),
      );
  }
  if (ops.length) await send(foundation, ops, false);
  return extra;
}

async function read(id, method, ...args) {
  const tx = new TransactionBuilder(new Account(foundation.publicKey(), "0"), {
    fee: "10000",
    networkPassphrase,
  })
    .addOperation(new Contract(id).call(method, ...args))
    .setTimeout(90)
    .build();
  const result = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(result))
    throw Error(result.error || "Lectura RPC fallida");
  return result.result.retval;
}

async function rest(key, id, method, body, args) {
  const tx = await buildRest(key, id, method, body, args);
  return broadcast(key, tx);
}
async function prepareUSDC(keys) {
  for (const key of keys) {
    const k = xdr.LedgerKey.trustline(
      new xdr.LedgerKeyTrustLine({
        accountId: key.xdrAccountId(),
        asset: usdc.toTrustLineXDRObject(),
      }),
    );
    if (!(await server.getLedgerEntries(k)).entries.length)
      await send(key, [Operation.changeTrust({ asset: usdc })], false);
  }
}
async function topUp(key, cop) {
  const k = xdr.LedgerKey.trustline(
    new xdr.LedgerKeyTrustLine({
      accountId: key.xdrAccountId(),
      asset: usdc.toTrustLineXDRObject(),
    }),
  );
  const balance = (await server.getLedgerEntries(k)).entries[0].val.trustLine
    .balance;
  if (balance >= amount(cop)) return;
  const need = Number(amount(cop) - balance) / 1e7;
  await send(
    key,
    [
      Operation.pathPaymentStrictReceive({
        sendAsset: Asset.native(),
        sendMax: (need * 15).toFixed(7),
        destination: key.publicKey(),
        destAsset: usdc,
        destAmount: need.toFixed(7),
        path: [],
      }),
    ],
    false,
  );
}
export async function deploy(budget) {
  const via = restEnabled();
  const spec = await specification(via ? factory : manifest.factory);
  const { treasury, arbiter, fee } = await setupRoles();
  if (via)
    await prepareUSDC([foundation, collective, roles.donor, treasury, arbiter]);
  const engagement = randomUUID();
  // No free text, names, invoice contents or contact information on-chain.
  const escrow_properties = {
    engagement_id: engagement,
    title: "Renova Ritmo",
    description: "Testnet",
    platform_fee: 0,
    receiver_memo: 0,
    trustline: { address: via ? token : native },
    roles: {
      platform: foundation.publicKey(),
      approver: foundation.publicKey(),
      service_provider: collective.publicKey(),
      release_signer: treasury.publicKey(),
      dispute_resolver: arbiter.publicKey(),
    },
    milestones: budget.map((cop, i) => ({
      description: "Hito " + (i + 1),
      amount: amount(cop),
      receiver: collective.publicKey(),
      status: via ? "pending" : "",
      evidence: "",
      flags: {
        approved: false,
        disputed: false,
        released: false,
        resolved: false,
      },
    })),
  };
  const init = spec.funcArgsToScVals("initialize_escrow", {
    escrow_properties,
  });
  const op = new Contract(manifest.factory).call(
    "tw_new_multi_release_escrow",
    addr(foundation),
    bytes(manifest.wasmHash),
    sc(randomBytes(32)),
    sc("initialize_escrow", { type: "symbol" }),
    vec(init),
    vec([]),
  );
  const tx = via
    ? await rest(
        foundation,
        factory,
        "tw_new_multi_release_escrow",
        {
          signer: foundation.publicKey(),
          engagementId: engagement,
          title: "Renova Ritmo",
          description: "Testnet",
          platformFee: 0,
          roles: {
            approver: foundation.publicKey(),
            serviceProvider: collective.publicKey(),
            platformAddress: foundation.publicKey(),
            releaseSigner: treasury.publicKey(),
            disputeResolver: arbiter.publicKey(),
          },
          milestones: budget.map((cop, i) => ({
            description: "Hito " + (i + 1),
            amount: cop / 10000,
            receiver: collective.publicKey(),
          })),
          trustline: { address: usdc.getIssuer(), symbol: "USDC" },
        },
        [
          foundation.publicKey(),
          new Uint8Array(Buffer.from(restHash, "hex")),
          null,
          "initialize_escrow",
          [escrow_properties],
          [],
        ],
      )
    : await send(foundation, [op]);
  const id = tx.value[0];
  guard(
    typeof id === "string" && id.startsWith("C"),
    "No se reconoció el contrato creado.",
  );
  return {
    id,
    hash: tx.hash,
    provider,
    engagement,
    receiver: collective.publicKey(),
    asset: via ? "USDC" : "XLM",
    feeAddress: via
      ? "GA6KH5VWPCHBOEF63X57SPX6T4H366YFFKKGCVDBTXT2N7JVL6PJCK7G"
      : fee.publicKey(),
    releaseSigner: treasury.publicKey(),
    approver: foundation.publicKey(),
  };
}

async function snapshot(id) {
  await specification(id);
  const asset = hashes.get(id) === restHash ? token : native;
  const [raw, balanceRaw] = await Promise.all([
    read(id, "get_escrow"),
    read(asset, "balance", new Address(id).toScVal()),
  ]);
  const escrow = scValToNative(raw);
  const balance = scValToNative(balanceRaw);
  guard(
    escrow.trustline.address === asset && escrow.platform_fee === 0,
    "El activo o la comisión de plataforma son diferentes.",
  );
  const steps = escrow.milestones.map((m) => ({
    amount: Number(m.amount) / 1000,
    receiver: m.receiver,
    digest: m.evidence || null,
    status: m.status,
    ...m.flags,
  }));
  const goal = steps.reduce((n, m) => n + m.amount, 0);
  const paid = steps.reduce((n, m) => n + (m.released ? m.amount : 0), 0);
  const fee = steps.reduce((n, m) => n + (m.released ? m.amount * 3 : 0), 0);
  const state = {
    asset: asset === token ? "USDC" : "XLM",
    provider,
    goal,
    paid,
    raised: paid + Number(balance) / 1000,
    steps,
    engagement: escrow.engagement_id,
    roles: escrow.roles,
    feeStroops: fee,
    proofs: steps.filter((m) => m.released).map((m) => m.digest),
    pending: steps.find((m) => m.digest && !m.released)?.digest || null,
  };
  return { state, raw };
}
export async function status(id) {
  return (await snapshot(id)).state;
}

export function matches(p, state) {
  return (
    state.provider === provider &&
    (p.asset || "XLM") === (state.asset || "XLM") &&
    p.engagement === state.engagement &&
    state.roles.approver === p.approver &&
    state.roles.service_provider === p.receiver &&
    state.roles.release_signer === p.releaseSigner &&
    state.roles.platform === p.approver &&
    p.goal === state.goal &&
    p.raised === state.raised &&
    p.paid === state.paid &&
    state.steps.length === p.steps.length &&
    p.steps.every((s, i) => {
      const m = state.steps[i];
      return (
        m.receiver === p.receiver &&
        s.amount === m.amount &&
        !m.disputed &&
        !m.resolved &&
        m.digest === (s.digest || s.returnedDigest || null) &&
        m.approved === Boolean(s.approved) &&
        m.released === Boolean(s.released)
      );
    })
  );
}
async function checked(p) {
  const remote = await snapshot(p.id);
  guard(
    matches(p, remote.state),
    "Los datos difieren de Stellar. Comprueba el escrow antes de continuar.",
  );
  return remote;
}
export async function fund(p, cop, source) {
  const { raw } = await checked(p);
  const key = roles[source];
  if (p.asset === "USDC") {
    await topUp(key, cop);
    return rest(
      key,
      p.id,
      "fund_escrow",
      { contractId: p.id, signer: key.publicKey(), amount: cop / 10000 },
      [key.publicKey(), scValToNative(raw), amount(cop)],
    );
  }
  return send(key, [
    new Contract(p.id).call(
      "fund_escrow",
      addr(key),
      raw,
      sc(amount(cop), { type: "i128" }),
    ),
  ]);
}
export async function evidence(p, i, digest) {
  const { state } = await checked(p);
  const step = state.steps[i];
  guard(
    !step.approved && !step.released,
    "La evidencia aprobada queda bloqueada en Renova Ritmo.",
  );
  if (p.asset === "USDC")
    return rest(
      collective,
      p.id,
      "change_milestone_status",
      {
        contractId: p.id,
        serviceProvider: p.receiver,
        milestoneIndex: String(i),
        newEvidence: digest,
        newStatus: "Completed",
      },
      [[{ index: i, status: "Completed", evidence: digest }], p.receiver],
    );
  const spec = await specification(p.id);
  const args = spec.funcArgsToScVals("change_milestone_status", {
    milestone_updates: [{ index: i, status: "Completed", evidence: digest }],
    service_provider: collective.publicKey(),
  });
  return send(collective, [
    new Contract(p.id).call("change_milestone_status", ...args),
  ]);
}
export async function approve(p, i, digest) {
  const { state } = await checked(p);
  const step = state.steps[i];
  guard(
    !step.approved &&
      !step.released &&
      step.digest === digest &&
      step.status === "Completed",
    "Evidencia pendiente inválida.",
  );
  if (p.asset === "USDC")
    return rest(
      foundation,
      p.id,
      "approve_milestone",
      { contractId: p.id, approver: p.approver, milestoneIndex: String(i) },
      [i, p.approver],
    );
  return send(foundation, [
    new Contract(p.id).call("approve_milestone", at(i), addr(foundation)),
  ]);
}
export async function release(p, i, digest) {
  const { state } = await checked(p);
  const step = state.steps[i];
  const { treasury, fee } = fixtures();
  guard(
    step.approved &&
      !step.released &&
      step.digest === digest &&
      state.raised - state.paid >= step.amount &&
      (p.asset === "USDC"
        ? p.feeAddress ===
          "GA6KH5VWPCHBOEF63X57SPX6T4H366YFFKKGCVDBTXT2N7JVL6PJCK7G"
        : fee.publicKey() === p.feeAddress) &&
      treasury.publicKey() === p.releaseSigner,
    "No se pudo autorizar la liberación.",
  );
  if (p.asset === "USDC")
    return rest(
      treasury,
      p.id,
      "release_milestone_funds",
      {
        contractId: p.id,
        releaseSigner: p.releaseSigner,
        milestoneIndex: String(i),
      },
      [p.releaseSigner, p.feeAddress, i],
    );
  return send(treasury, [
    new Contract(p.id).call(
      "release_milestone_funds",
      addr(treasury),
      addr(fee),
      at(i),
    ),
  ]);
}

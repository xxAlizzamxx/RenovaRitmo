// Explicit opt-in only. Never use the running demo's database or accounts.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { once } from "node:events";
import { usdc } from "../lib/relay.js";
import { rpc, xdr, Keypair } from "@stellar/stellar-sdk";

if (process.argv.includes("--rest")) {
  process.loadEnvFile(".env");
  assert.ok(
    process.env.TRUSTLESS_WORK_API_KEY?.trim(),
    "Falta TRUSTLESS_WORK_API_KEY",
  );
  process.env.TRUSTLESS_WORK_REST = "on";
  process.argv.splice(process.argv.indexOf("--rest"), 1);
}
mkdirSync(".local", { recursive: true });
const resume = process.argv[2];
if (resume) assert.match(resume, /^ensayo-[A-Za-z0-9]{6}$/);
const dir = resume ? ".local/" + resume : mkdtempSync(".local/ensayo-");
console.log("Testnet · instancia aislada", dir);
const port = 4286,
  origin = "http://127.0.0.1:" + port;
const child = spawn(process.execPath, [resolve("server.js")], {
  cwd: dir,
  env: { ...process.env, PORT: String(port), GEMINI_API_KEY: "" },
  windowsHide: true,
  stdio: ["ignore", "pipe", "inherit"],
});
const rpcServer = new rpc.Server("https://soroban-testnet.stellar.org", {
  timeout: 25000,
});
async function balances(...addresses) {
  const keys = addresses.map((a) =>
    p.asset === "USDC"
      ? xdr.LedgerKey.trustline(
          new xdr.LedgerKeyTrustLine({
            accountId: Keypair.fromPublicKey(a).xdrAccountId(),
            asset: usdc.toTrustLineXDRObject(),
          }),
        )
      : xdr.LedgerKey.account(
          new xdr.LedgerKeyAccount({
            accountId: Keypair.fromPublicKey(a).xdrAccountId(),
          }),
        ),
  );
  const { entries } = await rpcServer.getLedgerEntries(...keys);
  return keys.map((k) =>
    BigInt(
      entries.find((e) => e.key.toXDR("hex") === k.toXDR("hex")).val[
        p.asset === "USDC" ? "trustLine" : "account"
      ].balance,
    ),
  );
}
let p;
const guided = process.send && process.env.RENOVA_GUIDED === "1";
if (guided)
  process.on("disconnect", () => {
    child.kill();
    process.exit(1);
  });
function snapshot(stage) {
  return {
    stage,
    asset: p.asset,
    id: p.id,
    raised: p.raised,
    paid: p.paid,
    deploy: p.log.find((e) => e.type.includes("creado"))?.hash,
    fund: p.requests?.[0]?.hash,
    steps: p.steps.map(
      ({ submitted, approved, released, digest, code, analysis }) => ({
        submitted,
        approved,
        released,
        digest,
        code,
        level: analysis?.level,
        proof: digest
          ? readFileSync(dir + "/.local/proofs/" + digest, "utf8")
          : undefined,
      }),
    ),
  };
}
async function pause(stage) {
  if (!guided) return;
  const next = once(process, "message");
  process.send(snapshot(stage));
  await next;
}
async function post(action, data = {}, blocked) {
  const res = await fetch(origin + "/api", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify({ key: p?.key, action, ...data }),
  });
  const value = await res.json();
  if (blocked) {
    assert.equal(res.status, 400);
    assert.match(value.error, blocked);
    console.log("Bloqueo correcto", value.error);
    return;
  }
  assert.ok(res.ok, action + " · " + value.error);
  const last = p?.log[0]?.hash;
  p = value;
  if (p.log[0]?.hash && p.log[0].hash !== last)
    console.log(action, p.log[0].hash);
}
async function check(raised, paid) {
  const res = await fetch(origin + "/check?key=" + p.key);
  const { match, state, error } = await res.json();
  assert.ok(match, error || "El contrato difiere de la aplicación");
  assert.equal(state.raised, raised);
  assert.equal(state.paid, paid);
  console.log(
    "Verificado en Stellar · custodia",
    p.asset || "XLM",
    (raised - paid) / 10000,
  );
  return state;
}
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
try {
  const [start] = await once(child.stdout, "data", {
    signal: AbortSignal.timeout(12000),
  });
  assert.ok(start.toString().includes(origin));
  child.stdout.on("data", (chunk) => process.stdout.write(chunk));
  const pin = readFileSync(dir + "/.local/revision.txt", "utf8").trim();
  const { sample, projects } = await (await fetch(origin + "/api")).json();
  if (resume) {
    assert.equal(projects.length, 1);
    p = projects[0];
    assert.equal(p.name, "EcoRitmo · Ensayo Testnet");
    assert.equal(p.provider, "trustless-work-v1");
    assert.equal(p.requests[0].status, "Enviado");
    await check(sample.goal, p.paid);
  } else {
    assert.equal(projects.length, 0);
    await post("create", {
      name: "EcoRitmo · Ensayo Testnet",
      town: "Barranquilla",
      line: "Economía circular",
      mission: "Reciclar al ritmo de los tambores del barrio.",
      experience: "Jornadas de reciclaje comunitario.",
    });
    for (const slot of ["rut", "camara", "aval"])
      await post("document", {
        slot,
        file: readFileSync("demo/Ensayo-" + slot + ".pdf", "base64"),
      });
    await post("plan", sample);
    await pause(1);
    await post("lesson", {
      id: 0,
      audience: "Familias",
      message:
        "Ayúdanos a comprar dos tambores y un parlante para nuestra jornada.",
    });
    await post("lesson", {
      id: 1,
      step: 1,
      proof: "Factura y acta de entrega del parlante.",
    });
    await post("lesson", {
      id: 2,
      balance: 500000,
      record: "Registrar el gasto y archivar la factura.",
    });
    await post("requestSeal");
    await post("seal", { pin, checked: "on" });
    await pause(2);
    await post("publish");
    assert.equal(p.provider, "trustless-work-v1");
    if (process.env.TRUSTLESS_WORK_REST === "on") assert.equal(p.asset, "USDC");
    assert.notEqual(p.approver, p.releaseSigner);
    console.log("Contrato", p.id);
    await check(0, 0);
    await pause(3);
    const code = "DEMO-101";
    await post("screen", {
      amount: sample.goal,
      profile: "Luna · Persona",
      code,
      origin: "Ahorros",
      declared: "on",
    });
    const { id: request, status } = p.requests[0];
    assert.equal(status, "Pendiente");
    await post("donate", { request, code }, /autorizada/);
    await pause(4);
    await post("decide", {
      request,
      pin,
      decision: "Autorizado",
      reason: "Origen ficticio verificado en el ensayo de Testnet.",
    });
    await post("donate", { request, code });
    assert.equal(p.requests[0].hash, p.log[0].hash);
    await post("donate", { request, code }, /autorizada/);
    await check(sample.goal, 0);
    await pause(5);
  }
  let paid = p.paid;
  for (const index of [1, 0, 2]) {
    const stage = [9, 6, 12][index];
    const h = p.steps[index];
    if (h.released) continue;
    const date = new Date(Date.now() - 18000000).toISOString().slice(0, 10);
    const proof = Buffer.from(
      [
        "Ensayo sin valor comercial",
        date,
        h.title,
        h.deliverable,
        h.code,
        "Total COP " + h.amount,
      ].join("\n"),
    );
    const digest = h.digest || sha(proof),
      args = { index, digest };
    const submission = {
      index,
      summary: h.deliverable,
      file: proof.toString("base64"),
      kind: "invoice",
      consent: false,
    };
    if (!h.digest) await post("submit", submission);
    assert.equal(p.steps[index].digest, digest);
    assert.equal(
      sha(
        Buffer.from(
          await (await fetch(origin + "/proof/" + digest)).arrayBuffer(),
        ),
      ),
      digest,
    );
    assert.equal((await check(sample.goal, paid)).steps[index].digest, digest);
    if (!h.approved) {
      if (index === 1)
        await post("submit", { ...submission, index: 0 }, /duplicada/);
      await post("release", args, /Aprueba/);
      await pause(stage);
      await post("approve", args);
    }
    const state = await check(sample.goal, paid);
    assert.ok(state.steps[index].approved && !state.steps[index].released);
    await pause(stage + 1);
    const accounts = [p.receiver, p.feeAddress];
    const [before, feeBefore] = await balances(...accounts);
    await post("release", args);
    paid += h.amount;
    const after = await check(sample.goal, paid);
    assert.ok(after.steps[index].released);
    const [net, fee] = await balances(...accounts);
    assert.equal(net - before, BigInt(h.amount) * 997n);
    // En REST la cuenta de comisiones es compartida. Aislar esta transferencia.
    let commission = fee - feeBefore;
    if (p.asset === "USDC") {
      const url =
        "https://horizon-testnet.stellar.org/transactions/" +
        p.steps[index].released +
        "/operations";
      const record = (
        await (await fetch(url, { signal: AbortSignal.timeout(20000) })).json()
      )._embedded.records[0];
      const movement = record.asset_balance_changes.find(
        (m) =>
          m.to === p.feeAddress &&
          m.from === p.id &&
          m.asset_code === "USDC" &&
          m.asset_issuer === usdc.getIssuer(),
      );
      commission = BigInt(movement.amount.replace(".", ""));
    }
    assert.equal(commission, BigInt(h.amount) * 3n);
    console.log(
      "Hito",
      index + 1,
      "neto",
      Number(net - before) / 1e7,
      "comisión",
      Number(commission) / 1e7,
    );
    await post("release", args, /disponible/);
    if (index !== 2) await pause(stage + 2);
  }
  assert.equal(paid, sample.goal);
  const report = await fetch(origin + "/report?key=" + p.key);
  assert.ok(report.ok);
  const html = await report.text();
  writeFileSync(dir + "/informe.html", html);
  if (guided) process.send({ ...snapshot(14), html });
  console.log("Ensayo completo", dir);
} finally {
  child.kill();
}

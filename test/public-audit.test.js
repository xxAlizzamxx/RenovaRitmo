import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { pitchPage, auditPolicy, auditPage } from "../lib/public-audit.js";

test("El informe público separa las once operaciones del video y omite datos privados", () => {
  const html = pitchPage();
  const hashes = new Set([...html.matchAll(/testnet\/tx\/([a-f0-9]{64})/g)].map(m => m[1]));
  assert.equal(hashes.size, 11);
  assert.ok([...hashes].some(x => x.startsWith("15190dca")));
  assert.doesNotMatch(html, /4785e714|GEMINI_API_KEY|RENOVA_INVITES/);
  assert.equal(html.match(/data-digest="[a-f0-9]{64}"/g).length, 3);
});

test("La auditoría permite ejecutar exclusivamente el verificador y consultar Horizon", () => {
  const page = pitchPage();
  const script = page.split("<script>")[1].split("</script>")[0];
  const digest = createHash("sha256").update(script.replace(/\r\n/g, "\n")).digest("base64");
  assert.ok(auditPolicy(page).includes("script-src 'sha256-" + digest + "';"));
  assert.match(auditPolicy(page), /connect-src https:\/\/horizon-testnet.stellar.org;/);
});

test("Cada informe de campaña excluye expedientes y solicitudes de donantes", () => {
  const page = auditPage({
    id: "CBJTX46A5QDPXBQ5FVCAPDHSPLOBSC7X4U2JU3LKFR53GASOLWNBO365",
    name: "Prueba", title: "<script>ejemplo</script>", story: "", steps: [],
    raised: 0, paid: 0, log: [], requests: [{ owner: "dato-privado" }],
    documents: ["documento-privado"],
  });
  assert.doesNotMatch(page, /dato-privado|documento-privado|<script>ejemplo/);
  assert.match(page, /&lt;script&gt;ejemplo/);
});

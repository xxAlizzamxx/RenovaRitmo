import { readFileSync } from "node:fs";

const example = JSON.parse(readFileSync(new URL("../demo/sello.json", import.meta.url)));
function verifier() {
  const button = document.querySelector("button");
  const output = document.querySelector("output");
  const { issuer, id, digest, tx } = button.dataset;
  async function read(path) {
    const res = await fetch("https://horizon-testnet.stellar.org/" + path, {
      cache: "no-store", signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw Error();
    return res.json();
  }
  button.onclick = async () => {
    button.disabled = true;
    output.textContent = "Consultando Stellar Testnet…";
    try {
      const key = "renova:v1:" + id;
      const value = btoa(String.fromCharCode(...digest.match(/../g).map(x => parseInt(x, 16))));
      const [history, account] = await Promise.all([
        read("transactions/" + tx + "/operations"), read("accounts/" + issuer),
      ]);
      const [op, extra] = history._embedded.records;
      if (!op || extra || op.type !== "manage_data" || !op.transaction_successful ||
          op.transaction_hash !== tx || op.source_account !== issuer ||
          op.name !== key || op.value !== value || account.account_id !== issuer)
        output.textContent = "La emisión no coincide con la credencial.";
      else if (account.data[key] !== value)
        output.textContent = "Sello no vigente. La huella fue retirada o modificada.";
      else output.textContent = "✓ Sello vigente · Emisor y huella confirmados en Stellar · " +
        new Date().toLocaleString("es-CO", { timeZone: "America/Bogota" }) + " Bogotá";
    } catch {
      output.textContent = "Sin verificar. Comprueba la conexión o el historial de Testnet.";
    } finally {
      button.disabled = false;
    }
  };
}

export function sealPage(c = example) {
  const { id, issuer, tx, digest } = c;
  if (!/^[a-f0-9-]{36}$/.test(id) || !/^G[A-Z2-7]{55}$/.test(issuer) ||
      ![digest, tx].every(v => /^[a-f0-9]{64}$/.test(v))) throw Error("Credencial incorrecta");
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Verificar Sello Renova</title><style>
body{font:16px/1.5 system-ui;color:#103e33;background:#eef6ec;margin:5vh auto;width:min(92%,620px)}
main{background:white;border-radius:26px;padding:clamp(18px,5vw,40px)}
h1{letter-spacing:-.04em;margin:12px 0}small{font-weight:bold}code,a{display:block;overflow-wrap:anywhere;color:#08634b}
button{border:none;background:#ffbf38;color:#103e33;padding:14px 20px;border-radius:14px;font:inherit;font-weight:bold;cursor:pointer}
output{display:block;background:#eef6ec;padding:16px;margin:16px 0;border-radius:14px;font-weight:bold}
</style><main><small>RENOVA RITMO · STELLAR TESTNET</small><h1>Sello Renova</h1>
<p>${c === example ? "EcoRitmo · Ensayo independiente del video." : "Credencial del proyecto revisado."} La Fundación de prueba avala la formación, los documentos y el plan. Verifica si mantiene su aval.</p>
<button data-issuer="${issuer}" data-id="${id}" data-digest="${digest}" data-tx="${tx}">Verificar en Stellar</button>
<output role="status">Pendiente de consulta</output>
<b>Identificador</b><code>${id}</code><p>Cuenta emisora de prueba<a href="https://stellar.expert/explorer/testnet/account/${issuer}">${issuer}</a></p>
Huella SHA-256<code>${digest}</code><p><a href="https://stellar.expert/explorer/testnet/tx/${tx}">Consultar emisión en el explorador ↗</a></p>
<small>Sin validez legal. La red verifica el registro del emisor. La revisión documental es humana.</small></main>
<script>(${verifier.toString()})()</script></html>`;
}

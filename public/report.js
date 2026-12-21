// Self-contained verifier for a point-in-time report. No wallet or local server required.
function verifyReport() {
  const unit = document.querySelector("#check").dataset.unit;
  const hex = (bytes) =>
    Array.from(new Uint8Array(bytes), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
  const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const method = (op) =>
    atob(op.parameters[1].value).slice(8).replace(/\0+$/, "");
  const readIndex = (op, n) =>
    new DataView(bytes(op.parameters[n].value).buffer).getUint32(4);
  // Decode the V1 vector with exactly one MilestoneUpdate.
  function checkUpdate(value, digest, index) {
    const raw = bytes(value);
    const view = new DataView(raw.buffer);
    let cursor = 0;
    function expect(n) {
      if (view.getUint32(cursor) !== n) throw Error("invalid");
      cursor += 4;
    }
    function text(type, str) {
      expect(type);
      expect(str.length);
      if (
        new TextDecoder().decode(raw.slice(cursor, cursor + str.length)) !== str
      )
        throw Error("invalid");
      cursor += 4 * Math.ceil(str.length / 4);
    }
    [16, 1, 1, 17, 1, 3].forEach(expect);
    text(15, "evidence");
    text(14, digest);
    text(15, "index");
    expect(3);
    expect(index);
    text(15, "status");
    text(14, "Completed");
    if (cursor !== raw.length) throw Error("invalid");
  }
  const contract = document.querySelector("#contract").textContent;
  document.querySelectorAll("input[type=file]").forEach((input) => {
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      const output = input.closest("section").querySelector("output");
      try {
        const digest = hex(
          await crypto.subtle.digest("SHA-256", await file.arrayBuffer()),
        );
        const match = digest === input.dataset.proof;
        output.textContent = match
          ? "✓ El archivo coincide con la huella del informe."
          : "El archivo es diferente. Verifica el soporte original.";
        output.className = match ? "good" : "bad";
      } catch {
        output.textContent =
          "Este navegador no permite calcular la huella localmente.";
      }
    };
  });
  document.querySelector("#check").onclick = async function () {
    const result = document.querySelector("#result");
    const table = document.querySelector("#comparison");
    table.replaceChildren();
    table.hidden = true;
    const checks = [];
    const fmt = (n) => (n / 1e7).toLocaleString("es-CO", { maximumFractionDigits: 7 });
    const compare = (label, expected, actual) => {
      const row = table.insertRow();
      const ok = expected === actual;
      for (const value of [label, fmt(expected), fmt(actual), ok ? "✓ Igual" : "Diferencia"])
        row.insertCell().textContent = value;
      if (!ok) row.className = "bad";
      table.hidden = false;
      if (!ok) throw Error("invalid");
    };
    this.disabled = true;
    result.textContent = "Consultando Horizon en Stellar Testnet…";
    result.className = "";
    try {
      const hashes = new Set();
      let raised = 0,
        paid = 0;
      const rows = [...document.querySelectorAll("[data-tx]")];
      async function operation(tx) {
        if (!/^[a-f0-9]{64}$/.test(tx) || hashes.has(tx))
          throw Error("invalid");
        hashes.add(tx);
        const res = await fetch(
          "https://horizon-testnet.stellar.org/transactions/" +
            tx +
            "/operations",
          { signal: AbortSignal.timeout(14000) },
        );
        if (!res.ok) throw Error("network");
        const ops = (await res.json())._embedded.records;
        const op = ops[0];
        if (
          ops.length !== 1 ||
          !op.transaction_successful ||
          op.transaction_hash !== tx
        )
          throw Error("invalid");
        return op;
      }
      const audit = this.dataset;
      if (audit.deploy) {
        const creation = await operation(audit.deploy);
        if (creation.parameters[0].value !== audit.factory ||
            method(creation) !== "tw_new_multi_release_escrow" ||
            creation.source_account !== audit.approver) throw Error("invalid");
      }
      let income = 0, netPaid = 0, fees = 0;
      const stroops = (m) => Math.round(Number(m.amount) * 1e7);
      for (const row of rows) {
        result.textContent = "Consultando Stellar Testnet · " + hashes.size + " operaciones leídas…";
        const {
          tx,
          amount,
          index,
          digest,
          approval,
          submission,
          receiver,
          fee,
        } = row.dataset;
        const op = await operation(tx);
        if (this.dataset.provider === "trustless-work-v1") {
          if (audit.target && op.parameters[0].value !== audit.target)
            throw Error("invalid");
          const moves = op.asset_balance_changes;
          if (
            !moves?.length ||
            moves.some(
              (m) =>
                m.type !== "transfer" ||
                (unit === "USDC"
                  ? m.asset_type !== "credit_alphanum4" ||
                    m.asset_code !== "USDC" ||
                    m.asset_issuer !==
                      "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"
                  : m.asset_type !== "native"),
            )
          )
            throw Error("invalid");
          if (!digest) {
            if (
              method(op) !== "fund_escrow" ||
              moves.length !== 1 ||
              moves[0].to !== contract ||
              moves[0].amount !== (Number(amount) / 10000).toFixed(7)
            )
              throw Error("invalid");
            income += stroops(moves[0]);
            raised += Number(amount);
            continue;
          }
          if (
            method(op) !== "release_milestone_funds" ||
            readIndex(op, 4) !== Number(index) ||
            moves.length !== 2 ||
            moves.some((m) => m.from !== contract)
          )
            throw Error("invalid");
          const net = moves.find((m) => m.to === receiver);
          const commission = moves.find((m) => m.to === fee);
          if (
            net?.amount !== ((Number(amount) * 997) / 1e7).toFixed(7) ||
            commission?.amount !== ((Number(amount) * 3) / 1e7).toFixed(7)
          )
            throw Error("invalid");
          const [a, e] = await Promise.all([
            operation(approval),
            operation(submission),
          ]);
          if (
            [a, e].some(
              (x) => x.parameters[0].value !== op.parameters[0].value,
            ) ||
            method(a) !== "approve_milestone" ||
            readIndex(a, 2) !== Number(index) ||
            method(e) !== "change_milestone_status" ||
            !(BigInt(e.id) < BigInt(a.id) && BigInt(a.id) < BigInt(op.id))
          )
            throw Error("invalid");
          if (audit.approver && (a.source_account !== audit.approver ||
              op.source_account !== audit.treasury || audit.approver === audit.treasury ||
              e.source_account !== receiver)) throw Error("invalid");
          netPaid += stroops(net);
          fees += stroops(commission);
          checks.push(["Hito " + (Number(index) + 1), Number(amount) * 1000, stroops(net) + stroops(commission)]);
          checkUpdate(e.parameters[2].value, digest, Number(index));
          paid += Number(amount);
          continue;
        }
        if (op.asset_balance_changes?.length !== 1) throw Error("invalid");
        const transfer = op.asset_balance_changes[0];
        const xlm = Number(amount) / 10000;
        if (
          transfer.asset_type !== "native" ||
          transfer.type !== "transfer" ||
          transfer.amount !== xlm.toFixed(7)
        )
          throw Error("invalid");
        // Horizon returns the method and arguments as base64-encoded ScVals.
        const params = op.parameters;
        if (digest) {
          if (
            transfer.from !== contract ||
            params[1].value !== "AAAADwAAAAZyZXZpZXcAAA==" ||
            params[2].type !== "U32" ||
            new DataView(bytes(params[2].value).buffer).getUint32(4) !==
              Number(index) ||
            params[3].type !== "Bytes" ||
            hex(bytes(params[3].value).slice(8)) !== digest ||
            params[4].value !== "AAAAAAAAAAE="
          )
            throw Error("invalid");
          paid += Number(amount);
        } else {
          if (
            transfer.to !== contract ||
            params[1].value !== "AAAADwAAAAZkb25hdGUAAA=="
          )
            throw Error("invalid");
          raised += Number(amount);
        }
      }
      if (!rows.length) throw Error("empty");
      if (
        raised !== Number(this.dataset.raised) ||
        paid !== Number(this.dataset.paid)
      )
        throw Error("invalid");
      if (audit.provider === "trustless-work-v1") {
        compare("Aportes", Number(audit.raised) * 1000, income);
        for (const check of checks) compare(...check);
        compare("Comisión", Number(audit.paid) * 3, fees);
        compare("Neto", Number(audit.paid) * 997, netPaid);
        compare("Saldo calculado", (Number(audit.raised) - Number(audit.paid)) * 1000, income - netPaid - fees);
      }
      result.className = "good";
      result.textContent =
        "✓ Stellar confirmó los movimientos incluidos. Entraron " +
        raised / 10000 +
        " " +
        unit +
        " y se liberaron " +
        paid / 10000 +
        " " +
        unit +
        ". " + hashes.size + " operaciones · " + new Date().toLocaleString("es-CO", {timeZone: "America/Bogota"}) + " (Bogotá)." +
        (checks.length && audit.approver ? " Huellas, aprobaciones y cuentas de pago verificadas." : "");
    } catch (e) {
      result.className = "bad";
      result.textContent =
        e.message === "invalid"
          ? "Hay diferencias con Stellar. Revisa las transacciones."
          : e.message === "empty"
            ? "Todavía no hay movimientos de dinero."
            : "No se pudo verificar. Revisa tu conexión o la disponibilidad del historial de Testnet.";
    } finally {
      this.disabled = false;
    }
  };
}
export function report(p, audit = {}) {
  const unit = p.asset === "USDC" ? "USDC" : "XLM";
  const esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const money = (v) => "$" + v.toLocaleString("es-CO");
  const tx = (hash, text) =>
    `<a rel="noreferrer" target="_blank" href="https://stellar.expert/explorer/testnet/tx/${esc(hash)}">${text} ↗</a>`;
  const date = (v) =>
    new Date(v).toLocaleString("es-CO", {
      timeZone: "America/Bogota",
      dateStyle: "medium",
      timeStyle: "short",
    });
  const multi = p.provider === "trustless-work-v1";
  const rows = p.steps
    .map(
      (
        s,
        i,
      ) => `<section ${s.released ? `data-tx="${esc(s.released)}" data-amount="${s.amount}" data-digest="${esc(s.digest)}" data-index="${i}" data-approval="${esc(s.approved || "")}" data-submission="${esc(s.submitted || "")}" data-receiver="${esc(p.receiver || "")}" data-fee="${esc(p.feeAddress || "")}"` : ""}>
   <span>${s.released ? "Pago liberado" : s.digest ? "En revisión" : "Sin pago"}</span>
   <h3>${i + 1}. ${esc(s.title)} · ${money(s.amount)}</h3>
   <p>${esc(s.deliverable)}</p>
   ${
     s.released
       ? `${multi ? `<div class="line">${tx(s.submitted, "Evidencia")}${tx(s.approved, "Aprobación")}</div><p>Neto al colectivo · ${(s.amount * 997) / 1e7} ${unit}. Comisión · ${(s.amount * 3) / 1e7} ${unit}.</p>` : ""}${tx(s.released, "Ver pago en Stellar")}<p>Huella SHA-256 aprobada</p><code>${esc(s.digest)}</code>
   <label>Comparar un archivo con la huella<input type="file" data-proof="${esc(s.digest)}"></label>
   <small>El archivo se analiza en tu dispositivo. Su contenido permanece aquí.</small><output></output>`
       : ""
   }
   </section>`,
    )
    .join("");
  const donations = p.log
    .filter((e) => e.donation)
    .map(
      (
        e,
      ) => `<div class="line" data-tx="${esc(e.hash)}" data-amount="${e.amount}">
  ${tx(e.hash, date(e.date))}<b>${money(e.amount)}</b></div>`,
    )
    .join("");
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Renova Ritmo · ${esc(p.title)}</title>
  <style>
  *{box-sizing:border-box}body{font:16px/1.5 system-ui;color:#12382d;background:#f9faf6;margin:0}
  main{width:min(840px,93%);margin:36px auto}header,.line{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
  header{margin:16px 0 30px}header b{font-size:23px;letter-spacing:-1px}
  i{background:#ffbe35;color:#103c30;padding:3px 11px;border-radius:9px;font-style:normal;margin-right:8px}
  h1,h2,h3{line-height:1.14;letter-spacing:-.035em;margin:.55em 0;overflow-wrap:anywhere}
  h1{font-size:clamp(36px,6vw,53px)}h2{margin:32px 0 16px}
  article,section{padding:24px 28px;border-radius:20px;background:#fff;border:1px solid #dce5dc;margin:15px 0}
  article{background:#074e3c;color:white}article p{color:#ddf6ea}
  article strong{display:block;font-size:clamp(20px,3vw,30px);letter-spacing:-1px}
  article .line{justify-content:space-between;padding:8px 0}
  span{background:#def5e6;color:#005742;border-radius:30px;font-size:13px;padding:6px 12px;font-weight:700;display:inline-block}
  p,small{color:#486258}a,.good{color:#00654e;font-weight:700}article a{color:#fff3c5}
  code{display:block;overflow-wrap:anywhere;margin:10px 0;font-size:14px}
  button{background:#ffbf38;border:0;color:#16382d;border-radius:12px;font:700 16px system-ui;cursor:pointer;padding:14px 22px}
  button:disabled{opacity:.6}label,output{display:block;margin:15px 0 0;font-weight:700}
  input{display:block;margin:8px 0;max-width:100%}
  .bad{color:#b32613}article .good{color:#a8ffd7}article .bad{color:#ffc0ae}
  .scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px;text-align:right}
  td,th{padding:10px 5px;border-bottom:1px solid #ffffff40}td:first-child,th:first-child{text-align:left}
  tbody tr:last-child{font-weight:bold;color:#ffdf91}article tr.bad{color:#ffc0ae}
  @media(max-width:540px){article,section{padding:19px}.line{gap:16px}main{margin:20px auto}}
  @media print{button,label,input{display:none}article,section{break-inside:avoid}article,article a,article p{color:#12382d}}
  </style><main>
  <header><b><i>♫</i>Renova Ritmo</b><span>Stellar Testnet · Demo</span></header>
  <small>${esc(p.name)} · ${date(Date.now())} · Bogotá</small>
  <h1>${esc(p.title)}</h1><p>${esc(p.story)}</p>
  <article><div class="line">${["Recaudado", "Liberado", "En custodia"].map((v, i) => `<div>${v}<strong>${money([p.raised, p.paid, p.raised - p.paid][i])}</strong></div>`).join("")}</div>
  ${multi ? `<b>Trustless Work · Multi-Release V1</b><p>El monto liberado incluye la comisión de prueba del 0,3 %. Neto recibido · ${(p.paid * 997) / 1e7} ${unit}.</p>` : ""}
  <p>Valores ilustrativos en COP. Cada ${unit} de prueba representa 10.000 COP.</p>
  ${audit.deploy ? tx(audit.deploy,"Ver creación del contrato") + "<p></p>" : ""}
  <button id="check" data-target="${esc(audit.target || "")}" data-factory="${esc(audit.factoryXdr || "")}" data-deploy="${esc(audit.deploy || "")}" data-approver="${esc(p.approver || "")}" data-treasury="${esc(p.releaseSigner || "")}" data-unit="${unit}" data-provider="${esc(p.provider || "renova")}" data-raised="${p.raised}" data-paid="${p.paid}">${audit.target ? "Auditar en Stellar" : "Verificar movimientos en Stellar"}</button>
  <output id="result" role="status"></output>
  <div class="scroll"><table><thead><tr><th>${unit}</th><th>Renova</th><th>Stellar</th><th>Estado</th></tr></thead><tbody id="comparison" hidden></tbody></table></div>
  <p>Consulta pública sin billetera. El saldo se calcula con los aportes y pagos incluidos en este informe. No incluye movimientos externos ni posteriores. Las huellas permiten comparar archivos, no certificar su contenido.</p>
  <a href="https://stellar.expert/explorer/testnet/contract/${esc(p.id)}" target="_blank" rel="noreferrer">Abrir contrato ↗</a><code id="contract">${esc(p.id)}</code></article>
  <h2>Hitos de pago</h2>${rows}<h2>Aportes</h2><section>${donations || "Aún no se han registrado aportes."}</section>
  <small>Prototipo para Bloque Solidario · Sin dinero real ni validez tributaria.</small>
  </main><script>(${verifyReport.toString()})()<\/script></html>`;
}

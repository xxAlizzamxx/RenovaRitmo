const $ = (s) => document.querySelector(s);
const main = $("main"),
  dialog = $("dialog");
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const icon = (n) =>
  `<svg aria-hidden="true"><use href="/icons.svg#${n}"></use></svg>`;
const cop = (n) => "$" + n.toLocaleString("es-CO");
const time = (d) =>
  new Date(d).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Bogota",
  });
const explorer = (id, label, type = "tx") =>
  `<a class="mini" target="_blank" rel="noopener noreferrer" href="https://stellar.expert/explorer/testnet/${type}/${id}">${label} ${icon("arrow-up-right")}</a>`;
const btn = (a, t, css = "btn", more = "") =>
  `<button type="button" class="${css}" data-a="${a}" ${more}>${t}</button>`;
const badge = (s, extra = "") => `<span class="pill ${extra}">${s}</span>`;
const heading = (t, d) => `<h1>${t}</h1><p>${d}</p>`;
const lessons = [
  [
    "Marketing digital",
    "Un buen mensaje conecta una acción concreta con el cambio que produce. Protege la identidad de los participantes.",
    "¿Qué publicarías para convocar apoyo?",
    [
      "Fotos identificables de los niños",
      "La meta y el beneficio de cada compra",
      "Datos de contacto de los menores",
    ],
  ],
  [
    "Formulación de proyectos",
    "Convierte cada gasto en un hito con monto, entregable y una forma clara de comprobarlo.",
    "¿Qué entregable se puede verificar?",
    [
      "Dos tambores con su factura de compra",
      "Mejorar el barrio",
      "Lograr más alegría",
    ],
  ],
  [
    "Contabilidad",
    "El dinero recaudado puede seguir en custodia. Solo puedes gastar el monto liberado.",
    "Si entran $650.000 y se liberan $500.000, ¿cuánto queda protegido?",
    ["$650.000", "$500.000", "$150.000"],
  ],
];
let p,
  projects,
  sample,
  tab = 0,
  page = "campaign",
  busy = false,
  timer;
$(".tools .sq").innerHTML = icon("layers");
function notice(t) {
  clearTimeout(timer);
  const n = $("#notice");
  n.textContent = t;
  n.hidden = false;
  timer = setTimeout(() => (n.hidden = true), 4200);
}
function modal(t, body) {
  dialog.innerHTML = `<div class="line"><h2 id="modalTitle">${t}</h2>${btn("close", icon("x"), "sq", 'aria-label="Cerrar"')}</div><div class="stack">${body}<p role="alert" class="error" hidden></p></div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function goto(view) {
  page = view;
  tab = 0;
  dialog.close();
  render();
  scrollTo(0, 0);
}
async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "No se pudo realizar la operación.");
  return data;
}
async function post(data) {
  p = await api("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key: p?.key, ...data }),
  });
  projects = [p, ...projects.filter((x) => x.key !== p.key)];
  history.replaceState(null, "", "#" + p.key);
  dialog.close();
  render();
}
const pending = () => p.steps.findIndex((x) => !x.released);
const multi = () => p?.provider === "trustless-work-v1";
const xlm = (stroops) =>
  (stroops / 10000000).toLocaleString("es-CO", { maximumFractionDigits: 7 }) +
  " XLM";
function twSummary() {
  const fee = p.steps.reduce(
    (total, s) => total + (s.released ? s.feeStroops : 0),
    0,
  );
  return `<div class="stack tw">
 <b>Trustless Work · Multi-Release V1</b>
 <div class="line">Neto al colectivo <strong>${xlm(p.paid * 1000 - fee)}</strong></div>
 <div class="line">Comisión del 0,3 % <strong>${xlm(fee)}</strong></div>
 <small>La comisión se descuenta del monto bruto de cada pago en Testnet.</small></div>`;
}
function step(s, i) {
  const ready = (multi() || i === pending()) && p.raised - p.paid >= s.amount;
  const state = s.released
    ? badge(icon("check") + "Liberado")
    : s.digest
      ? badge(s.approved ? "Aprobado" : "En revisión", "warm")
      : ready
        ? badge(s.note ? "Por corregir" : "Listo para evidencia", "warm")
        : badge(icon("lock-keyhole") + "En espera", "gray");
  return `<details ${i === pending() ? "open" : ""}><summary>
 <div class="row"><span class="round">${icon(["drum", "speaker", "recycle"][i] || "flag")}</span>
 <div><small>Hito ${i + 1} · ${cop(s.amount)}</small><h3>${esc(s.title)}</h3></div></div>
 <div class="row">${state}${icon("chevron-down").replace("<svg", '<svg class="arrow"')}</div>
 </summary><div class="stack inner">
 <p>${esc(s.deliverable)}</p>
 ${multi() && s.released ? `<small>Recibido por el colectivo · ${xlm(s.amount * 1000 - s.feeStroops)} · Comisión ${xlm(s.feeStroops)}</small>` : ""}
 ${s.note ? `<p class="hint">La fundación pide corregir este punto. ${esc(s.note)}</p>` : ""}
 ${
   s.digest
     ? `<div class="line wraprow">${btn("proof:" + i, icon("file-check-2") + "Consultar evidencia", "text")}${s.released ? explorer(s.released, "Ver pago") : btn("foundation", "Ir a revisión", "text")}</div>`
     : ready
       ? btn("evidence:" + i, icon("upload") + "Subir evidencia", "outline")
       : `<small>${multi() || i === pending() ? "Faltan " + cop(s.amount - p.raised + p.paid) + " para cubrir este hito." : "Se habilita después del hito anterior."}</small>`
 }
 </div></details>`;
}
function historyView() {
  return p.log
    .map(
      (
        e,
        i,
      ) => `<div class="box stack"><div class="line"><strong>${e.type}${e.index != null ? " · Hito " + (e.index + 1) : ""}</strong>${e.amount ? "<b>" + cop(e.amount) + "</b>" : ""}</div>
 <small>${time(e.date)} · Bogotá</small>
 ${e.note ? "<p>" + esc(e.note) + "</p>" : ""}
 <div class="line wraprow">${e.hash ? explorer(e.hash, "Ver transacción") : ""}${e.donation ? btn("receipt:" + i, icon("receipt") + "Certificado", "text mini") : ""}</div></div>`,
    )
    .join("");
}
function balance() {
  return `<aside class="balance"><div class="row"><span class="round">${icon("shield-check")}</span><h3>Fondos protegidos</h3></div>
 <p>${multi() ? "Cada hito se paga por separado. La fundación aprueba el soporte y tesorería firma el pago." : "El contrato en Stellar guarda cada aporte hasta que la fundación aprueba la evidencia."}</p>
 <div class="line">Recaudado<strong>${cop(p.raised)}</strong></div>
 <div class="line">${multi() ? "Liberado bruto" : "Liberado"}<strong>${cop(p.paid)}</strong></div><hr>
 <div class="line"><b>En custodia</b><strong>${cop(p.raised - p.paid)} COP</strong></div>
 ${multi() ? twSummary() : ""}
 ${btn("verify", icon("scan-line") + "Verificar en Stellar", "outline")}
 <a class="mini" style="justify-content:center" href="/report?key=${p.key}" download>${icon("download")}Descargar informe verificable</a>
 </aside>`;
}
function campaign() {
  if (!p?.id) return route();
  const pct = +((100 * p.raised) / p.goal).toFixed(2);
  return `<section class="hero">
 <div class="art"><img src="/tambores.png" alt="Tambores, maraca y un parlante entre hojas y botellas reciclables">
 ${badge("<i></i>" + (pct === 100 ? "Meta alcanzada" : "En recaudación"))}</div>
 <div class="heroText"><div class="meta">
 ${btn("sealInfo", icon("badge-check") + "Sello Renova", "pill")}
 <span>${icon("map-pin")}Barranquilla, CO</span></div>
 ${heading(esc(p.title), esc(p.story))}
 <div class="funding"><div class="line"><div class="money"><span class="big">${cop(p.raised)}</span><small>de ${cop(p.goal)} COP</small></div><b class="percent">${pct}%</b></div>
 <div class="track"><div style="width:${pct}%"></div></div>
 <div class="line"><small class="mini">${icon("users")}${p.log.filter((e) => e.donation).length} ${p.log.filter((e) => e.donation).length === 1 ? "aporte" : "aportes"}</small><small class="mini">${icon("shield-check")}${multi() ? "Trustless Work" : "Protegido por Stellar"}</small></div></div>
 <div class="row">${pct < 100 ? btn("donate", icon("heart") + "Hacer un aporte", "btn donate") : btn("history", icon("check") + "Meta cubierta · Ver aportes", "btn donate")}
 ${btn("share", icon("share-2"), "sq share", 'aria-label="Compartir campaña" title="Compartir campaña"')}</div>
 </div></section>
 <section class="grid" id="details"><div>
 <div class="tabs">${["Hitos y evidencias", "Movimientos", "Organización"].map((x, i) => btn("tab:" + i, x, i === tab ? "active" : "")).join("")}</div>
 <div class="stack">${[() => p.steps.map(step).join(""), historyView, profile][tab]()}</div>
 </div>${balance()}</section>`;
}
function profile() {
  return `<div class="box stack"><div class="line"><h2>${esc(p.name)}</h2>${badge(icon("badge-check") + "Sello Renova")}</div>
 <p>Reciclando Sonrisas habilitó al colectivo después de completar los tres módulos de formación.</p>
 ${lessons.map(([title]) => '<span class="row">' + icon("circle-check") + title + "</span>").join("")}
 ${btn("route", "Consultar ruta Renova", "outline")}</div>`;
}
function route() {
  return `<section class="center"><div class="line wraprow">${badge("Organización")} ${btn("new", icon("plus") + "Nuevo proyecto", "outline")}</div>
 ${!p ? heading("Ruta Renova", "Crea un proyecto para iniciar tu formación.") : heading(esc(p.name), "Completa la formación para solicitar el Sello Renova a Reciclando Sonrisas.")}
 ${
   !p
     ? ""
     : `<div class="box stack"><div class="line"><h2>Ruta Renova</h2><strong>${p.lessons.length} de 3 módulos</strong></div>
 <div class="track"><div style="width:${(p.lessons.length * 100) / 3}%"></div></div>
 ${lessons
   .map(
     (
       [t],
       i,
     ) => `<div class="line wraprow"><div class="row"><span class="round">${icon(["megaphone", "clipboard-list", "calculator"][i])}</span><h3>${t}</h3></div>
 ${p.lessons.includes(i) ? badge(icon("check") + "Completado") : btn("lesson:" + i, "Comenzar", "outline")}</div>`,
   )
   .join("")}</div>
 <div class="box stack"><div class="row">${icon("badge-check")}<h3>${p.sealed ? "Sello Renova otorgado" : "Habilitación por la fundación"}</h3></div>
 ${p.id ? btn("campaign", "Gestionar campaña y evidencias") : p.sealed ? btn("publish", "Crear campaña") : p.lessons.length === 3 ? btn("foundation", "Ir a Fundación para emitir sello") : "<p>El sello se habilita al terminar los módulos.</p>"}</div>`
 }
 </section>`;
}
function reviewCards() {
  return p.steps
    .map((s, i) => {
      if (s.released || !s.digest) return "";
      return `<section class="stack hint">
 <h3>Hito ${i + 1} · ${esc(s.title)}</h3>
 <p>Presupuesto bruto ${cop(s.amount)} COP · ${xlm(s.amount * 1000)}</p>
 ${proofInfo(s)}
 ${
   s.approved
     ? explorer(s.approved, "Aprobación confirmada") +
       btn("pay:" + i, "Tesorería · Liberar " + xlm(s.amount * 1000))
     : '<div class="row wraprow">' +
       btn("reject:" + i, "Pedir corrección", "outline") +
       btn("authorize:" + i, "Aprobar evidencia") +
       "</div>"
 }
 </section>`;
    })
    .join("");
}
function foundation() {
  if (!p) return route();
  const i = pending(),
    s = p.steps[i];
  return `<section class="center">${badge("Fundación · Panel de prueba")}
 ${heading("Reciclando Sonrisas", "Revisa la formación y las evidencias de " + esc(p.name) + ".")}
 <div class="box stack"><div class="line"><h3>${esc(p.name)}</h3>${badge(p.lessons.length + "/3 módulos")}</div>
 ${p.sealed ? '<span class="text">' + icon("badge-check") + " Sello Renova otorgado</span>" : p.lessons.length === 3 ? btn("seal", "Otorgar Sello Renova") : btn("route", "Revisar formación", "outline")}
 </div>${
   p.id
     ? `<div class="stack">
 <div class="box stack"><h3>${esc(p.title)}</h3>
 ${
   multi() && p.steps.some((x) => x.digest && !x.released)
     ? reviewCards()
     : s?.digest
       ? `<p>Hito ${i + 1} · ${esc(s.title)} · ${cop(s.amount)} COP</p>${proofInfo(s)}
 <div class="row wraprow">${btn("reject", "Pedir corrección", "outline")}${btn("approve", "Aprobar y liberar " + cop(s.amount))}</div>`
       : "<p>Sin evidencias pendientes de revisión.</p>" +
         btn("campaign", "Ver campaña", "outline")
 }</div>
 ${balance()}<h2>Registro de operaciones</h2>${historyView()}</div>`
     : p.sealed
       ? '<div class="box">' +
         btn("route", "Volver a la organización") +
         "</div>"
       : ""
 }</section>`;
}
function proofInfo(s) {
  return `<p class="hint">${esc(s.summary)}</p><small>Huella SHA-256 del archivo</small><code>${s.digest}</code>
 <div class="line wraprow"><a href="/proof/${s.digest}" download>Descargar archivo</a>${btn("compare", "Comprobar archivo", "text")}</div>`;
}
function render() {
  $("nav").innerHTML = [
    ["campaign", "Campaña", "heart"],
    ["route", "Ruta Renova", "graduation-cap"],
    ["foundation", "Fundación", "landmark"],
  ]
    .map(([id, t, n]) => btn(id, icon(n) + t, page === id ? "active" : ""))
    .join("");
  main.innerHTML = { campaign, route, foundation }[page]();
}
const field = (title, name, value = "", max = 65) =>
  `<label>${title}<input name="${name}" required maxlength="${max}" value="${esc(value)}"></label>`;
const num = (title, name, value, max = 10000000) =>
  `<label>${title}<input name="${name}" type="number" min="1" max="${max}" value="${value}" required></label>`;
const area = (title, name, value = "", max = 320) =>
  `<label>${title}<textarea name="${name}" required rows="3" maxlength="${max}">${esc(value)}</textarea></label>`;
function form(title, action, content, label) {
  modal(
    title,
    `<form class="stack" data-action="${action}">${content}<button class="btn">${label}</button></form>`,
  );
}
function milestone(s = {}) {
  return `<div class="hint stack budget">${field("Nombre del hito", "titleStep", s.title)}${num("Presupuesto en COP", "cost", s.amount || "")}${field("Entregable verificable", "deliverable", s.deliverable, 220)}${btn("remove", "Quitar hito", "text mini")}</div>`;
}
async function compare(hex) {
  const res = await fetch("/proof/" + hex);
  if (!res.ok) throw Error("No se encuentra el archivo.");
  const bytes = await crypto.subtle.digest("SHA-256", await res.arrayBuffer());
  return (
    Array.from(new Uint8Array(bytes), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join("") === hex
  );
}
async function perform(action, b) {
  const [a, k] = action.split(":"),
    i = Number(k);
  const s = p?.steps[Number.isInteger(i) ? i : pending()];
  switch (a) {
    case "close":
      dialog.close();
      break;
    case "campaign":
    case "route":
    case "foundation":
      goto(a);
      break;
    case "tab":
      tab = i;
      render();
      break;
    case "history":
      goto("campaign");
      tab = 1;
      render();
      $("#details").scrollIntoView();
      break;
    case "network":
      modal(
        "Stellar Testnet",
        "<p>Todos los movimientos usan XLM de prueba. Los valores en pesos son una escala ilustrativa fija de 1 XLM por 10.000 COP. No se mueve dinero real.</p><p>Este prototipo local permite alternar entre donante, organización y fundación. Las cuentas de demostración se firman en este servidor local. Trustless Work usa dos firmas distintas para aprobar y pagar.</p>",
      );
      break;
    case "projects":
      modal(
        "Mis proyectos",
        projects
          .map((x) =>
            btn(
              "pick:" + x.key,
              esc(x.title ? x.name + " · " + x.title : x.name) +
                (x.id ? "" : " · Formación"),
              "choice " + (p?.key === x.key ? "selected" : ""),
            ),
          )
          .join("") + btn("new", "Nuevo proyecto"),
      );
      break;
    case "pick":
      p = projects.find((x) => x.key === k);
      location.hash = p.key;
      goto(p.id ? "campaign" : "route");
      break;
    case "new":
      form(
        "Nuevo proyecto",
        "create",
        field("Nombre del colectivo", "name", "", 55) +
          "<small>Usa un nombre ficticio. Cada proyecto inicia su propia ruta de formación.</small>",
        "Iniciar formación",
      );
      break;
    case "lesson": {
      const [title, intro, q, answers] = lessons[i];
      form(
        title,
        action,
        `<p>${intro}</p><strong>${q}</strong>` +
          answers
            .map(
              (v, j) =>
                `<label class="choice"><input type="radio" required name="answer" value="${j}">${v}</label>`,
            )
            .join(""),
        "Validar respuesta",
      );
      break;
    }
    case "seal":
      await post({ action: a });
      notice("Sello otorgado. Ya puedes publicar.");
      break;
    case "sealInfo":
      modal("Sello Renova", profile());
      break;
    case "publish":
    case "sample": {
      const d = a === "sample" ? sample : { steps: [{}] };
      form(
        "Crear campaña",
        "publish",
        btn("sample", "Cargar ejemplo de tambores", "text") +
          field("Título", "title", d.title) +
          area("Historia", "story", d.story, 360) +
          num("Meta en COP", "goal", d.goal || "") +
          '<h3>Hitos de pago</h3><div class="stack" id="steps">' +
          d.steps.map(milestone).join("") +
          "</div>" +
          btn("add", icon("plus") + "Añadir hito", "outline") +
          "<small>Trustless Work Multi-Release V1 · Cada hito se aprueba y paga por separado. El contrato descuenta un 0,3 % al liberar fondos de prueba.</small>",
        "Publicar en Stellar Testnet",
      );
      break;
    }
    case "add":
      if ($("#steps").children.length < 8)
        $("#steps").insertAdjacentHTML("beforeend", milestone());
      break;
    case "remove":
      if ($("#steps").children.length > 1) b.closest(".budget").remove();
      break;
    case "donate": {
      const left = p.goal - p.raised;
      form(
        "Hacer un aporte",
        "donate",
        `<p>${multi() ? "Trustless Work protege tu aporte hasta la liberación por hito. Se descuenta un 0,3 % en cada pago." : "Tu aporte se guarda en el contrato hasta la aprobación de cada hito."}</p>
  <div class="row">${[25000, 50000, 100000]
    .filter((x) => x < left)
    .concat(left)
    .slice(-3)
    .map((x) =>
      btn("amount:" + x, x === left ? "Completar" : cop(x), "choice flex"),
    )
    .join("")}</div>
  ${num("Monto en COP", "amount", Math.min(50000, left), left)}
  <label>Cuenta de prueba<select name="source"><option value="donor">Donante verificado</option><option value="foundation">Fundación</option></select></label>
  <div class="hint"><b id="xlm"></b> · Stellar Testnet<br>1 XLM de prueba = 10.000 COP. Sin dinero real.</div>`,
        "Confirmar aporte de prueba",
      );
      const n = $("[name=amount]");
      n.oninput = () =>
        ($("#xlm").textContent = Number(n.value) / 10000 + " XLM");
      n.oninput();
      break;
    }
    case "amount":
      $("[name=amount]").value = i;
      $("[name=amount]").oninput();
      break;
    case "receipt": {
      const e = p.log[i];
      modal(
        "Certificado de donación",
        `<h3>Reciclando Sonrisas · Demo</h3><p>Se registró un aporte de prueba para ${esc(p.title)}.</p>
  <strong class="big">${cop(e.amount)} COP</strong><p>${e.amount / 10000} XLM de prueba · ${time(e.date)}</p><small>Transacción en Stellar Testnet</small><code>${e.hash}</code>${explorer(e.hash, "Ver en Stellar")}<small>Comprobante de demostración sin validez tributaria.</small>${btn("print", icon("printer") + "Imprimir o guardar PDF")}${btn("history", "Ver movimientos", "text")}`,
      );
      break;
    }
    case "print":
      window.print();
      break;
    case "evidence":
      form(
        "Subir evidencia",
        "submit:" + i,
        `<strong>${esc(s.title)} · ${cop(s.amount)}</strong><p>${esc(s.deliverable)}</p>
 ${area("Resumen público", "summary")}<label>Soporte anonimizado · Hasta 2 MB<input type="file" name="file" required accept=".pdf,.txt,.jpg,.png,.jpeg"></label>
 <small>Usa un soporte ficticio sin datos personales ni fotos de menores. El archivo y el resumen se guardan en este equipo. Solo su huella va a Stellar.</small>`,
        "Enviar a revisión",
      );
      break;
    case "proof":
      modal(
        "Evidencia del hito " + (i + 1),
        proofInfo(p.steps[i]) + btn("verify", "Verificar en Stellar"),
      );
      break;
    case "compare": {
      const digest = b.closest(".stack").querySelector("code").textContent;
      if (!(await compare(digest)))
        throw Error("La huella del archivo cambió.");
      b.textContent = "✓ Archivo íntegro";
      break;
    }
    case "authorize":
      modal(
        "Aprobar evidencia",
        `<p>Hito ${i + 1} · ${esc(s.title)}</p>
   <p>La aprobación de la fundación es irreversible. El dinero seguirá en custodia hasta la firma de tesorería.</p>
   ${btn("signApproval:" + i, "Confirmar aprobación")}`,
      );
      break;
    case "pay":
      modal(
        "Liberar pago",
        `<p>Hito ${i + 1} · ${esc(s.title)}</p>
   <div class="line">Salida del escrow <b>${xlm(s.amount * 1000)}</b></div>
   <div class="line">Comisión del 0,3 % <b>${xlm(s.amount * 3)}</b></div>
   <div class="line">Neto al colectivo <b>${xlm(s.amount * 997)}</b></div>
   ${btn("signPayment:" + i, "Firmar pago en Testnet")}`,
      );
      break;
    case "signApproval":
    case "signPayment": {
      if (!(await compare(s.digest)))
        throw Error("El archivo cambió. Operación bloqueada.");
      const approve = a === "signApproval";
      await post({
        action: approve ? "approve" : "release",
        index: i,
        digest: s.digest,
      });
      notice(
        approve
          ? "Aprobación confirmada. El saldo sigue en custodia."
          : "Pago confirmado por Stellar Testnet.",
      );
      break;
    }
    case "approve":
      modal(
        "Confirmar liberación",
        `<p>El contrato enviará ${s.amount / 10000} XLM de prueba a la cuenta de ${esc(p.name)} por el hito «${esc(s.title)}».</p>${btn("release", "Liberar " + cop(s.amount) + " COP")}`,
      );
      break;
    case "release":
      if (!(await compare(s.digest)))
        throw Error("El archivo cambió. Pago bloqueado.");
      await post({
        action: "review",
        approve: true,
        index: pending(),
        digest: s.digest,
      });
      notice("Pago confirmado en Stellar Testnet");
      break;
    case "reject":
      form(
        "Solicitar corrección",
        "reject:" + (multi() ? i : pending()),
        area("¿Qué debe corregir el colectivo?", "note", "", 200),
        "Devolver sin liberar fondos",
      );
      break;
    case "verify": {
      const { state, match } = await api("/check?key=" + p.key);
      modal(
        "Verificación en Stellar",
        `<div>${badge(match ? "✓ El registro coincide" : "Hay diferencias", match ? "" : "warm")}</div>
  <p>Lectura directa del contrato en Stellar Testnet. Se comparan la meta, los aportes, los pagos y las huellas de evidencia.</p>
  ${["Recaudado", "Liberado", "En custodia"].map((t, j) => `<div class="line">${t}<b>${[state.raised, state.paid, state.raised - state.paid][j] / 10000} XLM</b></div>`).join("")}
  ${multi() ? `<b>Trustless Work · Multi-Release V1</b>${state.steps.map((m, j) => `<div class="line">Hito ${j + 1} · ${xlm(m.amount * 1000)}${badge(m.released ? "Liberado" : m.approved ? "Aprobado" : m.digest ? "Con soporte" : "Pendiente")}</div>`).join("")}<small>Comisiones pagadas · ${xlm(state.feeStroops)}</small>` : `<small>${state.proofs.length === 1 ? "1 evidencia aprobada" : state.proofs.length + " evidencias aprobadas"} · ${state.pending ? "1 en revisión" : "0 pendientes"}</small>`}
  <code>${p.id}</code>${explorer(p.id, "Abrir contrato en el explorador", "contract")}`,
      );
      break;
    }
    case "share": {
      const message =
        p.title +
        " · " +
        cop(p.raised) +
        " de " +
        cop(p.goal) +
        " COP de prueba · https://stellar.expert/explorer/testnet/contract/" +
        p.id;
      await navigator.clipboard.writeText(message);
      notice("Resumen y enlace público del contrato copiados");
      break;
    }
  }
}
async function run(b, fn) {
  if (busy) return;
  busy = true;
  const original = b.innerHTML;
  const err = $("dialog .error");
  if (err) err.hidden = true;
  b.disabled = true;
  const slow = setTimeout(() => {
    b.textContent = "Consultando Stellar…";
  }, 480);
  try {
    await fn();
  } catch (e) {
    if (dialog.open && err) {
      err.textContent = e.message;
      err.hidden = false;
      err.scrollIntoView({ block: "nearest" });
    } else notice(e.message);
  } finally {
    clearTimeout(slow);
    if (b.textContent === "Consultando Stellar…") b.innerHTML = original;
    b.disabled = false;
    busy = false;
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-a]");
  if (b) run(b, () => perform(b.dataset.a, b));
});
dialog.oncancel = (e) => {
  if (busy) e.preventDefault();
};
dialog.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  run(e.submitter, async () => {
    const fd = new FormData(form),
      d = Object.fromEntries(fd);
    const [action, id] = form.dataset.action.split(":");
    if (action === "create") {
      await post({ action, name: d.name });
      goto("route");
    }
    if (action === "lesson") {
      await post({ action, id: Number(id), answer: Number(d.answer) });
      notice("Módulo completado");
    }
    if (action === "publish") {
      const steps = fd.getAll("cost").map((v, j) => ({
        title: fd.getAll("titleStep")[j],
        deliverable: fd.getAll("deliverable")[j],
        amount: Number(v),
      }));
      await post({
        action,
        title: d.title,
        story: d.story,
        goal: Number(d.goal),
        steps,
      });
      goto("campaign");
    }
    if (action === "donate") {
      await post({ action, amount: Number(d.amount), source: d.source });
      await perform("receipt:0");
    }
    if (action === "submit") {
      if (d.file.size > 2000000) throw Error("El archivo supera los 2 MB.");
      const file = await new Promise((ok, fail) => {
        const r = new FileReader();
        r.onload = () => ok(r.result.split(",")[1]);
        r.onerror = fail;
        r.readAsDataURL(d.file);
      });
      await post({ action, summary: d.summary, file, index: Number(id) });
      notice("Evidencia enviada a la fundación");
    }
    if (action === "reject") {
      await post({
        action: "review",
        approve: false,
        index: Number(id),
        digest: p.steps[Number(id)].digest,
        note: d.note,
      });
      notice("Corrección solicitada. El saldo sigue protegido.");
    }
  });
});
async function init() {
  const data = await api("/api");
  projects = data.projects;
  sample = data.sample;
  p =
    projects.find((x) => x.key === location.hash.slice(1)) ??
    projects.find((x) => x.provider === "trustless-work-v1") ??
    projects[0];
  goto(p?.id ? "campaign" : "route");
}
init().catch((e) => (main.textContent = e.message));

let workspace,
  orgViews = [];
import { portfolio, giftStatus } from "./panel.js";
import {
  payout,
  indicators,
  validatedImpact,
  impactTotals,
  categories,
  category,
  percent,
  donors,
  searchCatalog,
  contributions,
} from "./donor.js";
const showcase = document.documentElement.hasAttribute("data-showcase");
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
  `<svg aria-hidden="true"><use href="./icons.svg#${n}"></use></svg>`;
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
  ["Marketing digital"],
  ["Formulación de proyectos"],
  ["Contabilidad"],
];
let vision = false,
  aiDemo;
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
  clearTimeout(timer);
  $("#notice").hidden = true;
  dialog.innerHTML = `<div class="line"><h2 id="modalTitle">${t}</h2>${btn("close", icon("x"), "sq", 'aria-label="Cerrar"')}</div><div class="stack">${body}<p role="alert" class="error" hidden></p></div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function restore() {
  const [view, key] = location.hash.slice(1).split("/");
  const selected = projects.find((x) => x.key === (key || view));
  if (selected) p = selected;
  const valid = [
    ...(!showcase && selected?.org ? orgViews : []),
    "route",
    "foundation",
    "campaign",
    "manage",
    "explore",
    "impact",
  ].includes(view);
  goto(
    valid ? view : selected ? (selected.id ? "campaign" : "route") : "home",
    true,
  );
}
function goto(view, restoreOnly = false, panelPath = "") {
  page = ["campaign", "manage"].includes(view) && !p?.id ? "route" : view;
  tab = 0;
  const hash =
    page === "foundation"
      ? "#foundation" + (panelPath ? "/" + panelPath : "")
      : page === "home"
        ? ""
        : ["explore", "impact"].includes(page)
          ? "#" + page
          : "#" + page + "/" + (p?.key || "");
  if (!restoreOnly && hash !== location.hash)
    history.pushState(null, "", location.pathname + hash);
  dialog.close();
  render();
  main.focus({ preventScroll: true });
  scrollTo(0, 0);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    main.animate(
      [
        { opacity: 0.2, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" },
      ],
      250,
    );
}
async function api(url, options) {
  if (showcase) {
    if (options || url !== "/api")
      throw Error("Este recorrido utiliza una campaña ya ejecutada.");
    url = "./case.json";
  }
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
  if (data.action === "saveInstitution" && p.orgKey) {
    projects = (await api("/api")).projects;
    p = projects.find((x) => x.key === p.key);
  }

  dialog.close();
  render();
}
const pending = () => p.steps.findIndex((x) => !x.released);
const multi = () => p?.provider === "trustless-work-v1";
const unit = () => (p?.asset === "USDC" ? "USDC" : "XLM");
const xlm = (stroops) =>
  (stroops / 10000000).toLocaleString("es-CO", { maximumFractionDigits: 7 }) +
  " " +
  unit();
function netLine(gross) {
  if (!Number.isSafeInteger(gross) || gross <= 0 || gross > 10000000) return "";
  const { fee, net } = payout(gross);
  return "Comisión " + cop(fee) + " · Neto " + cop(net) + " COP";
}
function forecast(goal, planning = false) {
  if (!Number.isSafeInteger(goal) || goal <= 0 || goal > 10000000) return "";
  const { fee, net, grossForNet } = payout(goal);
  return (
    '<section class="netPlan stack"><b>Si se pagan todos los hitos</b><div class="line wraprow">Meta bruta<strong>' +
    cop(goal) +
    ' COP</strong></div><div class="line wraprow">Comisión del 0,3 %<strong>− ' +
    cop(fee) +
    '</strong></div><div class="line wraprow">Neto para la organización<strong>' +
    cop(net) +
    " COP</strong></div><small>La comisión se descuenta al pagar cada hito. Valores ilustrativos de Testnet. Las tarifas de red en XLM van por separado.</small>" +
    (planning
      ? "<small>" +
        (grossForNet <= 10000000
          ? "Para recibir al menos " +
            cop(goal) +
            " netos, ajusta la meta bruta a " +
            cop(grossForNet) +
            " y distribuye ese total entre los hitos."
          : "Para recibir esa cifra neta haría falta superar el tope de la demo.") +
        "</small>"
      : "") +
    "</section>"
  );
}
function twSummary() {
  const fee = p.steps.reduce(
    (total, s) => total + (s.released ? s.feeStroops : 0),
    0,
  );
  return `<div class="stack tw">
 <b>Trustless Work · Multi-Release V1</b>
 <div class="line">Neto recibido <strong>${cop((p.paid * 1000 - fee) / 1000)} COP · ${xlm(p.paid * 1000 - fee)}</strong></div>
 <div class="line">Comisión pagada (0,3 %) <strong>${cop(fee / 1000)} COP · ${xlm(fee)}</strong></div>
 <small>La comisión se descuenta del monto bruto de cada pago en Testnet.</small></div>`;
}
function step(s, i) {
  const ready = (multi() || i === pending()) && p.raised - p.paid >= s.amount;
  const state = s.released
    ? badge(icon("lock-keyhole-open") + "Liberado")
    : s.digest
      ? badge(s.approved ? "Aprobado" : "En revisión", "warm")
      : ready
        ? badge(
            icon("lock-keyhole-open") +
              (s.note ? "Por corregir" : "Listo para evidencia"),
            "warm",
          )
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
     ? `<div class="line wraprow">${btn("proof:" + i, icon("file-check-2") + "Consultar evidencia", "text")}${s.released ? explorer(s.released, "Ver pago") : badge(s.approved ? "Pendiente de pago" : "En revisión")}</div>`
     : ready
       ? page !== "manage"
         ? "<small>El colectivo ya puede presentar su evidencia.</small>"
         : btn("evidence:" + i, icon("upload") + "Subir evidencia", "outline")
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
 <div class="line wraprow">${e.hash ? explorer(e.hash, "Ver transacción") : ""}${e.donation ? btn("receipt:" + i, icon("receipt") + "Comprobante", "text mini") : ""}</div></div>`,
    )
    .join("");
}
function sealLink(project, admin = false) {
  if (!project.credential) return admin && project.sealed && !project.id
    ? btn("anchorSeal", "Registrar sello local en Stellar") : "";
  const link = '<a class="outline mini" target="_blank" rel="noopener" href="/sello?key=' +
    encodeURIComponent(project.key) + '">' + (project.credential.revoked ? "Consultar sello retirado" : "Verificar Sello Renova en Stellar ↗") + "</a>";
  return link + (admin && project.sealed && !project.id
    ? btn("revokeSeal", "Retirar sello antes de publicar", "outline") : "");
}
function auditLink(project) {
  if (!project.id) return "";
  const url = showcase ? "./auditoria-ensayo.html" : "/auditoria?key=" + encodeURIComponent(project.key);
  return `<a class="outline mini" href="${url}" target="_blank" rel="noopener noreferrer">${icon("scan-line")}Auditar movimientos en Stellar ↗</a>`;
}
function balance() {
  return `<aside class="balance"><div class="row"><span class="round">${icon("shield-check")}</span><h3>Fondos protegidos</h3></div>
 <p>${multi() ? "Cada hito se paga por separado. La fundación aprueba el soporte y tesorería firma el pago." : "El contrato en Stellar guarda cada aporte hasta que la fundación aprueba la evidencia."}</p>
 <div class="pool" role="img" aria-label="${percent(p.paid, p.goal)}% de la meta liberado, ${percent(p.raised - p.paid, p.goal)}% en custodia"><i style="width:${(100 * p.paid) / p.goal}%"></i><i style="width:${(100 * (p.raised - p.paid)) / p.goal}%"></i></div><div class="line"><span class="dot missing">Falta recaudar</span><strong>${cop(p.goal - p.raised)}</strong></div><div class="line">Recaudado<strong>${cop(p.raised)}</strong></div>
 <div class="line"><span class="dot paid">${multi() ? "Liberado bruto" : "Liberado"}</span><strong>${cop(p.paid)}</strong></div><hr>
 <div class="line"><b class="dot held">En custodia</b><strong>${cop(p.raised - p.paid)} COP</strong></div>
 ${multi() ? (p.paid < p.goal ? forecast(p.goal) : "") + (p.paid ? twSummary() : "") : ""}
 ${showcase ? "" : btn("verify", icon("scan-line") + "Consultar contrato", "outline")}
 ${sealLink(p)}${auditLink(p)}
 <a class="mini" style="justify-content:center" href="${showcase ? "./informe.html" : "/report?key=" + p.key}" download>${icon("download")}Descargar informe verificable</a>
 </aside>`;
}
function campaign() {
  if (!p?.id) return route();
  const pct =
    p.raised === p.goal
      ? 100
      : Math.min(99.99, +((100 * p.raised) / p.goal).toFixed(2));
  return `<div class="line wraprow intro">${page === "campaign" ? btn("impactSheet", icon("sprout") + "Ficha de impacto", "text") : btn("journey", icon("route") + "Cómo funciona", "text")}${page === "manage" ? btn("route", icon("arrow-left") + "Mi proyecto", "outline") : btn("explore", icon("arrow-left") + "Ver proyectos", "outline")}</div><section class="hero">
 <div class="art">${cover(p)}
 ${badge("<i></i>" + (p.raised === p.goal ? "Meta alcanzada" : "En recaudación"))}</div>
 <div class="heroText"><div class="meta">
 ${btn("sealInfo", icon("badge-check") + "Sello Renova", "pill")}
 <span>${icon("map-pin")}${esc(p.org?.town || "Barranquilla")}, CO</span></div>
 ${heading(esc(p.title), esc(p.story))}
 <div class="funding"><div class="line"><div class="money"><span class="big">${cop(p.raised)}</span><small>de ${cop(p.goal)} COP</small></div><b class="percent">${pct}%</b></div>
 <div class="track"><div style="width:${pct}%"></div></div>
 <div class="line"><small class="mini">${icon("users")}${p.log.filter((e) => e.donation).length} ${p.log.filter((e) => e.donation).length === 1 ? "aporte" : "aportes"}</small><small class="mini">${icon("shield-check")}${multi() ? "Trustless Work" : "Protegido por Stellar"}</small></div></div>
 <div class="row">${page === "manage" ? btn("details", icon("upload") + "Ver hitos y evidencias", "btn donate") : p.raised < p.goal ? btn("donate", icon("heart") + "Hacer un aporte", "btn donate") : btn("party", icon("party-popper") + "Celebrar meta", "btn donate")}
 ${btn("share", icon("share-2"), "sq share", 'aria-label="Compartir campaña" title="Compartir campaña"')}</div>
 </div></section>
 ${resultsCard(p, page === "manage" && !showcase)}${page === "campaign" ? milestones(p) + requests(false) : ""}<section class="grid" id="details"><div>
 <div class="tabs">${["Hitos y evidencias", "Movimientos", "Organización"].map((x, i) => btn("tab:" + i, x, i === tab ? "active" : "")).join("")}</div>
 <div class="stack pane">${[() => p.steps.map(step).join(""), historyView, profile][tab]()}</div>
 </div>${balance()}</section>`;
}
function profile() {
  return `<div class="box stack"><div class="line"><h2>${esc(p.name)}</h2>${badge(icon("badge-check") + "Sello Renova")}</div>
 ${bio()}<p>Reciclando Sonrisas habilitó al colectivo después de completar los tres módulos de formación.</p>
 ${lessons.map(([title]) => '<span class="row">' + icon("circle-check") + title + "</span>").join("")}
 ${page === "manage" ? btn("route", "Consultar ruta Renova", "outline") : ""}</div>`;
}
const files = {
  rut: ["RUT", "Registro Único Tributario de la organización."],
  camara: [
    "Cámara de Comercio",
    "Certificado de existencia y representación legal.",
  ],
  aval: [
    "Aval comunitario",
    "Carta de respaldo de una junta, escuela u otra entidad de tu comunidad.",
  ],
};
const localPin = document.documentElement.hasAttribute("data-invited")
  ? '<label><input type="checkbox" name="practice" required> Asumo el rol de Fundación en mi espacio de prueba.</label>'
  : '<label>Clave local de Fundación<input name="pin" type="password" required autocomplete="off"></label><small>En el equipo de la demo, consulta .local/revision.txt dentro del proyecto.</small>';
function identityForm(create) {
  const org = create ? {} : p.org || { name: p.name };
  form(
    create ? "Crea tu perfil" : "Edita tu perfil",
    create ? "create" : "identity",
    "<p>Presenta a tu colectivo. Esta información se verá en tu portafolio y en la campaña. Usa datos de ejemplo, sin información personal.</p>" +
      field("Nombre de la organización", "name", org.name, 55) +
      field("Municipio o localidad", "town", org.town) +
      '<label>Línea de trabajo<select name="line" required><option value="">Elige la más cercana</option>' +
      [
        "Conservación",
        "Economía circular",
        "Turismo sostenible",
        "Desarrollo territorial",
      ]
        .map((x) => `<option ${x === org.line ? "selected" : ""}>${x}</option>`)
        .join("") +
      "</select></label>" +
      area(
        "¿Qué hacen y para quién? · mínimo 20 caracteres",
        "mission",
        org.mission,
        360,
      ) +
      area(
        "Una experiencia que los represente · mínimo 12 caracteres",
        "experience",
        org.experience,
        240,
      ),
    create ? "Crear perfil y continuar" : "Guardar perfil",
  );
}
function bio() {
  return p.org
    ? `<p class="row">${icon("map-pin")}${esc(p.org.town)} · ${esc(p.org.line)}</p><p>${esc(p.org.mission)}</p><b>Trayectoria</b><p>${esc(p.org.experience)}</p>`
    : "";
}
function outlinePlan() {
  const q = p.plan;
  return q
    ? `<h3>${esc(q.title)}</h3><p>${esc(q.story)}</p>${!p.id || multi() ? forecast(q.goal) : "<strong>Meta · " + cop(q.goal) + " COP</strong>"}${q.targets ? "<h3>Metas de impacto</h3>" + metricCards(q.targets) : ""}${q.steps.map((s, i) => `<div class="hint"><b>${i + 1}. ${esc(s.title)} · ${cop(s.amount)}</b><p>${esc(s.deliverable)}</p>${!p.id || multi() ? "<small>" + netLine(s.amount) + "</small>" : ""}</div>`).join("")}`
    : "";
}
function documents(admin = false) {
  if (showcase)
    return `<section class="box stack"><h2>Documentos del ensayo</h2>${Object.entries(
      files,
    )
      .map(
        ([key, [name]]) =>
          `<a href="./Ensayo-${key}.pdf" target="_blank" rel="noopener">${name} · PDF ficticio ↗</a>`,
      )
      .join("")}</section>`;
  const count = Object.keys(p.docs || {}).length;
  return `<section id="orgDocs" class="box stack paper"><div class="line wraprow"><h2>Documentos</h2>${badge(count + " de 3")}</div>
 <small>Solo para revisión de la Fundación. Usa archivos ficticios sin datos personales. PDF, JPG o PNG de hasta 2 MB por archivo.</small>
 ${Object.entries(files)
   .map(([key, [title, help]]) => {
     const d = p.docs?.[key];
     return `<div class="doc"><span class="round">${icon(d ? "file-check-2" : "file-text")}</span><div><h3>${title}</h3><small>${d ? `Recibido · ${d.ext.toUpperCase()} · ${Math.ceil(d.size / 1000)} KB · ${time(d.date)}` : help}</small></div>
 ${admin ? (d ? btn("downloadDoc:" + key, "Descargar", "outline") : "") : !p.requested && !p.sealed ? btn("document:" + key, d ? "Reemplazar" : "Cargar", d ? "text" : "outline") : ""}</div>`;
   })
   .join("")}</section>`;
}
function aiPreview() {
  const { coach, result, mismatch } = aiDemo;
  return `<section class="box stack"><div class="line wraprow"><h2>Prueba de Gemini</h2>${btn("showCoach", "Ir al Coach", "outline")}</div>
 <p>Resultados guardados del ensayo con Música circular. Abrir esta vista no consume cuota ni genera pagos.</p>
 <h3>Coach Renova IA</h3>
 ${coach.modules.map((m, i) => `<div class="line wraprow">${lessons[i][0]}${badge(m.score + "/100")}</div>`).join("")}
 <h3>Semáforo de evidencias</h3><p>La misma factura ficticia de $250.000 se comparó con dos presupuestos para un parlante portátil.</p>
 ${[result, mismatch].map((r, i) => `<div class="signal ${r.level} stack"><div class="line wraprow"><b>Presupuesto ${cop(i ? 350000 : 250000)}</b><strong><span></span>${{ green: "Coherente", yellow: "Revisar", red: "Inconsistente" }[r.level]} · ${r.score}/100</strong></div><p>${[...r.alerts, ...r.good].map(esc).join(" · ")}</p></div>`).join("")}
 <small>Gemini recomienda. La Fundación revisa y Tesorería firma el pago.</small></section>`;
}
function office() {
  return workspace({
    p,
    projects,
    page,
    btn,
    icon,
    esc,
    cop,
    badge,
    form,
    field,
    num,
    area,
    post,
    goto,
    notice,
    select: (key) => {
      p = projects.find((x) => x.key === key);
    },
    metricCards,
  });
}
function route() {
  if (showcase)
    return `<section class="center school"><div class="eyebrow">Organización · Expediente de prueba</div><h1>${esc(p.name)}</h1><div class="box stack">${badge("Sello Renova otorgado")}${bio()}${outlinePlan()}${btn("jury", "Probar el recorrido")}${btn("manage", "Explorar entregas y pagos", "outline")}</div>${classroom()}${documents(true)}</section>`;
  const top = `<div class="line wraprow"><div class="eyebrow">${icon("sprout")} Organización</div>${btn("new", icon("plus") + (p ? "Otro perfil" : "Crear perfil"), "outline")}</div>`;
  if (!p)
    return `<section class="center">${top}${heading("Tu camino en Renova", "Crea el perfil de tu organización para preparar tu primer proyecto.")}</section>`;
  if (p.id)
    return `<section class="center school"><div class="line wraprow"><span class="eyebrow">${icon("sprout")} ${esc(p.name)}</span>${btn("projects", "Cambiar proyecto", "text")}</div>
 ${communityBanner("route", p.title, "Tu campaña está publicada. Revisa las entregas y comparte los resultados de tu comunidad.", btn("manage", "Gestionar campaña y evidencias " + icon("arrow-right")))}
 <div class="orgActions">${workspace && p.org ? btn("finance", icon("chart-column") + " Consultar finanzas", "outline") + btn("addProject", icon("plus") + " Nuevo proyecto", "outline") : btn("new", "Crear perfil", "outline")}</div>
 ${resultsCard(p, true)}${p.learning && kit ? comparison(p.learning) : ""}</section>`;
  const locked = p.requested || p.sealed,
    done = Object.keys(p.docs || {}).length;
  const ready = p.org && p.plan && done === 3 && p.lessons.length === 3;
  const total =
    Number(!!p.org) + Number(!!p.plan) + done + (p.work ? p.lessons.length : 0);
  const next = !p.org
    ? ["identity", "Completar mi perfil"]
    : canDiagnose()
      ? ["diagnose", "Descubrir mi ruta"]
      : canFinish()
        ? ["finishSchool", "Medir mi aprendizaje"]
        : !p.plan
          ? ["publish", "Preparar mi proyecto"]
          : p.lessons.length < 3
            ? [
                "lesson:" + routeOrder().find((i) => !p.work?.[i]),
                "Continuar en la Escuela",
              ]
            : done < 3
              ? [
                  "document:" + Object.keys(files).find((k) => !p.docs?.[k]),
                  "Cargar " +
                    files[Object.keys(files).find((k) => !p.docs?.[k])][0],
                ]
              : ["requestSeal", "Solicitar Sello Renova"];
  return `<section class="center school">${top}${aiDemo ? aiPreview() : ""}
 <section class="welcomeOrg stack"><div class="line wraprow">${badge(p.sealed ? "Sello Renova otorgado" : p.requested ? "Solicitud en revisión" : "Tu ruta al Sello Renova")}<strong>${total} de 8 pasos</strong></div>
 <h1>${esc(p.name)}</h1><div class="track"><div style="width:${total * 12.5}%"></div></div>
 ${p.feedback && !locked ? `<p class="hint">La fundación pide ajustar tu solicitud. ${esc(p.feedback)}</p>` : ""}
 ${p.requested ? "<p>Reciclando Sonrisas revisará tu expediente. Podrás publicar cuando recibas el sello.</p>" : p.sealed ? btn("launch", "Revisar y publicar en Testnet") : btn(next[0], next[1] + icon("arrow-right"))}
 </section>
 <div class="routeJumps">${[
   ["orgProfile", "Perfil", "users-round"],
   ["orgPlan", "Plan", "clipboard-list"],
   ["school", "Escuela", "graduation-cap"],
   ["orgDocs", "Documentos", "file-text"],
   ["orgSeal", "Sello", "badge-check"],
 ]
   .map(([id, label, symbol]) =>
     btn("jump:" + id, icon(symbol) + label, "jumpBtn"),
   )
   .join("")}</div>
 <div class="box stack" id="orgProfile"><div class="line wraprow"><h2>Mi perfil</h2>${!locked ? btn("identity", p.org ? "Editar" : "Completar", "text") : ""}</div>${bio()}${p.org ? btn("portfolio", icon("download") + "Ver portafolio", "outline") : ""}</div>
 <div class="box stack" id="orgPlan"><div class="line wraprow"><h2>Plan de campaña</h2>${!locked ? btn("publish", p.plan ? "Editar plan" : "Crear plan", "text") : ""}</div>${p.plan ? `<details class="planPreview"><summary>${esc(p.plan.title)} · ${cop(p.plan.goal)} COP</summary><div class="stack">${outlinePlan()}</div></details>` : "<p>Define qué cambiará en tu comunidad y cuánto cuesta cada entrega.</p>"}</div>
 ${classroom()}${documents()}
 <section id="orgSeal" class="box stack"><h2>${icon("badge-check")} Sello Renova</h2><p>${p.sealed ? "Reciclando Sonrisas aprobó tu solicitud." : p.requested ? "Tu perfil y tu plan están protegidos durante la revisión." : "Completa tu perfil, el plan, las tres prácticas y los tres documentos. La fundación revisará tu solicitud."}</p>${sealLink(p)}${!locked && ready ? btn("requestSeal", "Solicitar revisión") : ""}</section></section>`;
}
function application() {
  if (!p.requested)
    return `<div class="box stack"><h3>${esc(p.name)}</h3><p>${p.feedback ? "Correcciones solicitadas" : "Esperando la solicitud de la organización."}</p></div>`;
  return `<div class="box stack"><div class="line wraprow"><h2>Solicitud de sello</h2>${btn("jump:sealDecision", "Ir a la decisión", "outline mini")}</div>${bio()}${outlinePlan()}${classroom()}</div>${documents(true)}
 <div id="sealDecision" class="box stack"><p>Revisa la identidad, el respaldo comunitario y los ejercicios antes de decidir. Recibir un archivo no acredita su autenticidad.</p>
 ${btn("returnSeal", "Pedir correcciones", "outline")}${btn("seal", "Otorgar Sello Renova")}</div>`;
}
function classroom() {
  const q = p.plan;
  return `<section class="box stack schoolbox" id="school"><div class="line wraprow"><h2>Escuela Renova</h2>${badge((p.work ? p.lessons.length : 0) + " de 3")}</div>
 <p>${q ? "Practica con " + esc(q.title) + ". Tus respuestas acompañarán la solicitud de sello." : "Guarda tu plan para empezar las tres prácticas con tu propio presupuesto."}</p>
 ${learningSummary()}
 ${routeOrder()
   .map((i, position) => {
     const intro = [
       "Invita a tu comunidad",
       "Convierte un hito en una entrega verificable",
       "Aprende a calcular el saldo protegido",
     ][i];
     const w = p.work?.[i];
     return `<div class="practice stack"><div class="line wraprow"><h3>${icon(["megaphone", "clipboard-list", "calculator"][i])} ${p.learning ? position + 1 + ". " : ""}${lessons[i][0]}</h3>
 ${page === "route" && q && !p.sealed && !p.requested ? btn("lesson:" + i, w ? "Mejorar" : "Practicar", "outline") : badge(w ? "Completado" : "Pendiente")}</div>
 <p>${w ? (i === 0 ? esc(w.audience) + " · " + esc(w.message) : i === 1 ? esc(q.steps[w.step].title) + " · " + esc(w.proof) : cop(w.balance) + " en custodia · " + esc(w.record)) : intro}</p>${p.learning ? '<small class="practiceTip">' + esc(p.learning.route.tips[i]) + "</small>" : ""}</div>`;
   })
   .join("")}${coachCard()}</section>`;
}
function exercise(i) {
  const q = p.plan,
    w = p.work?.[i] || {},
    first = q.steps[0];
  const context = `<div class="hint"><b>${esc(q.title)} · ${cop(q.goal)}</b><p>${esc(q.story)}</p></div>`;
  const tasks = [
    "<p>Una buena invitación explica qué cambia, para quién y cómo ayudar. Evita nombres o fotos de menores.</p>" +
      field("¿A quién quieres llegar?", "audience", w.audience, 75) +
      area(
        "Escribe tu invitación · mínimo 30 caracteres",
        "message",
        w.message,
        280,
      ) +
      '<output class="hint" id="preview"></output>',
    '<p>Una entrega se puede comprobar. Elige un hito y describe qué prueba mostrarías y cómo se revisaría.</p><label>Tu hito<select name="step">' +
      q.steps
        .map(
          (s, j) =>
            `<option value="${j}" ${j === w.step ? "selected" : ""}>${esc(s.title)} · ${cop(s.amount)}</option>`,
        )
        .join("") +
      '</select></label><output class="hint" id="target"></output>' +
      area(
        "¿Qué soporte presentarías y qué debería demostrar? · mínimo 20 caracteres",
        "proof",
        w.proof,
        240,
      ),
    `<p>Imagina que alcanzaste tu meta completa. Tesorería libera únicamente el primer pago bruto por <b>${esc(first.title)} (${cop(first.amount)})</b>. El resto sigue en custodia.</p>
 <label>¿Cuánto queda protegido en COP?<input name="balance" type="number" min="0" step="1" required value="${w.balance ?? ""}"></label><output class="hint" id="math" aria-live="polite"></output>` +
      area(
        "¿Cómo registrarías ese pago y su soporte? · mínimo 12 caracteres",
        "record",
        w.record,
        200,
      ),
  ];
  form(
    lessons[i][0],
    "lesson:" + i,
    context +
      (p.learning
        ? '<p class="practiceTip">' + esc(p.learning.route.tips[i]) + "</p>"
        : "") +
      tasks[i],
    "Guardar práctica",
  );
  const f = $("dialog form");
  f.oninput = () => {
    if (i === 0)
      $("#preview").textContent =
        "Vista previa · " +
        (f.elements.message.value || "Tu invitación aparecerá aquí");
    if (i === 1)
      $("#target").textContent =
        "Entregable acordado · " + q.steps[f.elements.step.value].deliverable;
    if (i === 2)
      $("#math").textContent =
        f.elements.balance.value === ""
          ? "Pista · Saldo = meta − pago bruto"
          : Number(f.elements.balance.value) === q.goal - first.amount
            ? "¡Correcto! Ese saldo sigue protegido."
            : "Vuelve a intentarlo. Resta " +
              cop(first.amount) +
              " a " +
              cop(q.goal) +
              ".";
  };
  f.oninput();
}
const areas = {
  summary: ["Resumen", "layout-dashboard"],
  orgs: ["Organizaciones", "users-round"],
  campaigns: ["Campañas", "megaphone"],
  gifts: ["Donaciones", "heart"],
  ...(!showcase ? { certificates: ["Certificados", "file-check-2"] } : {}),
  ...(!showcase ? { results: ["Impacto", "sprout"] } : {}),
  proofs: ["Evidencias", "file-check-2"],
  payments: ["Pagos", "landmark"],
};
const panelLink = (row) =>
  [row.area, row.project.key, row.ref].filter(Boolean).join("/");
function panelRow(r, task = false) {
  const x = r.project,
    d = r.detail;
  const subtitle =
    r.area === "campaigns"
      ? x.name + " · " + percent(x.raised, x.goal) + "% de la meta"
      : r.area === "orgs"
        ? d
        : x.title +
          " · " +
          x.name +
          " · " +
          (r.area === "results"
            ? time(d.sent)
            : r.area === "certificates"
              ? d.certificate.number || time(d.certificate.requested)
              : r.area === "gifts"
                ? time(d.date)
                : "Hito " + (Number(r.ref) + 1));
  const amount = r.area === "campaigns" ? x.raised : d?.amount;
  return btn(
    "panel:" + panelLink(r),
    `<span class="round">${icon(areas[r.area][1])}</span>
 <span class="recordText">${task ? `<small>${r.task}</small>` : ""}<strong>${esc(r.title)}</strong><small>${esc(subtitle)}</small></span>
 <span class="recordMeta">${amount != null ? cop(amount) : ""}${task ? "" : badge(esc(r.status), r.task ? "warm" : "")}</span>${icon("chevron-right")}`,
    "record",
    `data-state="${esc(r.status)}"`,
  );
}
function dashboardSummary({ sections, tasks, raised, paid, held, review }) {
  const stats = [
    ["Recaudado", raised, "Aportes confirmados", "heart", "gifts"],
    ["En custodia", held, "En espera de pago", "shield-check", "campaigns"],
    ["Pagado bruto", paid, "Incluye comisiones", "landmark", "payments"],
    ["Por revisar", review, "Fuera del recaudo", "clock-3", "gifts"],
  ];
  const active = sections.campaigns.filter((r) => r.status === "En recaudo");
  return `<div class="stats">${stats.map(([label, value, hint, symbol, area]) => btn("panel:" + area, `<span>${icon(symbol)} ${label}</span><strong>${cop(value)}</strong><span>${hint}</span>`, "metric")).join("")}</div>
 <div class="deskGrid"><section class="box stack" id="queue"><div class="line"><h2>Por atender</h2>${badge(tasks.length === 1 ? "1 pendiente" : tasks.length + " pendientes", "warm")}</div>
 ${tasks.map((r) => panelRow(r, true)).join("") || "<p>Estás al día. Aquí aparecerán las próximas revisiones y firmas.</p>"}
 </section><section class="box stack"><div class="line"><h2>Campañas</h2>${btn("panel:campaigns", "Ver todas", "text mini")}</div>
 <small>${active.length} en recaudo · ${sections.campaigns.length} publicadas</small>
 ${
   active
     .slice()
     .sort(
       (a, b) =>
         b.project.raised / b.project.goal - a.project.raised / a.project.goal,
     )
     .slice(0, 4)
     .map(
       (r) =>
         `<button class="meterLink" data-a="panel:${panelLink(r)}"><span class="line"><span>${esc(r.title)}<small style="display:block;font-weight:500">${esc(r.project.name)}</small></span><b>${percent(r.project.raised, r.project.goal)}%</b></span><progress value="${r.project.raised}" max="${r.project.goal}"></progress></button>`,
     )
     .join("") || "<p>Sin campañas en recaudo.</p>"
 }</section></div>
 ${outcomeSummary()}<section class="box stack"><div class="line"><h2>Últimos aportes confirmados</h2>${btn("panel:gifts", "Ver todos", "text mini")}</div>
 ${
   sections.gifts
     .filter((r) => r.status === "Confirmado")
     .slice(0, 3)
     .map((r) => panelRow(r))
     .join("") || "<p>Aún no se han recibido aportes.</p>"
 }</section>`;
}
const recordCount = (n) => (n === 1 ? "1 registro" : n + " registros");
function panelList(area, rows) {
  const states = [...new Set(rows.map((r) => r.status))];
  return `<section class="box stack"><div class="line wraprow"><h2>${areas[area][0]}</h2>
 <div class="panelFilters"><input id="panelQuery" type="search" placeholder="Buscar en ${areas[area][0].toLowerCase()}" aria-label="Buscar registros">
 <select id="panelState" aria-label="Filtrar por estado"><option value="">Todos los estados</option>${states.map((s) => `<option>${esc(s)}</option>`).join("")}</select></div></div>
 <small id="matches" aria-live="polite">${rows.length ? recordCount(rows.length) : "Todavía no hay registros en esta sección."}</small>
 ${rows.map((r) => panelRow(r)).join("")}</section>`;
}
main.addEventListener("input", (e) => {
  if (!e.target.matches("#panelQuery,#panelState")) return;
  const norm = (s) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
  const term = norm($("#panelQuery").value),
    status = $("#panelState").value;
  let count = 0;
  for (const row of main.querySelectorAll(".record")) {
    row.hidden =
      !!(status && row.dataset.state !== status) ||
      !norm(row.textContent).includes(term);
    if (!row.hidden) count++;
  }
  $("#matches").textContent = count
    ? recordCount(count)
    : "Sin coincidencias. Prueba con otro nombre o estado.";
});
function detailBody(r) {
  const s = r.detail,
    i = Number(r.ref);
  switch (r.area) {
    case "orgs":
      if (p.requested && !p.sealed) return application();
      return `<section class="box stack">${bio()}${sealLink(p, true)}${p.feedback ? "<p>" + esc(p.feedback) + "</p>" : ""}${p.id ? btn("panel:campaigns/" + p.key, "Ver campaña") : outlinePlan() || "<p>Sin plan publicado.</p>"}</section>${p.org ? documents(true) : ""}${(p.work || p.learning) && p.plan ? classroom() : ""}`;
    case "campaigns":
      return `<div class="box stack"><p>${esc(p.story)}</p>${milestones(p)}${btn("panel:orgs/" + p.key, esc(p.name) + " · Ver organización", "text")}</div>${balance()}<h2>Hitos y entregables</h2>${p.steps.map((h, j) => `<section class="box stack"><h3>${j + 1}. ${esc(h.title)} · ${cop(h.amount)}</h3><p>${esc(h.deliverable)}</p>${h.digest || h.note ? btn("panel:proofs/" + p.key + "/" + j, "Ver evidencia", "outline") : badge("Sin evidencia", "gray")}</section>`).join("")}<h2>Operaciones</h2>${historyView()}`;
    case "results":
      return resultReview(p, s);
    case "certificates": {
      const c = s.certificate;
      const event = p.log.find((e) => e.donation && e.hash === s.hash);
      return (
        '<section class="box stack"><h3>Solicitud de certificado</h3><p>Solicitado el ' +
        time(c.requested) +
        " · Bogotá</p><strong>" +
        cop(s.amount) +
        " COP de prueba · " +
        xlm(s.amount * 1000) +
        "</strong><p>Depósito del " +
        time(event.date) +
        "</p><code>" +
        esc(s.hash) +
        "</code>" +
        explorer(s.hash, "Contrastar depósito en Stellar") +
        c.history
          .map(
            (item) =>
              '<p class="hint">Devuelto el ' +
              time(item.reviewed) +
              " · " +
              esc(item.reason) +
              "</p>",
          )
          .join("") +
        (c.status === "Pendiente"
          ? "<small>Comprueba el titular, monto y referencia antes de emitir. Esta acción no mueve fondos.</small>" +
            btn("issue:" + s.id, "Revisar y emitir") +
            btn(
              "returnCertificate:" + s.id,
              "Devolver con observaciones",
              "outline",
            )
          : c.status === "Emitido"
            ? certificateAction(p, s)
            : "<p>Esperando una nueva solicitud del donante.</p>") +
        "</section>"
      );
    }
    case "gifts": {
      const confirmed = r.status === "Confirmado";
      const req = confirmed
        ? p.requests?.find((x) => x.hash && x.hash === s.hash)
        : s;
      return `<div class="box stack"><h3>${cop(s.amount)} COP</h3>${req ? card(req) : time(s.date)}
 ${confirmed ? btn("receipt:" + p.log.indexOf(s), "Ver comprobante") : r.status === "Pendiente" ? "<p>Revisa las alertas de prueba y registra el motivo de tu decisión. El donante confirma el envío después de la autorización.</p>" + btn("reviewGift:" + s.id, "Revisar aporte") : r.status === "Por conciliar" ? "<p>Comprueba el saldo y el historial antes de reintentar el aporte.</p>" + btn("verify", "Verificar saldo en Stellar") : ""}</div>`;
    }
    default: {
      const pay = "panel:payments/" + p.key + "/" + i;
      return `<section class="box stack"><h3>Hito ${i + 1} · ${cop(s.amount)} COP</h3><p>${esc(s.deliverable)}</p>
 ${s.digest ? signal(s) + proofInfo(s) : "<p>Corrección solicitada · " + esc(s.note) + "</p>"}
 ${s.approved ? explorer(s.approved, "Aprobación confirmada") : ""}
 ${
   s.released
     ? explorer(s.released, "Ver pago en Stellar") +
       (multi()
         ? `<p>Neto al colectivo · ${xlm(s.amount * 1000 - s.feeStroops)} · Comisión ${xlm(s.feeStroops)}</p>`
         : "")
     : s.approved
       ? r.area === "payments"
         ? btn("pay:" + i, "Tesorería · Revisar pago")
         : btn(pay, "Ir a firma de Tesorería")
       : s.digest
         ? btn("reject:" + i, "Pedir corrección", "outline") +
           (multi()
             ? btn("authorize:" + i, "Aprobar evidencia")
             : btn("approve", "Aprobar y liberar " + cop(s.amount)))
         : ""
 }</section>${balance()}`;
    }
  }
}
// Mismo paisaje del Atlántico y acentos de color para los tres perfiles.
function communityBanner(role, title, description, action = "") {
  const item = rolesUI[role];
  return `<section class="communityBanner">
 <div><div class="eyebrow">${icon(item.symbol)} Renova Ritmo · ${item.title}</div>
 <h1>${esc(title)}</h1><p>${esc(description)}</p>${action}</div>
 <svg class="hills" viewBox="0 0 400 178" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
 <circle cx="267" cy="82" r="53" fill="#ffca59"/>
 <path fill="#91d6ad" d="M0 178C110 165 112 56 255 107Q336 142 400 57V178"/>
 <path fill="#4fb487" d="M80 178Q155 94 238 137Q317 86 400 100V178"/>
 <path fill="#228063" d="M75 178Q160 121 271 156Q337 119 400 126V178"/>
 <path fill="#075640" d="M190 178Q267 145 328 164Q355 140 400 135V178"/>
 <g stroke="#115640" stroke-width="3" fill="none"><path d="M110 71q10-7 20 3q9-12 21-6m14-22q8-6 16 3q7-10 16-5"/></g>
 <g stroke="#13523c" stroke-width="4"><path d="M336 153V67m0 38l17-18m-17 34l-20-20"/></g>
 <g fill="#146747"><path d="M336 80Q300 65 313 32Q351 42 336 80M336 99Q341 61 379 65Q373 100 336 99M330 115Q293 116 293 82Q332 80 330 115"/></g>
 </svg></section>`;
}
function panelSelector(data, area) {
  const options = Object.entries(areas).map(([id, [label]]) => {
    const count = data.tasks.filter((x) => x.area === id).length;
    return `<option value="${id}" ${id === area ? "selected" : ""}>${label}${count ? " · " + count + " por atender" : ""}</option>`;
  });
  return (
    '<label class="panelSelect">Sección del panel<select id="panelSection">' +
    options.join("") +
    "</select></label>"
  );
}
main.addEventListener("change", (e) => {
  if (e.target.id === "panelSection") goto("foundation", false, e.target.value);
});
function foundation() {
  const data = portfolio(projects);
  let [, area, key, ref = ""] = location.hash.split("/");
  if (projects.some((x) => x.key === area)) {
    key = area;
    area = projects.find((x) => x.key === key).id ? "campaigns" : "orgs";
  }
  if (!Object.hasOwn(areas, area)) area = "summary";
  const rows = data.sections[area];
  const record = rows?.find((r) => r.project.key === key && r.ref === ref);
  if (record) p = record.project;
  const n = data.tasks.length;
  const head =
    area === "summary"
      ? communityBanner(
          "foundation",
          "Panel de la Fundación",
          n
            ? (n === 1
                ? "Tienes una tarea pendiente."
                : "Tienes " + n + " tareas pendientes.") +
                " Revisa primero las solicitudes del equipo."
            : "Estás al día. Consulta campañas, pagos y resultados.",
          btn("syncPanel", icon("refresh-cw") + " Actualizar", "outline mini"),
        )
      : '<div class="line wraprow"><div class="eyebrow">' +
        icon(areas[area][1]) +
        " Fundación · " +
        areas[area][0] +
        "</div>" +
        btn("syncPanel", icon("refresh-cw") + " Actualizar", "outline mini") +
        "</div>";
  return `<section class="desk stack">${head}${panelSelector(data, area)}
  <div class="deskNav">${Object.entries(areas)
    .map(([id, [label, symbol]]) => {
      const count = data.tasks.filter((r) => r.area === id).length;
      return btn(
        "panel:" + id,
        icon(symbol) + label + (count ? `<b>${count}</b>` : ""),
        "deskTab",
        id === area ? 'aria-current="page"' : "",
      );
    })
    .join("")}</div>
 ${area === "summary" ? dashboardSummary(data) : record ? `<div class="deskDetail stack"><div class="line wraprow">${btn("panel:" + area, icon("arrow-left") + areas[area][0], "text")}${badge(esc(record.status), record.task ? "warm" : "")}</div><h2>${esc(record.title)}</h2>${!["campaigns", "orgs"].includes(area) ? btn("panel:campaigns/" + p.key, esc(p.title) + " · " + esc(p.name), "text") : ""}${detailBody(record)}</div>` : panelList(area, rows)}</section>`;
}
function proofInfo(s) {
  return `<p class="hint">${esc(s.summary)}</p><small>Huella SHA-256 del archivo</small><code>${s.digest}</code>
 <div class="line wraprow"><a href="${proofUrl(s.digest)}" download>Descargar archivo</a>${btn("compare", "Comprobar archivo", "text")}</div>`;
}
const rolesUI = {
  route: {
    title: "Organización",
    symbol: "sprout",
    detail: "Preparar proyectos y rendir cuentas",
  },
  explore: {
    title: "Donante",
    symbol: "heart",
    detail: "Apoyar una causa y seguir su impacto",
  },
  foundation: {
    title: "Fundación",
    symbol: "landmark",
    detail: "Revisar solicitudes, entregas y pagos",
  },
};
let orgSelection;
function roleOf(view) {
  if (view === "home" || view === "foundation") return view;
  return ["impact", "campaign", "explore"].includes(view) ? "explore" : "route";
}
function chooseRole() {
  const current = roleOf(page);
  modal(
    "Cambiar de perfil",
    '<div class="roleMenu">' +
      Object.entries(rolesUI)
        .map(([key, r]) =>
          btn(
            "switch:" + key,
            `<span class="token">${icon(r.symbol)}</span><span><b>${r.title}</b><small>${r.detail}</small></span>${icon(current === key ? "check" : "chevron-right")}`,
            "rolePick",
            current === key ? 'aria-current="true"' : "",
          ),
        )
        .join("") +
      "</div>" +
      btn("home", icon("house") + " Volver al inicio", "text"),
  );
}
async function switchRole(key) {
  if (!Object.hasOwn(rolesUI, key)) return;
  const previous = p?.key;
  projects = (await api("/api")).projects;
  const active = projects.find((x) => x.key === previous);
  if (key === "route")
    p =
      projects.find((x) => x.key === orgSelection) ||
      active ||
      projects.find((x) => x.org) ||
      projects[0];
  else p = active || projects[0];
  if (key === "explore")
    Object.assign(filters, { line: "", status: "", query: "" });
  goto(key);
}
function headerNav() {
  const role = roleOf(page),
    identity = rolesUI[role];
  document.body.dataset.role = role;
  if (role === "route" && p) orgSelection = p.key;
  const picker = $(".profiles");
  picker.innerHTML = identity
    ? icon(identity.symbol) + identity.title + icon("chevron-down")
    : icon("users-round") + "Elegir perfil";
  picker.setAttribute(
    "aria-label",
    identity ? "Cambiar perfil · " + identity.title : "Elegir perfil",
  );
  const projectsBtn = $(".tools [data-a=projects]");
  projectsBtn.hidden = role !== "route" || projects.length < 2;
  const nav =
    role === "home"
      ? [
          ["home", "Inicio"],
          ["explore", "Proyectos"],
          ["jury", "Demo jurado"],
        ]
      : role === "explore"
        ? [
            ["explore", "Proyectos"],
            ["impact", "Mi impacto"],
          ]
        : role === "foundation"
          ? [
              ["foundation", "Panel"],
              ["toQueue", "Por atender"],
            ]
          : workspace && p?.org
            ? [
                ["route", "Mi proyecto"],
                ["portfolio", "Portafolio"],
                ["bank", "Proyectos"],
                ["finance", "Finanzas"],
              ]
            : [["route", "Mi proyecto"]];
  const current =
    { campaign: "explore", manage: "route", proposal: "bank" }[page] || page;
  $("nav").innerHTML = nav
    .map(([key, label]) =>
      btn(
        key,
        label,
        current === key ? "active" : "",
        current === key ? 'aria-current="page"' : "",
      ),
    )
    .join("");
  $(".guide").innerHTML = icon("circle-help");
  $(".guide").title = "Cómo funciona";
  $(".guide").setAttribute("aria-label", "Cómo funciona");
  document.title =
    (nav.find(([key]) => current === key)?.[1] || "Renova Ritmo") +
    " · " +
    (identity ? identity.title + " · " : "") +
    "Renova Ritmo";
}
function scrollTarget(id) {
  const node = document.getElementById(id);
  if (!node) return;
  node.setAttribute("tabindex", "-1");
  node.focus({ preventScroll: true });
  node.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}
function render() {
  document.body.dataset.page = page;
  headerNav();
  if (orgViews.includes(page)) {
    main.innerHTML = office().render();
    return;
  }
  main.innerHTML = {
    home,
    explore,
    impact,
    campaign,
    manage: campaign,
    route,
    foundation,
  }[page]();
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
  return `<div class="hint stack budget">${field("Nombre del hito", "titleStep", s.title)}${num("Presupuesto bruto en COP", "cost", esc(s.amount || ""))}<small class="netStep"></small>${field("Entregable verificable", "deliverable", s.deliverable, 220)}${btn("remove", "Quitar hito", "text mini")}</div>`;
}
const proofUrl = (hex) =>
  showcase ? "./proof/" + hex + ".txt" : "/proof/" + hex;
async function compare(hex) {
  const res = await fetch(proofUrl(hex));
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
  if (workspace && p?.org && office().act(a, k, b)) return;
  const s = p?.steps[Number.isInteger(i) ? i : pending()];
  switch (a) {
    case "panel":
      goto("foundation", false, k);
      break;
    case "syncPanel":
      projects = (await api("/api")).projects;
      p = projects.find((x) => x.key === p?.key) || projects[0];
      render();
      notice("Panel actualizado.");
      break;
    case "inbox":
      p = projects.find((x) => x.key === k);

      goto("foundation");
      break;
    case "jury":
      if (showcase) location.assign("./recorrido.html");
      else window.open("/jurado", "_blank", "noopener");
      break;
    case "tour":
      tour(i || 0);
      break;
    case "reviewGift": {
      const row = p.requests.find((x) => x.id === k);
      form(
        "Revisar aporte",
        "decide:" + k,
        card(row) +
          '<label>Decisión<select name="decision" required><option value="">Selecciona</option><option value="Rechazado">Rechazar</option><option value="Autorizado">Autorizar</option></select></label>' +
          area("Motivo ficticio · mínimo 8 caracteres", "reason", "", 160) +
          localPin +
          "<small>La decisión no mueve fondos.</small>",
        "Registrar decisión",
      );
      break;
    }
    case "sendGift": {
      const row = p.requests.find((x) => x.id === k);
      form(
        "Confirmar aporte",
        "sendGift:" + k,
        progressGift(3) +
          "<b>" +
          esc(p.title) +
          "</b>" +
          card(row) +
          "<small>El aporte irá a la cuenta protegida de la campaña. Esta acción solo utiliza fondos de prueba.</small>" +
          field(
            "Repite el documento ficticio " +
              (row.source === "donor" ? "DEMO-101" : "DEMO-202"),
            "code",
            "",
            8,
          ),
        "Confirmar " + cop(row.amount) + " de prueba",
      );
      break;
    }
    case "close":
      dialog.close();
      break;
    case "profiles":
      if (page !== "home") {
        chooseRole();
        break;
      }
      dialog.close();
      scrollTarget("profiles");
      break;
    case "switch":
      await switchRole(k);
      break;
    case "toQueue":
      if (location.hash !== "#foundation") goto("foundation");
      scrollTarget("queue");
      break;
    case "jump":
      scrollTarget(k);
      break;
    case "filter":
      filters.line = categories[i - 1] || "";
      document
        .querySelectorAll(".picks .chip")
        .forEach((el, j) => el.setAttribute("aria-pressed", String(j === i)));
      $("#matches").innerHTML = results();
      break;
    case "resetFilters":
      Object.assign(filters, { line: "", status: "", query: "" });
      render();
      $("#query").focus();
      break;
    case "impact":
      projects = (await api("/api")).projects;
      p = projects.find((x) => x.key === p?.key) || projects[0];
      goto("impact");
      break;
    case "persona":
      persona = donors[i];
      localStorage.setItem("renova-donor", persona);
      render();
      break;
    case "seeOutcomes":
      $("#supportedResults")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
      break;
    case "setGoals":
      form(
        "Metas de impacto",
        "setGoals",
        "<p>Elige una o más metas. Deja vacíos los indicadores que no usarás. Una vez guardadas, las metas quedan fijas para comparar los avances.</p>" +
          metricFields(),
        "Guardar metas",
      );
      break;
    case "sendResults":
      reportForm();
      break;
    case "resultFile":
      form("Descargar soporte", action, localPin, "Descargar y comprobar");
      break;
    case "acceptResults":
    case "returnResults": {
      const yes = a === "acceptResults";
      form(
        yes ? "Validar resultados" : "Solicitar correcciones",
        action,
        (yes
          ? '<label class="choice"><input type="checkbox" required> Revisé el soporte y confirmo que respalda los resultados. Se mostrarán a los donantes.</label>'
          : area(
              "Qué debe corregir la organización · mínimo 8 caracteres",
              "reason",
              "",
              240,
            )) + localPin,
        yes ? "Confirmar validación" : "Enviar observaciones",
      );
      break;
    }
    case "resultsPrint": {
      const x = projects.find((item) => item.key === k),
        r = validatedImpact(x);
      if (!r) throw Error("El informe aún no está validado.");
      modal(
        "Informe de impacto",
        '<article class="ticket impactPrint stack"><b>Reciclando Sonrisas · Renova Ritmo</b><h2>' +
          esc(x.title) +
          "</h2><p>" +
          esc(x.name) +
          " · " +
          esc(x.org?.town) +
          "</p><strong>" +
          (x.paid === x.goal ? "Cierre financiero" : "Avance de campaña") +
          " · " +
          cop(x.paid) +
          " COP brutos liberados de " +
          cop(x.goal) +
          "</strong>" +
          reportBody(x, r) +
          "<small>Resultados acumulados de toda la campaña · Datos de prueba. Validación de Fundación fuera de Stellar.</small></article>" +
          btn("print", "Imprimir o guardar PDF"),
      );
      break;
    }
    case "askCertificate":
    case "certificate": {
      const [key, id] = k.split("|");
      p = projects.find((x) => x.key === key);
      const row = p.requests.find((r) => r.id === id);
      if (a === "certificate") {
        showCertificate(row.certificate);
        break;
      }
      const code = row.profile === "Luna · Persona" ? "DEMO-101" : "DEMO-202";
      form(
        "Solicitar certificado",
        "askCertificate:" + id,
        "<p>" +
          esc(row.profile) +
          " · " +
          cop(row.amount) +
          " COP</p><b>" +
          esc(p.title) +
          "</b><p>La Fundación recibirá el aporte para revisión. El certificado es de prueba y no tiene validez tributaria.</p><label>Documento ficticio · escribe " +
          code +
          '<input name="code" required autocomplete="off"></label>',
        "Enviar solicitud",
      );
      break;
    }
    case "issue":
    case "returnCertificate": {
      const row = p.requests.find((r) => r.id === k),
        issue = a === "issue";
      form(
        issue ? "Confirmar emisión" : "Devolver solicitud",
        "reviewCertificate:" + k,
        "<p>" +
          esc(row.profile) +
          " · " +
          cop(row.amount) +
          " COP · " +
          esc(p.title) +
          "</p>" +
          '<input type="hidden" name="requested" value="' +
          row.certificate.requested +
          '"><input type="hidden" name="decision" value="' +
          (issue ? "Emitir" : "Devolver") +
          '">' +
          (issue
            ? "<p>Se asignará un número único. La emisión de prueba no se puede repetir.</p>"
            : area(
                "Motivo para el donante · mínimo 8 caracteres",
                "reason",
                "",
                180,
              )) +
          localPin,
        issue ? "Emitir certificado" : "Enviar observaciones",
      );
      break;
    }
    case "voucher": {
      const [key, hash] = k.split("|");
      p = projects.find((x) => x.key === key);
      const index = p.log.findIndex((e) => e.hash === hash && e.donation);
      if (index >= 0) await perform("receipt:" + index);
      break;
    }
    case "home":
    case "explore":
    case "manage":
    case "campaign":
    case "route":
    case "foundation":
      goto(a);
      break;
    case "impactSheet":
      modal(
        "Ficha de impacto",
        `<div class="eyebrow">${esc(category(p))}</div><h3>${esc(p.title)}</h3><small>${esc(p.name)} · ${esc(p.org?.town || "Barranquilla")}</small><b>Objetivo del colectivo</b><p>${esc(p.story)}</p>${resultsCard(p)}${milestones(p)}
 <h3>Entregas previstas</h3>${p.steps.map((h, j) => `<section class="hint stack"><div class="line wraprow"><strong>${esc(h.title)}</strong>${badge(h.released ? "Pagado" : h.approved ? "Aprobado" : h.digest ? "En revisión" : "Pendiente")}</div><p>${esc(h.deliverable)}</p><div class="line wraprow"><b>${cop(h.amount)}</b>${h.digest ? btn("proof:" + j, "Ver soporte", "text") : ""}${h.released ? explorer(h.released, "Ver pago") : ""}</div></section>`).join("")}
 <small>Los pagos muestran la ejecución financiera. Los resultados ambientales deben comprobarse con los soportes.</small>${btn("history", "Ver movimientos")}`,
      );
      break;
    case "details":
      $("#details").scrollIntoView({ block: "start" });
      break;
    case "tab":
      tab = i;
      render();
      $(".tabs .active").focus({ preventScroll: true });
      break;
    case "history":
      goto("campaign");
      tab = 1;
      render();
      $("#details").scrollIntoView();
      break;
    case "party":
      if (p.raised === p.goal) {
        modal(
          "Meta alcanzada",
          btn("history", "Ver aportes") +
            btn("close", "Volver a los hitos", "outline"),
        );
        celebrate(
          "¡Lo logramos!",
          cop(p.raised) +
            " COP de prueba recaudados. Cada pago requiere evidencia y aprobación.",
          true,
        );
      }
      break;
    case "journey":
      modal(
        "Del proyecto al pago",
        journey() +
          (p?.id
            ? btn("verify", "Verificar en Stellar")
            : btn("route", "Mi proyecto")),
      );
      break;
    case "network":
      if (showcase) {
        modal(
          "Stellar Testnet",
          "<p>Estás explorando la campaña de prueba de EcoRitmo. Las operaciones ya se confirmaron en Testnet. Puedes comprobarlas sin conectar una billetera ni enviar fondos.</p>" +
            btn("verify", "Abrir informe verificable"),
        );
        break;
      }
      modal(
        "Stellar Testnet",
        "<p>Las campañas REST usan USDC y las anteriores usan XLM de Testnet. Cada unidad representa 10.000 COP de forma ilustrativa. No se mueve dinero real.</p><p>Este prototipo permite alternar entre donante, organización y fundación. Las cuentas de demostración se firman en este servidor de prueba. Trustless Work usa dos firmas distintas para aprobar y pagar.</p>",
      );
      break;
    case "projects":
      modal(
        "Mis proyectos",
        projects
          .map((x) =>
            btn(
              "pick:" + x.key,
              esc(
                x.name +
                  (x.title || x.plan?.title || x.draftTitle
                    ? " · " + (x.title || x.plan?.title || x.draftTitle)
                    : ""),
              ) + (x.id ? "" : x.sealed ? " · Con sello" : " · Borrador"),
              "choice " + (p?.key === x.key ? "selected" : ""),
            ),
          )
          .join("") + (page === "foundation" ? "" : btn("new", "Crear perfil")),
      );
      break;
    case "pick":
      p = projects.find((x) => x.key === k);
      goto(
        page === "foundation"
          ? "foundation"
          : ["explore", "impact"].includes(page) && p.id
            ? "campaign"
            : "route",
      );
      break;
    case "new":
      identityForm(true);
      break;
    case "identity":
      identityForm(false);
      break;
    case "showCoach":
      $("#coach")?.focus();
      break;
    case "coach":
      form(
        "Coach Renova IA",
        "coach",
        `<p>Revisa tus tres prácticas de <b>${esc(p.plan.title)}</b>. Recibirás puntajes, recomendaciones y una pregunta para mejorar.</p><div class="hint">${vision ? '<label class="choice"><input type="checkbox" name="consent">Autorizo enviar a Gemini la historia, meta, hitos y respuestas de prueba, sin datos personales. Puede consumir cuota.</label>' : "Gemini sin configurar. Se aplicarán reglas locales sin consumir cuota."}</div><small>La revisión local comprueba palabras, cifras y elementos de cada respuesta. Tu expediente y los archivos de acreditación quedan fuera de esta evaluación.</small>`,
        "Evaluar con reglas locales",
      );
      if (vision)
        $("[name=consent]").onchange = (e) =>
          ($("dialog form > button.btn").textContent = e.target.checked
            ? "Evaluar con Gemini"
            : "Evaluar con reglas locales");
      break;
    case "diagnose":
      measureSchool(true);
      break;
    case "finishSchool":
      measureSchool(false);
      break;
    case "quizBack":
      turnQuiz(-1);
      break;
    case "quizNext":
      turnQuiz(1);
      break;
    case "personalize":
      form(
        "Personalizar mi ruta",
        "personalize",
        learningConsent(true),
        "Consultar a Gemini",
      );
      break;
    case "skipTest":
      exercise(i);
      break;
    case "lesson":
      if (canDiagnose()) {
        modal(
          "Antes de empezar",
          "<p>El diagnóstico permite comparar tu aprendizaje al final. Si guardas una práctica sin hacerlo, no habrá medición inicial para este proyecto.</p>" +
            btn("diagnose", "Hacer diagnóstico") +
            btn("skipTest:" + i, "Practicar sin diagnóstico", "text"),
        );
        break;
      }
      exercise(i);
      break;
    case "portfolio":
      modal(
        "Portafolio Renova",
        `<h2>${esc(p.name)}</h2>${bio()}${outlinePlan()}${btn("print", icon("printer") + "Imprimir o guardar PDF")}`,
      );
      break;
    case "document":
      form(
        files[k][0],
        action,
        `<p>${files[k][1]}</p><label>Selecciona un archivo<input required type="file" name="file" accept=".pdf,.jpg,.jpeg,.png"></label><small>Demo · Solo documentos ficticios sin información personal. Hasta 2 MB. No se envían a Stellar ni a servicios de IA.</small>`,
        p.docs?.[k] ? "Reemplazar archivo" : "Guardar documento",
      );
      break;
    case "requestSeal":
      form(
        "Solicitar el Sello Renova",
        action,
        "<p>Enviarás tu perfil, plan, tres prácticas y documentos para revisión de la Fundación. Mientras la fundación decide, quedarán bloqueados para edición.</p>",
        "Enviar a la fundación",
      );
      break;
    case "launch":
      form(
        "Publicar campaña",
        "launch",
        outlinePlan() +
          "<p>Se creará un contrato en Stellar Testnet con estos montos. Los documentos permanecen en el servidor de prueba.</p>",
        "Publicar en Stellar Testnet",
      );
      break;
    case "downloadDoc":
      form(files[k][0], action, localPin, "Descargar archivo");
      break;
    case "anchorSeal":
    case "revokeSeal":
      form(action === "anchorSeal" ? "Registrar en Stellar" : "Retirar Sello Renova", action,
        "<p>Se firmará una operación en Testnet. Sin un sello vigente la campaña no podrá publicarse.</p>" + localPin, "Confirmar en Testnet");
      break;
    case "seal":
      form(
        "Otorgar Sello Renova",
        action,
        '<label class="choice"><input type="checkbox" name="checked" required>Revisé el perfil, los documentos y las prácticas de esta organización.</label><p>Se registrarán un identificador aleatorio y una huella en Stellar Testnet. Los documentos permanecen privados.</p>' +
          localPin,
        "Confirmar sello",
      );
      break;
    case "returnSeal":
      form(
        "Pedir correcciones",
        action,
        area("¿Qué debe mejorar? · mínimo 10 caracteres", "feedback", "", 240) +
          localPin,
        "Devolver a la organización",
      );
      break;

    case "sealInfo":
      modal("Sello Renova", profile() + sealLink(p));
      break;
    case "publish":
    case "sample": {
      const d =
        a === "sample"
          ? sample
          : JSON.parse(localStorage.getItem(planKey()) || "null") ||
            p.plan || {
              title: p.draftTitle,
              steps: [{}],
            };
      form(
        "Plan de campaña",
        "publish",
        `<small>El borrador se guarda en este navegador. ${p.lessons.length ? "Cambiar el plan archiva la medición y reinicia las prácticas para la nueva versión." : ""} ${p.sealed ? "Al publicar se fijan los montos en Stellar." : "Para publicar necesitas el Sello Renova."}</small>` +
          (!d.title
            ? btn("sample", "Cargar ejemplo de tambores", "text")
            : "") +
          field("Título", "title", d.title) +
          area("Historia", "story", d.story, 360) +
          "<h3>Metas de impacto</h3><small>Completa los indicadores que vas a medir y deja los demás vacíos. Podrás reportar los resultados después de publicar.</small>" +
          metricFields(d.targets) +
          num("Meta bruta en COP", "goal", esc(d.goal || "")) +
          '<h3>Hitos de pago</h3><div class="stack" id="steps">' +
          d.steps.map(milestone).join("") +
          "</div>" +
          btn("add", icon("plus") + "Añadir hito", "outline") +
          '<output class="hint" id="total"></output>' +
          '<div id="netPreview" aria-live="polite"></div>',
        p.sealed ? "Publicar en Stellar Testnet" : "Guardar plan y practicar",
      );
      updatePlan();
      break;
    }
    case "add":
      if ($("#steps").children.length < 8)
        $("#steps").insertAdjacentHTML("beforeend", milestone());
      updatePlan();
      $("#steps").lastElementChild.querySelector("input").focus();
      break;
    case "remove":
      if ($("#steps").children.length > 1) b.closest(".budget").remove();
      updatePlan();
      break;
    case "donate": {
      const left = p.goal - p.raised;
      form(
        "Elige tu aporte",
        "choose",
        `${progressGift(1)}
 <b>${esc(p.title)}</b><p>Faltan ${cop(left)} COP para alcanzar la meta.</p>
 <div class="row">${[25000, 50000, 100000]
   .filter((x) => x < left)
   .concat(left)
   .slice(-3)
   .map((x) =>
     btn("amount:" + x, x === left ? "Completar" : cop(x), "choice flex"),
   )
   .join("")}</div>
 ${num("Tu aporte en pesos de prueba", "amount", i || Math.min(50000, left), left)}
 <div class="hint"><b id="xlm"></b> · Stellar Testnet<br>1 ${unit()} de prueba equivale a $10.000 COP en esta demo. No se mueve dinero real.</div>
 <small>${multi() ? "Tu aporte permanece en custodia. Se descuenta una comisión del 0,3 % en cada pago al colectivo." : "Tu aporte se protege hasta la aprobación de la evidencia."}</small>`,
        "Continuar a verificación",
      );
      const n = $("[name=amount]");
      n.oninput = () => ($("#xlm").textContent = xlm(Number(n.value) * 1000));
      n.oninput();
      break;
    }
    case "identify": {
      form(
        "Verifica tu perfil",
        "donate",
        `${progressGift(2)}
 <div class="line wraprow"><b>${cop(i)} COP</b>${btn("donate:" + i, "Editar monto", "text")}</div>
 <input type="hidden" name="amount" value="${i}">
 <small>Usa solo los datos ficticios indicados. La fundación revisará los aportes que generen alertas.</small>
 <label>Perfil de prueba<select name="profile"><option>Luna · Persona</option><option>Sol · Empresa</option></select></label>
 <div id="identity"></div>
 <label class="choice"><input name="declared" type="checkbox" required>Confirmo el origen de estos fondos de prueba.</label>`,
        "Verificar antes de donar",
      );

      const profile = $("[name=profile]");
      profile.value = persona;
      profile.onchange = () => {
        const org = profile.selectedIndex === 1;
        $("#identity").innerHTML =
          field(
            org
              ? "NIT simulado · escribe DEMO-202"
              : "Documento simulado · escribe DEMO-101",
            "code",
            "",
            8,
          ) +
          (org
            ? field("Beneficiaria final · escribe Luna", "owner", "", 8)
            : "") +
          '<label>Origen de fondos<select name="origin" required><option value="">Selecciona una opción</option>' +
          (org
            ? "<option>Ventas</option><option>Excedentes</option>"
            : "<option>Salario</option><option>Ahorros</option>") +
          "</select></label>";
      };
      profile.onchange();
      break;
    }
    case "amount":
      $("[name=amount]").value = i;
      $("[name=amount]").oninput();
      break;
    case "receipt": {
      const e = p.log[i];
      modal(
        "Comprobante de aporte",
        `<article class="ticket">
 <div class="ticketHead"><div class="logo"><img src="./sonrisas.webp" alt="Reciclando Sonrisas"></div>${badge(icon("check") + "Confirmado")}</div>
 <div class="ticketMain"><small>Renova Ritmo · Aporte de prueba</small>
 <strong class="big">${cop(e.amount)} COP</strong>
 <p>${xlm(e.amount * 1000)} · Stellar Testnet</p></div>
 <div class="stack"><div><small>Proyecto</small><h3>${esc(p.title)}</h3><p>${esc(p.name)}</p></div>
 <div><small>Fecha del depósito · Bogotá</small><p>${time(e.date)}</p></div>
 <div><small>Identificador de la transacción</small><code>${esc(e.hash)}</code></div>
 <div class="line wraprow">${btn("copy:" + i, icon("copy") + "Copiar", "text mini")}${explorer(e.hash, "Verificar depósito")}</div>
 <a class="printLink" href="https://stellar.expert/explorer/testnet/tx/${e.hash}" target="_blank" rel="noopener">Comprobar el depósito en Stellar</a><small>Este comprobante acredita un depósito en la red de pruebas. Sin valor monetario ni tributario.</small></div>
 </article>${btn("print", icon("printer") + "Imprimir o guardar PDF")}${
   page === "foundation"
     ? ""
     : certificateAction(
         p,
         p.requests?.find(
           (row) =>
             row.status === "Enviado" &&
             row.hash === e.hash &&
             row.amount === e.amount,
         ),
       )
 }${page === "foundation" ? btn("panel:gifts", "Ver donaciones", "text") : btn("impact", "Mi impacto", "text")}${btn("history", "Movimientos del proyecto", "text")}`,
      );
      break;
    }

    case "copy":
      await navigator.clipboard.writeText(p.log[i].hash);
      b.textContent = "Identificador copiado";
      break;
    case "print":
      window.print();
      break;
    case "evidence":
      form(
        "Subir evidencia",
        "submit:" + i,
        `<strong>${esc(s.title)} · ${cop(s.amount)}</strong><p>${esc(s.deliverable)}</p>
 <div class="hint stack"><small>Código único del hito</small><strong class="challenge">${esc(s.code)}</strong><p>Para una foto, escribe el código a mano en un papel y ponlo junto al objeto. Captura ambos en la misma imagen.</p></div><label>Tipo de soporte<select name="kind"><option value="invoice">Factura o documento</option><option value="photo">Foto del objeto con código</option></select></label>${area("Resumen público", "summary")}<label>Soporte anonimizado · Hasta 2 MB<input type="file" name="file" required accept=".pdf,.txt,.jpg,.png,.jpeg"></label>
 <small>Usa un soporte ficticio sin datos personales ni fotos de menores. Solo la huella del soporte va a Stellar.</small>
${vision ? '<label class="choice"><input type="checkbox" name="consent">Autorizo enviar a Gemini este PDF o imagen sin datos personales, el título del hito y su entregable. Puede consumir cuota. Los TXT se revisan localmente.</label>' : "<small>Semáforo local activo. Gemini está desconectado. La fundación comprobará el objeto, el papel y la calidad visual.</small>"}`,
        "Analizar y enviar a revisión",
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
   <div class="line">Comisión del 0,3 % <b>${xlm(payout(s.amount).feeStroops)}</b></div>
   <div class="line">Neto al colectivo <b>${xlm(payout(s.amount).netStroops)}</b></div>
   <small>${netLine(s.amount)} · Valores ilustrativos</small>${btn("signPayment:" + i, "Firmar pago en Testnet")}`,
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
      if (!approve) {
        modal(
          "Pago confirmado",
          explorer(p.steps[i].released, "Ver pago en Stellar") +
            btn("panel:payments", "Ver pagos"),
        );
        celebrate(
          "¡Pago liberado!",
          s.title + " · " + cop(s.amount) + " COP de prueba",
        );
        break;
      }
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
      if (showcase) {
        window.open("./auditoria-ensayo.html", "_blank", "noopener");
        break;
      }
      const { state, match } = await api("/check?key=" + p.key);
      modal(
        "Verificación en Stellar",
        `<div>${badge(match ? "✓ El registro coincide" : "Hay diferencias", match ? "" : "warm")}</div>
  <p>Lectura directa del contrato en Stellar Testnet. Se comparan la meta, los aportes, los pagos y las huellas de evidencia.</p>
  ${["Recaudado", "Liberado", "En custodia"].map((t, j) => `<div class="line">${t}<b>${[state.raised, state.paid, state.raised - state.paid][j] / 10000} ${unit()}</b></div>`).join("")}
  ${multi() ? `<b>Trustless Work · Multi-Release V1 · ${p.asset === "USDC" ? "API REST" : "RPC"}</b>${state.steps.map((m, j) => `<div class="line">Hito ${j + 1} · ${xlm(m.amount * 1000)}${badge(m.released ? "Liberado" : m.approved ? "Aprobado" : m.digest ? "Con soporte" : "Pendiente")}</div>`).join("")}<small>Comisiones pagadas · ${xlm(state.feeStroops)}</small>` : `<small>${state.proofs.length === 1 ? "1 evidencia aprobada" : state.proofs.length + " evidencias aprobadas"} · ${state.pending ? "1 en revisión" : "0 pendientes"}</small>`}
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
  b.setAttribute("aria-busy", "true");
  const slow = setTimeout(() => {
    b.textContent = [
      "coach",
      "diagnose",
      "personalize",
      "finishSchool",
    ].includes(b.form?.dataset.action)
      ? "Revisando prácticas…"
      : b.form?.dataset.action?.startsWith("submit:")
        ? "Analizando soporte…"
        : "Consultando Stellar…";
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
    if (
      [
        "Revisando prácticas…",
        "Analizando soporte…",
        "Consultando Stellar…",
      ].includes(b.textContent)
    )
      b.innerHTML = original;
    b.disabled = false;
    b.removeAttribute("aria-busy");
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
    if (workspace && p?.org && (await office().submit(action, id, d))) return;
    if (action === "create" || action === "identity") {
      await post({ ...d, action });
      goto("route");
      notice("Perfil guardado. Continúa con tu plan.");
      return;
    }
    if (action === "askCertificate" || action === "reviewCertificate") {
      await post({ ...d, action, request: id, requested: Number(d.requested) });
      if (action === "askCertificate") {
        persona = p.requests.find((r) => r.id === id).profile;
        localStorage.setItem("renova-donor", persona);
        goto("impact");
        notice("Solicitud enviada a la Fundación.");
      } else if (d.decision === "Emitir")
        showCertificate(p.requests.find((r) => r.id === id).certificate);
      else notice("Solicitud devuelta al donante.");
      return;
    }
    if (action === "setGoals") {
      const targets = metricsFrom(fd);
      if (!targets) throw Error("Indica al menos una meta.");
      await post({ action, targets });
      notice("Metas guardadas. Ya puedes registrar resultados.");
      return;
    }
    if (action === "sendResults") {
      const report = {
        action,
        previous: d.previous,
        summary: d.summary,
        method: d.method,
        values: metricsFrom(fd),
      };
      if (d.source !== "") report.step = Number(d.source);
      else {
        if (!d.file.size || d.file.size > 2000000)
          throw Error("Selecciona un archivo de hasta 2 MB.");
        report.file = await new Promise((ok, fail) => {
          const reader = new FileReader();
          reader.onload = () => ok(reader.result.split(",")[1]);
          reader.onerror = () => fail(Error("No se pudo leer el soporte."));
          reader.readAsDataURL(d.file);
        });
      }
      await post(report);
      notice("Resultados enviados a revisión.");
      return;
    }
    if (["acceptResults", "returnResults"].includes(action)) {
      const yes = action === "acceptResults";
      await post({
        ...d,
        id,
        action: "reviewResults",
        decision: yes ? "Validado" : "Devuelto",
      });
      notice(
        yes
          ? "Resultados publicados en Mi impacto."
          : "Observaciones enviadas a la organización.",
      );
      return;
    }
    if (action === "downloadDoc" || action === "resultFile") {
      const res = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          key: p.key,
          pin: d.pin,
          practice: d.practice,
          slot: id,
          id,
        }),
      });
      if (!res.ok) throw Error((await res.json()).error);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(await res.blob());
      a.download =
        action === "resultFile"
          ? res.headers.get("content-disposition").split('"')[1]
          : id + "." + p.docs[id].ext;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      dialog.close();
      return;
    }
    if (action === "document") {
      if (!d.file.size || d.file.size > 2000000)
        throw Error("Selecciona un archivo de hasta 2 MB.");
      const file = await new Promise((ok, fail) => {
        const reader = new FileReader();
        reader.onload = () => ok(reader.result.split(",")[1]);
        reader.onerror = () => fail(Error("No se pudo leer el archivo."));
        reader.readAsDataURL(d.file);
      });
      await post({ action, file, slot: id });
      notice("Documento recibido en el servidor de prueba.");
      return;
    }
    if (["requestSeal", "seal", "returnSeal", "anchorSeal", "revokeSeal"].includes(action)) {
      await post({ ...d, action, stellar: "on" });
      if (page === "foundation") goto(page, false, "orgs");
      else goto(page);
      if (action === "seal") {
        modal("Sello Renova otorgado", sealLink(p) + btn("panel:orgs", "Ver organizaciones"));
        celebrate(
          "¡Publicación habilitada!",
          "La organización ya puede publicar su campaña.",
        );
      } else
        notice(
          action === "revokeSeal" ? "Sello retirado en Stellar." : action === "anchorSeal" ? "Sello registrado en Stellar." : action === "requestSeal"
            ? "Solicitud enviada. Sigue su estado en Mi proyecto."
            : "Correcciones enviadas.",
        );
      return;
    }
    if (action === "coach") {
      await post({ action, consent: d.consent === "on" });
      const card = $("#coach");
      card.focus({ preventScroll: true });
      card.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
      return;
    }
    if (["diagnose", "finishSchool", "personalize"].includes(action)) {
      const answers = Array.from({ length: 6 }, (_, i) =>
        Number(d["answer" + i]),
      );
      const context = [0, 1, 2].map((i) => Number(d["level" + i]));
      await post({ action, answers, context, consent: d.consent === "on" });
      document.querySelector("#school")?.scrollIntoView({ block: "start" });
      if (action === "finishSchool")
        modal(
          "Tu aprendizaje",
          comparison(p.learning) + btn("close", "Volver a la Escuela"),
        );
      else
        modal(
          "Tu ruta Renova",
          badge(esc(p.learning.route.engine)) +
            (p.learning.route.fallback
              ? "<p>Gemini no respondió. Usamos recomendaciones locales.</p>"
              : "") +
            "<p>Te recomendamos empezar por <b>" +
            lessons[p.learning.route.order[0]][0] +
            "</b>.</p><p>" +
            esc(p.learning.route.tips[p.learning.route.order[0]]) +
            "</p>" +
            (p.plan
              ? canFinish()
                ? btn("finishSchool", "Medir mi aprendizaje")
                : btn(
                    "lesson:" + routeOrder().find((i) => !p.work?.[i]),
                    "Ir a la práctica",
                  )
              : btn("publish", "Preparar mi proyecto")) +
            btn("close", "Ver mi diagnóstico", "text"),
        );
      return;
    }
    if (action === "lesson") {
      await post({
        ...d,
        action,
        id: Number(id),
        step: Number(d.step),
        balance: Number(d.balance),
      });
      const next = routeOrder().find((i) => !p.work[i]);
      modal(
        "¡Práctica completada!",
        `<p>${["Ya tienes una invitación para compartir tu proyecto.", "Definiste cómo comprobar una entrega.", "Ya puedes distinguir el dinero liberado del dinero en custodia."][Number(id)]}</p>${canFinish() ? btn("finishSchool", "Medir mi aprendizaje") : ""}${next === undefined ? btn("coach", icon("sparkles") + "Revisar con el Coach") : btn("lesson:" + next, "Continuar con " + lessons[next][0])}${btn("close", "Cerrar", "text")}`,
      );
      return;
    }
    if (action === "launch") {
      await post({ action: "publish" });
      goto("manage");
      return;
    }
    if (action === "publish") {
      updatePlan();
      const steps = fd.getAll("cost").map((v, j) => ({
        title: fd.getAll("titleStep")[j],
        deliverable: fd.getAll("deliverable")[j],
        amount: Number(v),
      }));
      await post({
        action: "plan",
        title: d.title,
        story: d.story,
        goal: Number(d.goal),
        targets: metricsFrom(fd),
        steps,
      });
      localStorage.removeItem(planKey());
      goto("route");
      notice("Plan guardado. Ya puedes practicar en la Escuela.");
      return;
    }

    if (action === "choose") {
      await perform("identify:" + Number(d.amount));
      return;
    }
    if (action === "donate") {
      await post({ ...d, action: "screen", amount: Number(d.amount) });
      persona = d.profile;
      localStorage.setItem("renova-donor", persona);
      render();
      const row = p.requests[0];
      if (row.status === "Autorizado") await perform("sendGift:" + row.id);
      else
        modal(
          "En revisión",
          card(row) +
            "<p>La fundación debe revisar el aporte. Aún no se han enviado fondos.</p>" +
            btn("impact", "Seguir en Mi impacto"),
        );
    }
    if (action === "decide") {
      await post({ ...d, action, request: id });
      notice("Decisión registrada. El donante puede consultar la campaña.");
    }
    if (action === "sendGift") {
      const before = p.raised;
      await post({ action: "donate", request: id, code: d.code });
      await perform("receipt:0");
      const unlocked = p.steps.filter(
        (s, j) =>
          !s.released &&
          !s.digest &&
          (multi() || j === pending()) &&
          before - p.paid < s.amount &&
          p.raised - p.paid >= s.amount,
      );
      if (p.raised === p.goal || unlocked.length)
        celebrate(
          p.raised === p.goal
            ? "¡Lo logramos! Meta alcanzada"
            : "¡Hito disponible!",
          unlocked.length
            ? "Ya hay fondos para " + unlocked.map((s) => s.title).join(", ")
            : "Los fondos siguen protegidos hasta su liberación.",
          p.raised === p.goal,
        );
    }
    if (action === "submit") {
      if (d.file.size > 2000000) throw Error("El archivo supera los 2 MB.");
      const file = await new Promise((ok, fail) => {
        const r = new FileReader();
        r.onload = () => ok(r.result.split(",")[1]);
        r.onerror = fail;
        r.readAsDataURL(d.file);
      });
      await post({
        action,
        summary: d.summary,
        file,
        index: Number(id),
        kind: d.kind,
        consent: d.consent === "on",
      });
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
  if (data.workspace && !showcase)
    ({ workspace, orgViews } = await import("./workspace.js"));
  kit = data.learningKit;
  projects = data.projects;
  vision = data.vision;
  aiDemo = data.aiDemo;
  sample = data.sample;
  p =
    projects.find((x) => x.key === location.hash.slice(1)) ??
    projects.find((x) => x.requests?.some((r) => r.status === "Pendiente")) ??
    projects.find((x) => x.provider === "trustless-work-v1") ??
    projects[0];
  restore();
  window.addEventListener("popstate", restore);
}
init().catch((e) => (main.textContent = e.message));

function journey() {
  return `<div class="hint stack"><b>1 · Prepara tu proyecto</b><p>En Mi proyecto, define la meta y reparte el presupuesto entre entregables. Completa los tres módulos. Reciclando Sonrisas concede el sello en la app de prueba.</p>
<b>2 · Publica y recibe aportes</b><p>Al publicar una campaña nueva, Trustless Work crea un contrato en Stellar con el monto de cada hito. Los aportes de prueba quedan en custodia.</p>
<b>3 · Demuestra la entrega</b><p>Sube el soporte en Hitos y evidencias. El archivo queda en el servidor de prueba. Stellar registra su huella para detectar cambios. La fundación revisa si cumple.</p>
<b>4 · Libera cada pago</b><p>En las nuevas campañas, la fundación aprueba y tesorería firma por separado. Alcanzar la meta no paga automáticamente. Consulta cada transacción en Movimientos.</p><b>¿Qué acredita Stellar?</b><p>Permite rastrear las operaciones de las cuentas. Esta demo usa perfiles ficticios y origen declarado. No verifica identidades reales.</p></div>`;
}
const planKey = () => "plan-" + p.key;
function updatePlan() {
  const form = $('form[data-action="publish"]');
  if (!form) return;
  if (form.querySelector("[name=title]").value)
    form.querySelector('[data-a="sample"]')?.remove();
  const { title, story, goal } = Object.fromEntries(new FormData(form));
  const steps = Array.from(form.querySelectorAll(".budget"), (row, i) => {
    row.querySelector(".netStep").textContent = netLine(
      Number(row.querySelector("[name=cost]").value),
    );
    row.querySelector("button").hidden = $("#steps").children.length === 1;
    return {
      title: row.querySelector("[name=titleStep]").value,
      amount: row.querySelector("[name=cost]").value,
      deliverable: row.querySelector("[name=deliverable]").value,
    };
  });
  const diff = Number(goal) - steps.reduce((n, s) => n + Number(s.amount), 0);
  $("#netPreview").innerHTML = forecast(Number(goal), true);
  $("#total").textContent = !goal
    ? "Introduce tu meta en pesos"
    : diff > 0
      ? "Falta asignar " + cop(diff)
      : diff < 0
        ? "Excedes la meta en " + cop(-diff)
        : "✓ Presupuesto completo · " + cop(Number(goal));
  form.querySelector("button:not([type])").disabled = !!diff;
  localStorage.setItem(
    planKey(),
    JSON.stringify({
      title,
      story,
      goal,
      steps,
      targets: metricsFrom(new FormData(form)),
    }),
  );
}
dialog.addEventListener("input", updatePlan);

function celebrate(title, detail, party = false) {
  dialog
    .querySelector(".stack")
    .insertAdjacentHTML(
      "afterbegin",
      `<div class="hint win" role="status"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 16V10a7 7 0 0 1 14 0v6" fill="none" stroke="currentColor" stroke-width="3"/><rect x="5" y="14" width="22" height="16" rx="4" fill="currentColor"/><circle cx="16" cy="21" r="2" fill="white"/></svg><h3>${esc(title)}</h3><p>${esc(detail)}</p></div>`,
    );
  if (!party || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "party";
  dialog.append(layer);
  for (let i = 0; i < 90; i++) {
    const bit = document.createElement("span");
    layer.append(bit);
    bit.style.background = ["#ffbe35", "#ff693d", "#12ac83", "#8668ec"][i % 4];
    bit.style.left = Math.random() * 100 + "%";
    bit.animate(
      [
        { transform: "translateY(-20px)" },
        {
          transform:
            "translate(" +
            (Math.random() * 200 - 100) +
            "px,105vh) rotate(730deg)",
          opacity: 0.3,
        },
      ],
      {
        duration: 1500 + Math.random() * 1100,
        delay: Math.random() * 450,
        fill: "both",
      },
    );
  }
  setTimeout(() => layer.remove(), 3200);
}

function progressGift(step) {
  return (
    "<div class=giftSteps>" +
    ["Monto", "Verificación", "Confirmar"]
      .map(
        (t, i) =>
          '<span class="' +
          (step > i ? "reached" : "") +
          '" ' +
          (step === i + 1 ? 'aria-current="step"' : "") +
          ">" +
          (i + 1) +
          " · " +
          t +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
function card(r) {
  const expired = giftStatus(r) === "Vencido";
  return `<div class="stack hint"><div class="line wraprow"><strong>${esc(r.profile)} · ${cop(r.amount)}</strong>${badge(expired ? "Vencido" : r.status, r.status === "Pendiente" ? "warm" : "")}</div>
<small>${time(r.date)} · ${esc(r.origin)} · Titular final ${esc(r.owner)}</small>
${r.alerts.length ? "<p>" + r.alerts.map(esc).join(" · ") + "</p>" : ""}
${r.reason ? "<p>" + esc(r.reason) + " · " + time(r.reviewed) + "</p>" : ""}
${r.hash ? explorer(r.hash, "Ver depósito") : ""}</div>`;
}
function requests(admin) {
  if (!p.id) return "";
  const rows = (p.requests || []).filter(
    (r) => admin || (r.profile === persona && r.status !== "Enviado"),
  );
  if (!rows.length && !admin) return "";
  return `<section class="box stack screening"><h2>${admin ? "Revisión de aportes" : "Solicitudes de aporte"}</h2>
<small>Perfiles ficticios · ${admin ? "Alertas de prueba, no conclusiones de fraude." : "Las autorizaciones duran 24 horas desde la solicitud."}</small>
${rows.map((r) => card(r) + (Date.now() - r.date >= 86400000 ? "" : admin && r.status === "Pendiente" ? btn("reviewGift:" + r.id, "Revisar " + cop(r.amount)) : !admin && r.status === "Autorizado" && r.amount <= p.goal - p.raised ? btn("sendGift:" + r.id, "Confirmar " + cop(r.amount)) : "")).join("") || "<p>Sin solicitudes para esta campaña.</p>"}
${admin ? btn("campaign", "Volver a campaña", "outline") : ""}</section>`;
}
const overview = [
  [
    "sprout",
    "Una idea de tu comunidad",
    "Elige Tengo una organización para preparar tu proyecto. Completa la formación y solicita el Sello Renova a Reciclando Sonrisas.",
  ],
  [
    "heart",
    "Apoyo para cada proyecto",
    "Desde Quiero donar, elige una campaña. Los aportes de prueba quedan en custodia en Stellar hasta que se evalúe cada entrega.",
  ],
  [
    "landmark",
    "Un pago por cada entrega",
    "La fundación revisa los soportes y tesorería libera el pago de cada hito aprobado. En Movimientos puedes verificarlo.",
  ],
  [
    "users-round",
    "Prueba las tres experiencias",
    "Elige un perfil para comenzar. Toca el nombre de tu perfil para cambiar de rol. El logo te lleva al inicio. Usamos datos ficticios y fondos de prueba.",
  ],
];
const organizer = [
  [
    "sprout",
    "Cuéntanos tu idea",
    "Selecciona Crear perfil, presenta a tu colectivo y prepara tu plan. Si ya empezaste, usa el icono de capas para elegir tu organización.",
  ],
  [
    "graduation-cap",
    "Prepara tu campaña",
    "Haz el diagnóstico y practica con tu presupuesto. Mide tu aprendizaje, carga los tres documentos y solicita el sello a la Fundación.",
  ],
  [
    "clipboard-list",
    "Demuestra cada entrega",
    "Con el sello, publica y sube un soporte por hito. Registra los resultados de la comunidad y consulta el dinero recibido en Finanzas.",
  ],
];
const donor = [
  [
    "heart",
    "Elige una causa",
    "En Proyectos, compara las metas y entra en la campaña que quieras apoyar. Puedes consultar los hitos antes de donar.",
  ],
  [
    "shield-check",
    "Confirma tu aporte",
    "Elige Hacer un aporte. Usa el perfil ficticio indicado. Si hay una alerta, espera la revisión antes de confirmar. La demo solo usa fondos de prueba.",
  ],
  [
    "receipt",
    "Sigue el dinero",
    "En Mi impacto, consulta tus aportes, el comprobante y los resultados validados. Abre una entrega para verificar el pago en Stellar.",
  ],
];
const guides = {
  portfolio: [
    [
      "book-open",
      "Presenta a tu colectivo",
      "Actualiza tu historia, logo y aliados. Descarga el portafolio para compartir los logros validados.",
    ],
  ],
  bank: [
    [
      "folder-open",
      "Prepara una convocatoria",
      "Usa Nuevo proyecto para crear un borrador con el mismo perfil. Abre la ficha para añadir objetivos, fechas y costos.",
    ],
  ],
  proposal: [
    [
      "clipboard-list",
      "Completa la ficha",
      "Describe la propuesta, asigna fechas y distribuye cada presupuesto entre cantidades y precios. Guarda el borrador o descarga la ficha.",
    ],
  ],
  finance: [
    [
      "chart-column",
      "Consulta el disponible",
      "Del neto que ya recibió tu organización se restan los gastos activos. Registra cada gasto con el hito pagado que le corresponde.",
    ],
  ],
  route: organizer,
  manage: organizer,
  campaign: donor,
  explore: donor,
  impact: donor,
  foundation: [
    [
      "landmark",
      "Acompaña al colectivo",
      "Abre Organizaciones o elige una solicitud en Por atender. Revisa sus tres módulos antes de otorgar el sello.",
    ],
    [
      "shield-check",
      "Revisa los aportes",
      "La bandeja muestra alertas de prueba. Registra tu decisión con una justificación. El donante confirma el envío.",
    ],
    [
      "file-check-2",
      "Examina cada evidencia",
      "Comprueba el soporte y el semáforo. Decide si requiere correcciones. Tesorería firma cada pago por separado. En Impacto revisa los resultados.",
    ],
  ],
};
function tour(i) {
  const guide =
    guides[page] || (orgViews.includes(page) ? organizer : overview);
  const [symbol, title, text] = guide[i];
  modal(
    (page === "home"
      ? "Conoce Renova"
      : page === "foundation"
        ? "Fundación"
        : roleOf(page) === "route"
          ? "Organización"
          : "Donantes") +
      " · " +
      (i + 1) +
      " de " +
      guide.length,
    `<div class="track"><div style="width:${(100 * (i + 1)) / guide.length}%"></div></div>
 <div class="lesson">${icon(symbol)}<h2>${title}</h2><p>${text}</p></div>
 <div class="line">${i ? btn("tour:" + (i - 1), "Atrás", "outline") : btn("close", "Omitir", "text")}${i === guide.length - 1 ? (page === "home" ? btn("profiles", "Elegir perfil") : btn("close", "¡Entendido!")) : btn("tour:" + (i + 1), "Siguiente")}</div>`,
  );
}

function signal(s) {
  const r = s.analysis;
  if (!r)
    return "<small>Soporte anterior al semáforo. Revisión manual.</small>";
  const label = {
    green: "Coherente",
    yellow: "Revisar con cuidado",
    red: "Inconsistente",
  }[r.level];
  return `<section class="signal ${r.level} stack"><small>Semáforo de evidencia · ${esc(r.engine)}</small>
 <div class="line wraprow"><strong><span aria-hidden="true"></span>${label}</strong><b>${r.score}/100</b></div>
 <small>Coincidencia de controles · Código esperado ${esc(s.code)}</small>
 <p>${r.good.map(esc).join(" · ") || "Sin coincidencias confirmadas."}</p>
 ${r.alerts.length ? "<ul>" + r.alerts.map((a) => "<li>" + esc(a) + "</li>").join("") + "</ul>" : ""}
 <small>Orientación automática. Comprueba el original. La fundación decide y tesorería paga.</small></section>`;
}

function home() {
  const paths = [
    [
      "route",
      "sprout",
      "Tengo una organización",
      "Prepara tu proyecto, aprende y consigue apoyo.",
      "Comenzar",
    ],
    [
      "explore",
      "heart",
      "Quiero donar",
      "Elige una causa y sigue el destino de tu aporte.",
      "Explorar proyectos",
    ],
    [
      "foundation",
      "landmark",
      "Soy Fundación",
      "Acompaña a los colectivos y revisa cada entrega.",
      "Ir al panel",
    ],
  ];
  return `<section class="welcome">
 <div class="wrap scene">
 <div class="copy">
 <div class="eyebrow">${icon("leaf")} Renova Ritmo</div>
 <h1>Hagamos crecer<br>las ideas de tu<br><em>comunidad<svg viewBox="0 0 360 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16Q150 -4 354 10" stroke-width="7"/></svg></em></h1>
 <p>Aprende, consigue apoyo y transforma tu barrio con Reciclando Sonrisas en el Atlántico.</p>
 ${showcase ? `<p class="siteActions"><a class="btn" href="./recorrido.html">Probar el recorrido ${icon("arrow-right")}</a>${btn("profiles", "Explorar perfiles", "outline")}</p>` : btn("tour:0", icon("circle-play") + "Cómo funciona Renova", "watch")}
 </div>
 <div class="portrait"><img src="./equipo.webp" alt="Equipo de Reciclando Sonrisas reunido al aire libre" fetchpriority="high">
 <svg class="rays" viewBox="0 0 90 92" aria-hidden="true"><path d="M70 42Q68 20 59 6M50 57L17 26M37 76L6 70" stroke-width="9"/></svg>
 <svg class="scribble" viewBox="0 0 92 84" aria-hidden="true"><path d="M44 75C34 59 2 45 6 21C10 0 35 4 43 27C63 -4 90 7 84 30Q81 48 44 75Z" stroke-width="7"/></svg>
 </div></div>
 <svg class="shore" aria-hidden="true" viewBox="0 0 1440 88" preserveAspectRatio="none"><path fill="#bee6d4" d="M0 53Q185 95 650 58T1190 35T1440 15V88H0Z"/><path fill="#fff" d="M0 28C290 95 500 35 780 53S1150 93 1440 38V88H0Z"/></svg>
 </section>
 <section id="profiles" class="wrap">
 <h2>¿Qué quieres hacer hoy?</h2>
 <div class="doors">${paths.map(([a, n, t, d, l]) => btn("switch:" + a, `<span class="token">${icon(n)}</span><strong>${t}</strong><span>${d}</span><b>${l}${icon("arrow-right")}</b>`, "door")).join("")}</div>
 </section>`;
}
const filters = { line: "", status: "", query: "" };
let persona = donors.includes(localStorage.getItem("renova-donor"))
  ? localStorage.getItem("renova-donor")
  : donors[0];
function cover(x) {
  if (/Tambores|Música circular/i.test(x.title))
    return '<img src="./tambores.png" alt="">';
  const kind = categories.indexOf(category(x));
  const sky = ["#f8b642", "#9bded1", "#f9bb99", "#ffdf89"][kind];
  const tree = (cx, cy, size) =>
    `<g transform="translate(${cx} ${cy}) scale(${size})"><path d="M-31 8Q-4 -18 -3 -38L0 -74L7 -74L7 -34Q12 -11 28 6M-14 9L3 -36L5 10" fill="none" stroke="#654334" stroke-width="5"/><circle cx="-26" cy="-70" r="33" fill="#158254"/><circle cx="19" cy="-76" r="37" fill="#086241"/><circle cx="-9" cy="-100" r="32" fill="#48a963"/><circle cx="11" cy="-91" r="18" fill="#8bca62"/><path d="M-1 -37L-24 -66M4 -48L29 -70" stroke="#654334" stroke-width="5"/></g>`;
  const plants = Array.from(
    { length: 11 },
    (_, i) =>
      `<g transform="translate(${i * 55} ${258 + 18 * Math.sin(i)}) rotate(${((i * 13) % 55) - 25})"><path d="M0 0Q-55 -7 -40 -47Q-7 -39 0 0Q0 -44 33 -54Q52 -24 0 0" fill="${["#086347", "#55ac57", "#b0cf4e"][i % 3]}"/><path d="M-32 -36L0 1L26 -41" fill="none" stroke="#216845" stroke-width="3"/></g>`,
  ).join("");
  const birds = Array.from(
    { length: 4 },
    (_, i) =>
      `<path d="M-19 -6Q-7 -9 0 3Q9 -10 21 -8" fill="none" stroke="#194d3c" stroke-width="4" transform="translate(${245 + i * 53} ${65 + 24 * Math.sin(i * 3.7)}) scale(${1 - i * 0.12})"/>`,
  ).join("");
  return `<svg class="landscape" viewBox="0 0 520 284" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="520" height="290" fill="${sky}"/><circle cx="335" cy="115" r="67" fill="#fff2b2"/><path d="M0 150Q80 90 191 139T384 111T520 93V280H0" fill="#65ac82"/><path d="M0 121Q130 80 221 159Q302 214 520 102V290H0" fill="#227963"/><path d="M0 174Q159 151 320 172T520 141V290H0" fill="${kind === 3 ? "#95bd4a" : "#57bfb5"}"/>
 ${kind === 3 ? '<path d="M0 270L172 169H210L105 275M240 280L270 172H313L376 280M460 278L365 170H390L540 263" fill="#bb643f"/><path d="M110 172V116H193V172Z" fill="#fff5cf"/><path d="M94 123L151 76L211 123" fill="#da6138"/><rect x="139" y="136" width="22" height="36" fill="#164a3c"/>' : '<path d="M239 192H360M182 209H239M319 224H417M68 185H119" stroke="#e9fdd2" stroke-width="4"/>'}
 ${kind === 1 ? tree(130, 205, 1.41) + tree(217, 190, 0.78) + tree(437, 188, 0.93) : kind === 2 ? tree(90, 180, 0.9) + '<path d="M182 185Q281 204 374 185L341 209H216Z" fill="#fc8b36"/><path d="M242 148L321 218" stroke="#69462c" stroke-width="7"/><circle cx="245" cy="142" r="13" fill="#66351e"/><path d="M229 187L235 157Q252 144 265 167L275 190Z" fill="#ffcf43"/><path d="M222 141Q245 104 267 141Z" fill="#fff3cc"/>' : kind === 0 ? tree(122, 196, 1.16) + '<path d="M216 182H330L299 207H240Z" fill="#ff793e"/><path d="M284 70V180H203Z" fill="#fff8d6"/><path d="M290 90V178H335Z" fill="#ff693d"/>' : tree(420, 165, 0.83)}
 ${birds}<path d="M0 205Q130 265 235 246T520 216V296H0" fill="#175c42"/>${plants}</svg>`;
}
function fundingBar(x) {
  return `<div class="progressBar" role="progressbar" aria-label="Recaudación" aria-valuenow="${percent(x.raised, x.goal)}"><i style="width:${(100 * x.raised) / x.goal}%"></i></div><div class="line wraprow"><small>${cop(x.raised)} de ${cop(x.goal)}</small><b>${percent(x.raised, x.goal)}%</b></div>`;
}
function results() {
  const list = searchCatalog(projects, filters).sort(
    (a, b) =>
      Number(a.raised === a.goal) - Number(b.raised === b.goal) ||
      Number(!!b.demoId) - Number(!!a.demoId) ||
      Number(!!b.requests) - Number(!!a.requests),
  );
  const featured =
    list.find((x) => x.raised > 0 && x.raised < x.goal && x.requests) ||
    list[0];
  const all = !(filters.query || filters.line || filters.status);
  if (!projects.some((x) => x.id))
    return `<div class="box stack"><h2>Aún no hay campañas publicadas</h2><p>Mientras se preparan, conoce el recorrido de una donación en el ensayo de EcoRitmo.</p>${btn("jury", "Ver el recorrido")}</div>`;
  if (!list.length)
    return `<div class="box stack"><h2>Sin resultados</h2><p>Prueba otra categoría o cambia tu búsqueda.</p>${btn("resetFilters", "Ver todas las campañas", "outline")}</div>`;
  const cards = list.filter((x) => !all || x !== featured);
  return `${all ? `<article class="spot"><div class="cover">${cover(featured)}${badge(featured.raised === featured.goal ? icon("circle-check") + "Meta alcanzada" : icon("sparkles") + "Destacado")}</div><div class="stack"><small>${esc(featured.name)} · ${esc(category(featured))} · ${esc(featured.org?.town || "Barranquilla")}</small><h2>${esc(featured.title)}</h2><p>${esc(featured.story)}</p>${fundingBar(featured)}<div>${btn("pick:" + featured.key, (featured.raised === featured.goal ? "Ver entregas y resultados" : "Conocer el proyecto") + icon("arrow-right"))}</div></div></article>` : ""}
 ${
   cards.length
     ? `<div class="line wraprow catalogHeading"><h2>${all ? "Más iniciativas" : "Resultados"}</h2><small>${cards.length} ${cards.length === 1 ? "proyecto" : "proyectos"}</small></div>
 <div class="causes">${cards
   .map(
     (
       x,
     ) => `<article class="cause"><div class="cover">${cover(x)}${badge(esc(category(x)))}</div><div class="stack"><small>${esc(x.org?.town || "Barranquilla")} · ${esc(x.name)}</small><h3>${esc(x.title)}</h3><p>${esc(x.story)}</p>${fundingBar(x)}
 ${btn("pick:" + x.key, (x.raised === x.goal ? "Ver avances" : "Ver proyecto") + icon("arrow-right"), "text")}</div></article>`,
   )
   .join("")}</div>`
     : ""
 }`;
}
function explore() {
  return `<section class="bank">${communityBanner("explore", "Proyectos del Atlántico", "Elige una causa y sigue cada entrega. Todos los aportes son de prueba.")}
  <div class="filterBar"><label>${icon("search")}<input type="search" aria-label="Buscar proyecto, colectivo o municipio" placeholder="Busca una causa o municipio" value="${esc(filters.query)}" id="query"></label>
 <select id="status" aria-label="Estado del recaudo">${[
   ["", "Todos los estados"],
   ["open", "En recaudación"],
   ["complete", "Meta alcanzada"],
 ]
   .map(
     ([v, t]) =>
       `<option value="${v}" ${v === filters.status ? "selected" : ""}>${t}</option>`,
   )
   .join("")}</select></div>
 <div class="picks" aria-label="Filtrar por categoría">${["", ...categories].map((t, i) => btn("filter:" + i, (i ? icon(["trees", "recycle", "binoculars", "house"][i - 1]) : "") + (t || "Todas"), "chip", 'aria-pressed="' + (t === filters.line) + '"')).join("")}</div>
 <div id="matches" aria-live="polite">${results()}</div></section>`;
}
document.addEventListener("input", (e) => {
  if (page !== "explore" || !["status", "query"].includes(e.target.id)) return;
  filters[e.target.id] = e.target.value;
  $("#matches").innerHTML = results();
});
function milestones(x) {
  const done = x.steps.filter((s) => s.released).length;
  return `<div class="summaryImpact"><span>${icon("users")} <b>${x.log.filter((e) => e.donation).length}</b> ${x.log.filter((e) => e.donation).length === 1 ? "aporte" : "aportes"}</span><span>${icon("circle-check")} <b>${done} de ${x.steps.length}</b> hitos pagados</span><span>${icon("lock-keyhole")} <b>${cop(x.raised - x.paid)}</b> protegidos</span></div>`;
}
function certificateAction(project, row) {
  if (showcase || !row) return "";
  const ref = project.key + "|" + row.id,
    c = row.certificate;
  if (c?.status === "Emitido")
    return (
      '<div class="certStatus">' +
      badge("Certificado emitido") +
      "<small>" +
      esc(c.number) +
      "</small>" +
      btn("certificate:" + ref, icon("file-check-2") + " Ver certificado") +
      "</div>"
    );
  if (c?.status === "Pendiente")
    return (
      '<div class="certStatus">' +
      badge("Certificado en revisión", "warm") +
      "<small>Solicitado el " +
      time(c.requested) +
      ". La Fundación revisará el aporte. Actualiza Mi impacto para ver la respuesta.</small></div>"
    );
  return (
    '<div class="certStatus">' +
    (c
      ? "<b>Solicitud devuelta</b><p>" + esc(c.history.at(-1).reason) + "</p>"
      : "<small>El comprobante confirma el depósito. La Fundación emite el certificado previa revisión.</small>") +
    btn(
      "askCertificate:" + ref,
      c ? "Volver a solicitar" : "Solicitar certificado",
      "outline",
    ) +
    "</div>"
  );
}
function showCertificate(c) {
  modal(
    "Certificado de donación",
    `<article class="ticket certificate">
 <div class="ticketHead"><img width="100" src="./sonrisas.webp" alt="Reciclando Sonrisas">${badge("Simulación · Testnet")}</div>
 <div class="ticketMain"><small>Fundación Reciclando Sonrisas</small><h3>Certificado de donación</h3>
 <strong class="big">${cop(c.amount)} COP</strong><p>Valor ilustrativo · ${(c.amount / 10000).toLocaleString("es-CO", { maximumFractionDigits: 4 })} ${esc(c.asset)} de prueba</p></div>
 <p>Se deja constancia del aporte de <b>${esc(c.profile)}</b> a <b>${esc(c.title)}</b>, proyecto de ${esc(c.organization)}. El importe corresponde al depósito bruto, antes de las comisiones de desembolso.</p>
 <div><small>Depósito · Bogotá</small><p>${time(c.depositDate)}</p><small>Emisión · Bogotá</small><p>${time(c.issued)}</p></div>
 <div><small>Número de certificado · Consultable en Fundación</small><code>${esc(c.number)}</code></div>
 <div><small>Referencia del depósito en Stellar Testnet</small><code>${esc(c.hash)}</code>${explorer(c.hash, "Ver depósito en Stellar")}</div>
 <strong>Documento de demostración sin validez tributaria ni monetaria.</strong></article>
 ${btn("print", icon("printer") + " Imprimir o guardar PDF")}`,
  );
}
function impact() {
  const list = contributions(projects, persona),
    sent = list.filter((x) => x.index >= 0),
    supported = [...new Set(sent.map((x) => x.project))];
  return `<section class="center bank">${communityBanner("explore", "Mi impacto", "Selecciona un perfil de prueba para consultar sus aportes y resultados.", btn("impact", icon("refresh-cw") + " Actualizar", "outline mini"))}
  <div class="picks">${donors.map((d, i) => btn("persona:" + i, d, "chip", 'aria-pressed="' + (d === persona) + '"')).join("")}</div>
 <div class="welcomeOrg stack"><b>Aportes confirmados · Demo</b><strong class="big">${cop(sent.reduce((sum, x) => sum + x.row.amount, 0))} COP</strong><span>${sent.length} ${sent.length === 1 ? "aporte" : "aportes"} en ${supported.length} ${supported.length === 1 ? "proyecto" : "proyectos"}</span>${supported.some((x) => validatedImpact(x)) ? btn("seeOutcomes", icon("sprout") + " Ver resultados validados", "outline") : ""}</div>
 ${list.length ? `<div class="stack"><h2>Mis movimientos</h2>${list.map(({ project: x, row: r, index }) => `<div class="box stack"><h3>${esc(x.title)}</h3>${index >= 0 ? `<div class="line wraprow"><b>${cop(r.amount)}</b>${badge("Confirmado")}</div><small>${time(x.log[index].date)} · Bogotá</small>${btn("voucher:" + x.key + "|" + r.hash, icon("receipt") + "Ver comprobante", "outline")}${certificateAction(x, r)}` : `${card(r)}${r.status === "Enviado" ? "<p>Pendiente de comprobar el depósito.</p>" : ""}${btn("pick:" + x.key, "Ir a la campaña", "text")}`}</div>`).join("")}</div>` : '<p class="hint">Aún no hay aportes asociados a este perfil.</p>'}
 ${
   supported.length
     ? `<div class="stack" id="supportedResults"><h2>Avances de las campañas</h2><p>Las entregas se financian entre todos. Los avances corresponden a la campaña completa.</p>
 ${supported.map((x) => `<article class="box stack"><h3>${esc(x.title)}</h3>${x.targets ? resultsCard(x) : "<small>La organización aún no ha publicado indicadores de impacto.</small>"}${milestones(x)}${auditLink(x)}${btn("pick:" + x.key, "Consultar evidencias y pagos", "outline")}</article>`).join("")}</div>`
     : ""
 }
 <div class="stack">${btn("explore", "Explorar más proyectos")}</div></section>`;
}
function coachCard() {
  const r = p.coach;
  const complete = [0, 1, 2].every((i) => p.work?.[i]);
  const edit = page === "route" && !p.sealed && !p.requested;
  if (!edit && !r) return "";
  return `<section class="stack coaching" id="coach" tabindex="-1">
 <div class="line wraprow"><h3>${icon("sparkles")} Coach Renova IA</h3>${badge(r ? esc(r.engine) : vision ? "Gemini opcional" : "Modo local")}</div>
 ${
   !r
     ? `<p>${complete ? "Recibe una recomendación para cada práctica y revisa si tu propuesta es coherente." : "Completa las tres prácticas para revisar tu proyecto con el Coach."}</p>`
     : `
 <small>Evaluación del ${time(r.date)}${r.fallback ? " · Gemini no disponible. Usamos reglas locales." : ""}</small>
 ${r.modules.map((m, i) => `<article class="stack coachingItem"><div class="line wraprow"><b>${lessons[i][0]}</b>${badge(m.score + "/100", m.score >= 70 ? "" : "warm")}</div><p>${esc(m.feedback)}</p>${edit ? btn("lesson:" + i, "Mejorar respuesta " + icon("arrow-right"), "text mini") : ""}</article>`).join("")}
 ${r.alerts.length ? `<div class="caution"><b>Revisa estas diferencias</b><ul>${r.alerts.map((a) => "<li>" + esc(a) + "</li>").join("")}</ul></div>` : ""}
 <div class="hint"><b>Para pensar en tu proyecto</b><p>${esc(r.question)}</p></div>
 <small>${r.ready ? "Las tres prácticas alcanzaron 70 puntos sin alertas." : "Conviene revisar las alertas o las prácticas por debajo de 70."} Es una orientación. La fundación decide sobre el sello.</small>`
 }
 ${edit && complete ? btn("coach", r ? "Volver a evaluar" : "Revisar mis prácticas", "outline") : ""}
 </section>`;
}

function metricFields(values = {}, targets) {
  const keys = Object.keys(targets || indicators);
  return (
    '<div class="metrics">' +
    keys
      .map((key) => {
        const [label, unit] = indicators[key];
        const step = ["land", "waste"].includes(key) ? 0.01 : 1;
        return `<label>${label} (${unit})${targets ? "<small>Meta · " + qty(targets[key]) + "</small>" : ""}<input type="number" name="metric_${key}" step="${step}" min="${targets ? 0 : step}" max="10000000" value="${esc(values[key] ?? "")}" ${targets ? "required" : ""}></label>`;
      })
      .join("") +
    "</div>"
  );
}
function metricsFrom(fd) {
  const data = {};
  for (const key of Object.keys(indicators)) {
    const raw = fd.get("metric_" + key);
    if (raw !== null && raw !== "") data[key] = Number(raw);
  }
  return Object.keys(data).length ? data : undefined;
}
function qty(n) {
  return n.toLocaleString("es-CO", { maximumFractionDigits: 2 });
}
function metricQuantity(n, unit) {
  const singular = { jornadas: "jornada", personas: "persona", árboles: "árbol" };
  const label = n === 1 ? (singular[unit] ?? unit) : unit;
  return qty(n) + " " + label;
}
function metricCards(goals, values) {
  return (
    '<div class="metrics">' +
    Object.entries(goals)
      .map(([key, target]) => {
        const [label, unit, symbol] = indicators[key],
          value = values?.[key];
        return `<div class="impactMetric"><span>${icon(symbol)} ${label}</span><strong>${metricQuantity(value ?? target, unit)}</strong>${values ? '<progress aria-label="' + label + '" max="' + target + '" value="' + Math.min(target, value) + '"></progress><small>Meta · ' + metricQuantity(target, unit) + (value >= target ? " · Cumplida" : "") + "</small>" : ""}</div>`;
      })
      .join("") +
    "</div>"
  );
}
function reportBody(x, r) {
  return `${metricCards(x.targets, r.values)}<p>${esc(r.summary)}</p><div><b>Cómo se midió</b><p>${esc(r.method)}</p></div><small>Reportado el ${time(r.sent)}${r.status === "Validado" ? " · Validado por Fundación el " + time(r.reviewed) : ""} · Bogotá</small>`;
}
function resultsCard(x, owner = false) {
  const last = x.results?.at(-1),
    visible = owner ? last : validatedImpact(x);
  if (!x.targets && !owner) return "";
  const print =
    visible?.status === "Validado"
      ? btn(
          "resultsPrint:" + x.key,
          icon("printer") + " Informe de impacto",
          "outline",
        )
      : "";
  return `<section class="outcomes stack"><div class="line wraprow"><h3>${icon("sprout")} ${owner ? "Impacto de tu proyecto" : visible ? "Lo que logró la comunidad" : "Metas de impacto"}</h3>${visible ? badge(visible.status, visible.status === "Validado" ? "" : "warm") : ""}</div>
 ${visible ? reportBody(x, visible) : x.targets ? metricCards(x.targets) + "<small>Estas son las metas previstas. Aún no hay resultados validados.</small>" : "<p>Elige qué vas a medir para compartir los logros de tu comunidad.</p>"}
 ${x.targetsAdded ? "<small>Metas definidas después de publicar la campaña.</small>" : ""}
 ${owner && last?.status === "Devuelto" ? '<div class="caution"><b>Corrección solicitada</b><p>' + esc(last.reason) + "</p></div>" : ""}
 ${owner && last?.status === "Pendiente" ? "<small>Fundación revisará este informe antes de mostrarlo a los donantes.</small>" : ""}
 ${owner && last?.status !== "Pendiente" ? btn(x.targets ? "sendResults" : "setGoals", !x.targets ? "Definir metas de impacto" : !last ? "Registrar resultados" : last.status === "Devuelto" ? "Corregir resultados" : "Actualizar resultados") : ""}${print}</section>`;
}
function resultReview(x, r) {
  const prior = validatedImpact(x);
  return `<section class="box stack"><h3>Informe acumulado</h3>${reportBody(x, r)}
 ${prior && prior !== r ? "<details><summary>Comparar con la última validación</summary>" + reportBody(x, prior) + "</details>" : ""}
 <h3>Soporte para revisión</h3>${r.support.step !== undefined ? "<p>Hito · " + esc(x.steps[r.support.step].title) + "</p>" : ""}
 <small>Huella SHA-256 del archivo</small><code>${esc(r.support.hash)}</code>
 ${btn("resultFile:" + r.id, "Descargar soporte", "outline")}
 ${r.status === "Pendiente" ? btn("acceptResults:" + r.id, "Validar resultados") + btn("returnResults:" + r.id, "Solicitar correcciones", "outline") : r.status === "Devuelto" ? "<p>" + esc(r.reason) + "</p>" : btn("resultsPrint:" + x.key, "Informe de impacto")}
 ${
   x.results.length > 1
     ? "<details><summary>Historial de revisiones</summary>" +
       x.results
         .slice(0, -1)
         .reverse()
         .map(
           (v) =>
             "<p>" +
             time(v.reviewed) +
             " · " +
             v.status +
             " · " +
             esc(v.reason || "Validado por Fundación") +
             "</p>",
         )
         .join("") +
       "</details>"
     : ""
 }</section>`;
}
function outcomeSummary() {
  const { campaigns, totals } = impactTotals(projects);
  if (!campaigns) return "";
  return `<section class="outcomes stack"><h2>Impacto validado</h2><p>${campaigns} ${campaigns === 1 ? "campaña con resultados" : "campañas con resultados"}</p>${metricCards(totals)}<small>Último acumulado validado de cada campaña. Una persona puede participar en varios proyectos.</small>${btn("panel:results", "Consultar informes", "outline")}</section>`;
}
function reportForm() {
  const last = p.results?.at(-1);
  form(
    "Resultados de la comunidad",
    "sendResults",
    `<p>Registra el total desde el inicio, sin sumar de nuevo informes anteriores. Ingresa 0 si aún no hubo avances. Usa solo información agregada y ficticia.</p>
 <input type="hidden" name="previous" value="${last?.id || ""}">
 ${metricFields(last?.values, p.targets)}
 ${area("¿Qué cambió en la comunidad? · mínimo 15 caracteres", "summary", last?.summary, 500)}
 ${area("¿Cómo mediste los resultados? · mínimo 12 caracteres", "method", last?.method, 300)}
 <small>Estos textos serán públicos cuando Fundación los valide. Evita nombres, rostros y datos personales.</small>
 <label>Soporte<select name="source"><option value="">Adjuntar un archivo nuevo</option>${p.steps.map((s, i) => (s.approved && s.digest ? '<option value="' + i + '">Evidencia aprobada · ' + esc(s.title) + "</option>" : "")).join("")}</select></label>
 <label id="resultUpload">Acta o registro de medición · PDF, JPG o PNG hasta 2 MB<input type="file" name="file" required accept=".pdf,.jpg,.jpeg,.png"></label>
 <small>El soporte debe respaldar las cifras. Este informe no autoriza pagos ni se publica en Stellar.</small>`,
    "Enviar a Fundación",
  );
  const source = dialog.querySelector('[name="source"]');
  source.onchange = () => {
    $("#resultUpload").hidden = !!source.value;
    $("#resultUpload input").required = !source.value;
  };
}

// Las prácticas siguen abiertas a expedientes que ya habían empezado la Escuela.
let kit;
const routeOrder = () => p.learning?.route.order || [0, 1, 2];
function canDiagnose() {
  return (
    kit &&
    p?.org &&
    !p.learning &&
    !p.lessons.length &&
    !p.requested &&
    !p.sealed &&
    !p.id
  );
}
function canFinish() {
  return (
    kit &&
    p?.learning &&
    !p.learning.after &&
    p.lessons.length === 3 &&
    !p.requested &&
    !p.sealed &&
    !p.id
  );
}
function learningConsent(required = false) {
  return `<label class="choice"><input name="consent" type="checkbox" ${required ? "required" : ""}>Autorizo a Gemini a personalizar mi ruta con la línea de trabajo, nivel de autonomía, aciertos, temas por reforzar y, si existe, título del proyecto, meta y primer hito. Puede consumir cuota.</label>`;
}
function measureSchool(before) {
  const phase = before ? "before" : "after";
  const choose = (name, question, options) =>
    `<fieldset class="learnQuestion"><legend>${esc(question)}</legend>${options.map((v, i) => `<label class="choice"><input type="radio" name="${name}" required value="${i}">${esc(v)}</label>`).join("")}</fieldset>`;
  const cards = kit.modules
    .map(
      (title, i) => `<section class="quizStep stack" ${i ? "hidden" : ""}>
 <div class="line wraprow"><h3 tabindex="-1">${esc(title)}</h3>${badge(i + 1 + " de 3")}</div>
 <progress value="${i + 1}" max="3" aria-label="Sección"></progress>
 ${!i ? "<small>" + (before ? "Responde según lo que sabes hoy. Hay dos situaciones por módulo y una pregunta de experiencia que no suma puntos." : "Son seis situaciones nuevas. Se guardará una única medición final. Los aciertos no determinan tu sello.") + "</small>" : ""}
 ${before ? choose("level" + i, "¿Cómo trabajan hoy en esta área?", kit.contexts) : ""}
 ${kit[phase]
   .slice(i * 2, i * 2 + 2)
   .map((q, j) => choose("answer" + (i * 2 + j), q.question, q.options))
   .join("")}
 ${i === 2 && before ? (vision ? learningConsent() : "<small>Ruta con reglas locales. Gemini no está configurado en esta sesión.</small>") : ""}
 <div class="line">${i ? btn("quizBack", "Atrás", "outline") : ""}${i < 2 ? btn("quizNext", "Continuar") : '<button class="btn">' + (before ? "Ver mi ruta" : "Comparar resultados") + "</button>"}</div>
 </section>`,
    )
    .join("");
  modal(
    before ? "Diagnóstico inicial" : "Evaluación de cierre",
    '<form class="stack" data-action="' +
      (before ? "diagnose" : "finishSchool") +
      '">' +
      cards +
      "</form>",
  );
}
function turnQuiz(direction) {
  const cards = [...dialog.querySelectorAll(".quizStep")],
    i = cards.findIndex((s) => !s.hidden);
  if (direction > 0) {
    const missing = cards[i].querySelector("input:invalid");
    if (missing) {
      missing.reportValidity();
      return;
    }
  }
  const next = cards[i + direction];
  if (!next) return;
  cards[i].hidden = true;
  next.hidden = false;
  next.querySelector("h3").focus({ preventScroll: true });
  dialog.scrollTop = 0;
}
function comparison(learning) {
  const { before, after } = learning;
  const change = after ? after.total - before.total : 0;
  const delta =
    change === 0
      ? "Mismo total"
      : change > 0
        ? "+" + change + " aciertos"
        : change + " aciertos";
  const gap = (after || before).correct.flatMap((ok, i) =>
    ok ? [] : [kit.skills[i]],
  );
  return `<div class="learningScores stack">
 <div class="line wraprow"><h3>${after ? "Antes y después" : "Punto de partida"}</h3>${badge(after ? delta : before.total + " de 6 aciertos", change < 0 ? "warm" : "")}</div>
 ${after ? "<strong>De " + before.total + " a " + after.total + " aciertos de 6</strong>" : ""}
 <div class="scoreGrid"><b>Competencia</b><b>Antes</b><b>Después</b>
 ${kit.modules.map((label, i) => `<div><b>${label}</b><small>${kit.contexts[learning.context[i]]}</small></div><span>${before.counts[i]} / 2</span><span>${after ? after.counts[i] + " / 2" : "—"}</span>`).join("")}</div>
 <small>Inicio · ${time(before.date)}${after ? " · Cierre · " + time(after.date) : ""}. Mismo criterio, dos situaciones por módulo. La autonomía inicial es autodeclarada.</small>
 ${gap.length ? '<div class="hint"><b>Para reforzar</b><ul>' + gap.map((item) => "<li>" + esc(item) + "</li>").join("") + "</ul></div>" : "<p>Aplicaste correctamente las seis situaciones. Comparte el método con tu equipo.</p>"}
 <small>Esta medición orienta el aprendizaje. El Coach evalúa las prácticas por separado y Fundación decide sobre el sello.</small>
 </div>`;
}
function learningSummary() {
  if (!kit || !p.org) return "";
  const data = p.learning,
    editing = page === "route" && !p.sealed && !p.requested && !p.id;
  const past = (p.schoolHistory || [])
    .map(
      (v) =>
        "<details><summary>Medición anterior · " +
        esc(v.title) +
        "</summary>" +
        comparison(v) +
        "</details>",
    )
    .join("");
  if (!data) {
    if (editing && canDiagnose())
      return (
        past +
        '<div class="learningScores stack"><h3>¿Por dónde empezar?</h3><p>Responde tres secciones cortas antes de guardar tu primera práctica. Descubre qué fortalecer y compara tu avance al terminar.</p>' +
        btn("diagnose", "Hacer diagnóstico inicial") +
        "</div>"
      );
    return (
      past +
      "<small>Sin diagnóstico previo. No se puede calcular el cambio en este ciclo.</small>"
    );
  }
  const { route, after } = data;
  return (
    past +
    comparison(data) +
    `<div class="line wraprow"><h3>Ruta recomendada</h3>${badge(esc(route.engine))}</div>
 <p>${route.order.map((i) => kit.modules[i]).join(" → ")}</p>
 ${route.fallback ? '<p class="hint">Gemini no pudo responder. Conservamos tus aciertos y usamos una ruta local.</p>' : ""}
 ${editing && !after && vision ? btn("personalize", icon("sparkles") + " Personalizar con Gemini", "outline") : ""}
 ${editing && canFinish() ? btn("finishSchool", "Medir mi aprendizaje") : ""}`
  );
}

import {
  groupOf,
  institution,
  planOf,
  labelOf,
  proposalFields,
  ready,
  ledger,
  today,
} from "./management.js";
import { categories, validatedImpact } from "./donor.js";

export const orgViews = ["portfolio", "bank", "proposal", "finance"];
export function workspace({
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
  select,
  metricCards,
}) {
  const org = institution(projects, p);
  const list = groupOf(projects, p);
  const q = planOf(p);
  const text = (v) => esc(v).replaceAll("\n", "<br>");
  const section = (title, v) =>
    v
      ? `<section class="orgSection"><h3>${title}</h3><p>${text(v)}</p></section>`
      : "";
  const nav = () =>
    '<div class="orgLinks">' +
    [
      ["route", "Mi proyecto", "route"],
      ["portfolio", "Portafolio", "book-open"],
      ["bank", "Banco de proyectos", "folder-open"],
      ["finance", "Finanzas", "chart-column"],
    ]
      .map(([key, label, symbol]) =>
        btn(
          key,
          icon(symbol) + label,
          "orgTab",
          page === key || (page === "proposal" && key === "bank")
            ? 'aria-current="page"'
            : "",
        ),
      )
      .join("") +
    "</div>";
  const tools = (content) => '<div class="orgTools">' + content + "</div>";
  const print = () =>
    btn("saveDocument", icon("download") + " Descargar HTML", "outline") +
    btn("print", icon("printer") + " Guardar PDF", "outline");
  const pill = (x) =>
    badge(
      x.id
        ? "Publicada"
        : x.sealed
          ? "Con sello"
          : x.requested
            ? "En revisión"
            : "Borrador",
      x.id || x.sealed ? "" : "warm",
    );
  function hero(title, label, subtitle) {
    return `<div class="orgHero"><div class="orgMark">${org.logo ? '<img src="' + esc(org.logo) + '" alt="Logo institucional">' : icon("sprout")}</div><div><small>${esc(label)}</small><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div></div>`;
  }
  function portfolio() {
    const published = list.filter((x) => x.id);
    return (
      hero(org.name, "Portafolio institucional", org.town + " · " + org.line) +
      tools(
        btn("editInstitution", icon("pencil") + " Editar portafolio") + print(),
      ) +
      '<div class="box stack">' +
      section("Quiénes somos", org.mission) +
      section("Nuestra trayectoria", org.experience) +
      section("Logros", org.achievements) +
      section("Alianzas", org.partners) +
      (org.link
        ? '<a target="_blank" rel="noopener noreferrer" href="' +
          esc(org.link) +
          '">' +
          esc(org.link) +
          "</a>"
        : "") +
      "</div>" +
      "<h2>Proyectos publicados</h2>" +
      (published
        .map((x) => {
          const r = validatedImpact(x);
          return `<section class="box stack"><div class="line wraprow"><h3>${esc(x.title)}</h3>${x.sealed ? badge("Sello Renova del proyecto") : ""}</div><p>${esc(x.story)}</p><b>${cop(x.raised)} de ${cop(x.goal)} COP recaudados</b>${r ? "<small>Impacto validado por Fundación</small>" + metricCards(r.values) + "<p>" + text(r.summary) + "</p>" : ""}</section>`;
        })
        .join("") ||
        '<p class="hint">Aquí aparecerán las campañas que publiques. Los borradores quedan en el banco de proyectos.</p>') +
      "<small>Renova Ritmo · Portafolio de prueba. Las cifras financieras son ilustrativas.</small>"
    );
  }
  function bank() {
    return (
      hero(
        "Banco de proyectos",
        org.name,
        "Prepara propuestas para aliados y convocatorias, incluso antes de recaudar.",
      ) +
      tools(btn("addProject", icon("plus") + " Nuevo proyecto")) +
      list
        .map((x) => {
          const plan = planOf(x);
          return `<article class="box stack"><div class="line wraprow">${pill(x)}${badge(ready(x) ? "Ficha completa" : x.proposal ? "Ficha en preparación" : "Sin ficha", ready(x) ? "" : "warm")}</div><h2>${esc(labelOf(x))}</h2><p>${esc(x.proposal?.call || plan?.story || "Define la meta, el presupuesto y los entregables para empezar.")}</p>${plan ? "<b>" + cop(plan.goal) + " COP · " + plan.steps.length + " hitos</b>" : ""}${tools((plan ? btn("proposal:" + x.key, "Ver ficha de convocatoria") : "") + btn("pick:" + x.key, plan ? "Abrir proyecto" : "Preparar plan", "outline") + (plan ? btn("finance:" + x.key, "Ver finanzas", "text") : ""))}</article>`;
        })
        .join("")
    );
  }
  function proposal() {
    if (!q) return bank();
    const d = p.proposal || {};
    return (
      hero(
        q.title,
        org.name + " · " + org.town,
        d.call || "Ficha de convocatoria",
      ) +
      tools(
        btn("editProposal", icon("pencil") + " Preparar ficha") +
          print() +
          btn("bank", "Volver al banco", "text"),
      ) +
      '<div class="line wraprow">' +
      pill(p) +
      badge(
        ready(p)
          ? "Ficha completa"
          : "Borrador · faltan datos o presupuesto por asignar",
        ready(p) ? "" : "warm",
      ) +
      "</div>" +
      '<div class="box stack">' +
      section("Resumen", q.story) +
      Object.entries(proposalFields)
        .slice(1)
        .map(([key, label]) => section(label, d[key] || "Pendiente"))
        .join("") +
      "</div>" +
      (p.targets || q.targets
        ? "<h2>Metas de impacto</h2>" + metricCards(p.targets || q.targets)
        : "") +
      "<h2>Cronograma y presupuesto</h2>" +
      q.steps
        .map((h, i) => {
          const s = d.schedule?.[i],
            lines = s?.items || [];
          const diff =
            h.amount - lines.reduce((n, v) => n + v.units * v.price, 0);
          return `<article class="box stack"><h3>${i + 1}. ${esc(h.title)}</h3><b>${esc(s?.from || "Inicio pendiente")} → ${esc(s?.until || "Fin pendiente")}</b><p>${text(s?.activity || "Actividad por definir")}</p><p>Entregable · ${esc(h.deliverable)}</p>${lines.map((v) => '<div class="line wraprow"><span>' + esc(v.concept || "Concepto pendiente") + " · " + (v.units || 0) + " × " + cop(v.price || 0) + "</span><b>" + cop(v.units * v.price) + "</b></div>").join("")}<strong>Presupuesto bruto · ${cop(h.amount)} COP</strong>${diff ? "<small>Por distribuir · " + cop(diff) + "</small>" : ""}</article>`;
        })
        .join("") +
      `<div class="netPlan stack"><b>Meta bruta · ${cop(q.goal)} COP</b><span>Neto previsto · ${cop(ledger(p).expected)} COP</span><small>Presupuesto ilustrativo. El desglose reparte los importes brutos. Considera la comisión al financiar los gastos. La ficha no se envía automáticamente a ninguna entidad.</small></div>`
    );
  }
  function compareProjects() {
    if (list.length < 2) return "";
    const records = list.map((x) => ({ x, l: ledger(x) }));
    const total = (key) =>
      records.reduce((n, r) => n + Math.round(r.l[key] * 1000), 0) / 1000;
    return (
      '<section class="box stack"><h2>Finanzas de la organización</h2><small>Totales de los proyectos de este portafolio. Los borradores no aportan fondos y cada campaña conserva su propio saldo.</small><div class="moneyGrid">' +
      [
        ["Custodia", "held"],
        ["Recibido neto", "received"],
        ["Gastos", "spent"],
      ]
        .map(
          ([label, key]) =>
            "<div><small>" +
            label +
            "</small><strong>" +
            cop(total(key)) +
            "</strong></div>",
        )
        .join("") +
      "</div>" +
      records
        .map(
          ({ x, l }) =>
            '<div class="line wraprow"><div><b>' +
            esc(labelOf(x)) +
            "</b><p>" +
            (x.id
              ? "Neto " + cop(l.received) + " · Gastos " + cop(l.spent)
              : "Borrador · Presupuesto " + cop(l.budget)) +
            "</p></div>" +
            (x.key === p.key
              ? badge("Proyecto actual")
              : tools(btn("finance:" + x.key, "Consultar", "text"))) +
            "</div>",
        )
        .join("") +
      "</section>"
    );
  }
  function finance() {
    const l = ledger(p);
    const closed = p.expenses || [];
    const stats = [
      ["Presupuesto bruto", l.budget],
      ["En custodia", l.held],
      ["Liberado bruto", l.released],
      ["Comisiones", l.fee],
      ["Recibido neto", l.received],
      ["Gastos reportados", l.spent],
    ];
    return (
      hero("Tablero financiero", org.name, labelOf(p)) +
      tools(
        btn("bank", "Cambiar proyecto", "outline") +
          print() +
          (l.released
            ? btn("addExpense", icon("plus") + " Registrar gasto")
            : ""),
      ) +
      compareProjects() +
      `<h2>Proyecto · ${esc(labelOf(p))}</h2><div class="cashSummary"><div><span>${l.available < 0 ? "Gastos sin cubrir" : "Disponible del neto recibido"}</span><strong>${cop(Math.abs(l.available))} COP</strong></div><small>Neto recibido menos gastos activos. La custodia sigue en el escrow. Las tarifas de red se pagan aparte.</small></div>
 <div class="moneyGrid">${stats.map(([label, n]) => "<div><small>" + label + "</small><strong>" + cop(n) + "</strong></div>").join("")}</div>
 <small>Valores ilustrativos en COP. Recaudado · ${cop(p.raised)}. Pendiente de recaudar · ${cop(l.budget - p.raised)}. Neto previsto al completar todos los pagos · ${cop(l.expected)}.</small>
 <h2>Presupuesto y ejecución</h2>${
   l.rows.length
     ? l.rows
         .map((h, i) => {
           const diff = (h.received - h.spent * 1000) / 1000;
           return (
             '<section class="box stack"><div class="line wraprow"><h3>' +
             esc(h.title) +
             "</h3>" +
             badge(
               h.released ? "Pagado" : "Sin desembolso",
               h.released ? "" : "warm",
             ) +
             "</div><p>Bruto " +
             cop(h.budget) +
             " · Neto previsto " +
             cop(h.expected / 1000) +
             '</p><div class="line wraprow"><span>Recibido ' +
             cop(h.received / 1000) +
             "</span><b>Gastado " +
             cop(h.spent) +
             '</b></div><progress max="' +
             h.expected +
             '" value="' +
             Math.min(h.expected, h.spent * 1000) +
             '" aria-label="Gasto frente al neto previsto"></progress><b>' +
             (diff < 0 ? "Exceso sobre recibido " : "Disponible ") +
             cop(Math.abs(diff)) +
             "</b>" +
             (h.released
               ? tools(btn("addExpense:" + i, "Registrar gasto", "text"))
               : "") +
             "</section>"
           );
         })
         .join("")
     : "<p>Guarda el plan para ver el presupuesto por hito.</p>"
 }
 <h2>Registro de gastos</h2><p>Este registro lo lleva la organización. No genera transacciones en Stellar ni acredita gastos ante la Fundación.</p>
 ${closed.map((r) => '<section class="box stack"><div class="line wraprow"><b>' + esc(r.concept) + "</b>" + cop(r.amount) + "</div><small>" + esc(r.date) + " · " + esc(l.rows[r.step].title) + " · " + esc(r.reference) + "</small>" + (r.voided ? "<b>Anulado · " + esc(r.reason) + "</b>" : tools(btn("voidExpense:" + r.id, "Anular gasto", "text"))) + "</section>").join("") || '<p class="hint">Sin gastos registrados. Puedes registrar gastos cuando Tesorería libere un hito.</p>'}`
    );
  }
  function render() {
    return (
      '<section class="orgSpace stack">' +
      nav() +
      { portfolio, bank, proposal, finance }[page]() +
      "</section>"
    );
  }

  function line(v = {}) {
    return `<div class="costItem"><label>Concepto<input name="concept" maxlength="100" value="${esc(v.concept)}"></label><label>Cantidad<input name="units" type="number" min="1" max="10000000" value="${v.units ?? ""}"></label><label>Precio unitario<input name="price" type="number" min="1" max="10000000" value="${v.price ?? ""}"></label>${btn("removeCost", "Quitar", "text")}</div>`;
  }
  function scheduled(h, i) {
    const s = p.proposal?.schedule[i] || {};
    return `<fieldset class="allocation stack"><legend>${i + 1}. ${esc(h.title)}</legend><small>${esc(h.deliverable)} · ${cop(h.amount)}</small><label>Actividad<input name="activity" maxlength="240" value="${esc(s.activity)}"></label>
 <div class="costDates"><label>Inicio<input type="date" name="from" value="${s.from || ""}"></label><label>Fin<input type="date" name="until" value="${s.until || ""}"></label></div>
 <div class="items">${(s.items || [{ concept: h.title, units: 1, price: h.amount }]).map(line).join("")}</div>${btn("addCost", "Añadir concepto", "outline")}<output aria-live="polite"></output></fieldset>`;
  }
  function readSchedule() {
    return Array.from(
      document.querySelectorAll("dialog .allocation"),
      (row, i) => {
        const input = (name) =>
          row.querySelector('[name="' + name + '"]').value;
        const items = Array.from(row.querySelectorAll(".costItem"), (node) => ({
          concept: node.querySelector("[name=concept]").value,
          units: Number(node.querySelector("[name=units]").value) || null,
          price: Number(node.querySelector("[name=price]").value) || null,
        }));
        const h = q.steps[i],
          diff = h.amount - items.reduce((n, v) => n + v.units * v.price, 0);
        row.querySelector("output").textContent =
          diff < 0
            ? "Exceso de " + cop(-diff)
            : diff
              ? "Faltan " + cop(diff)
              : "✓ Presupuesto distribuido";
        return {
          title: h.title,
          amount: h.amount,
          from: input("from"),
          until: input("until"),
          activity: input("activity"),
          items,
        };
      },
    );
  }
  function act(a, k, b) {
    if (orgViews.includes(a)) {
      if (k) select(k);
      goto(a);
      return true;
    }
    switch (a) {
      case "saveDocument": {
        const article = document.querySelector(".orgSpace").cloneNode(true);
        article
          .querySelectorAll(".orgTools,.orgLinks,button,svg")
          .forEach((node) => node.remove());
        const label = {
          portfolio: "Portafolio",
          proposal: "Convocatoria",
          finance: "Finanzas",
        }[page];
        const html =
          '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; img-src data:"><title>' +
          label +
          " · " +
          esc(org.name) +
          "</title><style>body{font:16px/1.55 system-ui;color:#123f34;max-width:820px;margin:5% auto;padding:18px;overflow-wrap:anywhere}.orgHero,.cashSummary{background:#e4f3e7;border-radius:20px;padding:22px}img{max-width:120px;max-height:95px}.box,.netPlan,.moneyGrid,.metrics{border:1px solid #c9dfcf;border-radius:15px;padding:16px;margin:18px 0}.moneyGrid,.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:16px}strong,b,small,.netPlan span,.pill{display:block}h1,h2,h3{line-height:1.2}small{color:#42615c}.line{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}section,article{break-inside:avoid}progress{max-width:100%;accent-color:#154}</style><body>" +
          article.outerHTML +
          "</body></html>";
        const url = URL.createObjectURL(
          new Blob([html], { type: "text/html;charset=utf-8" }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "Renova-" + label + "-" + today() + ".html";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        break;
      }
      case "editInstitution":
        form(
          "Editar portafolio",
          "saveInstitution",
          `<p>Los cambios se verán en el portafolio compartido y en los proyectos nuevos. Se conserva el expediente original de cada campaña.</p>
 <label>Logo opcional · PNG o JPG, máximo 2 MB<input type="file" accept="image/png,image/jpeg" name="image"></label>
 ${org.logo ? '<label class="choice"><input type="checkbox" name="removeLogo"> Quitar logo</label>' : ""}
 ${field("Nombre institucional", "name", org.name, 55)}${field("Municipio", "town", org.town)}
 <label>Línea de trabajo<select name="line">${categories.map((v) => "<option " + (v === org.line ? "selected" : "") + ">" + v + "</option>").join("")}</select></label>
 ${area("Quiénes somos · mínimo 20 caracteres", "mission", org.mission, 360)}
 ${area("Trayectoria · mínimo 12 caracteres", "experience", org.experience, 240)}
 <label>Logros<textarea name="achievements" maxlength="500">${esc(org.achievements)}</textarea></label>
 <label>Aliados<textarea name="partners" maxlength="300">${esc(org.partners)}</textarea></label>
 <label>Sitio o red social · https<input type="url" name="link" maxlength="240" value="${esc(org.link)}"></label>`,
          "Guardar portafolio",
        );
        break;
      case "addProject":
        form(
          "Nuevo proyecto",
          "addProject",
          "<p>Usaremos el perfil de " +
            esc(org.name) +
            ". Este proyecto tendrá su propio presupuesto, documentación y revisión del sello.</p>" +
            field("Título provisional", "draftTitle", ""),
          "Crear borrador",
        );
        break;
      case "editProposal":
        form(
          "Ficha de convocatoria",
          "saveProposal",
          "<p>Guarda un borrador para continuar después. Completa todos los campos y distribuye el presupuesto de cada hito para terminar la ficha.</p>" +
            Object.entries(proposalFields)
              .map(
                ([key, label]) =>
                  "<label>" +
                  label +
                  '<textarea name="' +
                  key +
                  '" maxlength="' +
                  (key === "call" ? 100 : 600) +
                  '">' +
                  esc(p.proposal?.[key]) +
                  "</textarea></label>",
              )
              .join("") +
            q.steps.map(scheduled).join(""),
          "Guardar ficha",
        );
        document.querySelector("dialog form").oninput = readSchedule;
        readSchedule();
        break;
      case "addCost": {
        const holder = b.closest(".allocation").querySelector(".items");
        if (holder.children.length >= 12)
          throw Error("Máximo 12 conceptos por hito.");
        holder.insertAdjacentHTML("beforeend", line());
        readSchedule();
        break;
      }
      case "removeCost":
        b.closest(".costItem").remove();
        readSchedule();
        break;
      case "addExpense":
        form(
          "Registrar gasto",
          "addExpense",
          `<p>Usa referencias ficticias, sin datos personales. Se mostrarán los gastos que superen el neto disponible.</p>
 <label>Hito pagado<select name="step" required>${p.steps.map((h, i) => (h.released ? '<option value="' + i + '" ' + (String(i) === k ? "selected" : "") + ">" + esc(h.title) + "</option>" : "")).join("")}</select></label>
 <label>Fecha del gasto<input type="date" name="date" required value="${today()}" max="${today()}"></label>
 ${field("Concepto", "concept", "", 120)}${num("Valor en COP", "amount", "")}${field("Referencia del soporte", "reference", "")}`,
          "Guardar gasto",
        );
        break;
      case "voidExpense":
        form(
          "Anular gasto",
          "voidExpense:" + k,
          "<p>Se conservará el registro original y se recalculará el disponible.</p>" +
            area("Motivo · mínimo 8 caracteres", "reason", "", 180),
          "Confirmar anulación",
        );
        break;
      default:
        return false;
    }
    return true;
  }
  async function submit(action, id, d) {
    if (action === "saveInstitution") {
      if (d.image.size) {
        if (
          d.image.size > 2000000 ||
          !["image/png", "image/jpeg"].includes(d.image.type)
        )
          throw Error("Selecciona PNG o JPG de hasta 2 MB.");
        const image = await createImageBitmap(d.image);
        const scale = Math.min(1, 300 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        image.close();
        d.logo = canvas.toDataURL("image/jpeg", 0.85);
      } else if (d.removeLogo) d.logo = "";
      delete d.image;
    } else if (action === "saveProposal") d.schedule = readSchedule();
    else if (action === "addExpense") {
      d.step = Number(d.step);
      d.amount = Number(d.amount);
    } else if (action === "voidExpense") d.id = id;
    else if (action !== "addProject") return false;
    await post({ ...d, action });
    if (action === "addProject") goto("route");
    notice(
      {
        saveInstitution: "Portafolio actualizado.",
        saveProposal: "Ficha guardada.",
        addExpense: "Gasto registrado.",
        voidExpense: "Gasto anulado.",
        addProject: "Borrador creado. Prepara el plan del proyecto.",
      }[action],
    );
    return true;
  }
  return { render, nav, act, submit };
}

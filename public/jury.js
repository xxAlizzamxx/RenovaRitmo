const $ = (s) => document.querySelector(s);
let replay = !live,
  step = 0,
  current = { stage: 0, busy: true },
  reportUrl;
const items = ["Dos tambores", "Equipo de sonido", "Jornada de reciclaje"];
const amounts = [50, 25, 25],
  order = [1, 0, 2];
const chapters = [
  [
    "El reto",
    "¿Cómo sabemos a dónde va cada aporte?",
    "EcoRitmo quiere llevar la música y el reciclaje a los barrios de Barranquilla. Necesita un millón de pesos. Reciclando Sonrisas debe poder explicar cada desembolso.",
    "Crear proyecto",
  ],
  [
    "Organización",
    "Tambores para el cambio",
    "El colectivo presenta su RUT, Cámara de Comercio y aval comunitario. Divide su meta en tres entregas que la Fundación podrá comprobar.",
    "Completar Escuela y otorgar sello",
  ],
  [
    "Fundación",
    "Un proyecto listo para recaudar",
    "El colectivo practica cómo convocar a su comunidad, definir entregables y registrar gastos. La Fundación revisa el expediente antes de otorgar el Sello Renova.",
    "Publicar en Stellar",
  ],
  [
    "Organización",
    "Tres hitos, un contrato",
    "Trustless Work crea una custodia en Stellar Testnet. La Fundación aprueba la evidencia y una cuenta distinta de Tesorería firma cada pago.",
    "Solicitar aporte de 100 XLM",
  ],
  [
    "Fundación",
    "El aporte queda en revisión",
    "Luna declara que el dinero proviene de ahorros. El monto activa dos alertas de prueba. Renova bloquea el intento de donar mientras la Fundación revisa el origen.",
    "Autorizar y donar 100 XLM",
  ],
  [
    "Donante",
    "¡Meta alcanzada!",
    "El aporte ya está en custodia. El colectivo aún no ha recibido fondos. El sonido llegó primero, así que vamos a comprobar esa entrega antes que los tambores.",
    "Presentar soporte de sonido",
  ],
];
for (const [pos, i] of order.entries()) {
  const name = items[i].toLowerCase(),
    amount = amounts[i];
  chapters.push(
    [
      "Organización",
      "La prueba de la entrega",
      "El soporte ficticio de " +
        name +
        " se guarda fuera de la cadena. El contrato registra su huella SHA-256. La Fundación compara el archivo original y decide.",
      "Aprobar evidencia del hito " + (i + 1),
    ],
    [
      "Fundación",
      "Aprobado, aún en custodia",
      "La aprobación de " +
        name +
        " ya está en Stellar. El saldo sigue intacto hasta que Tesorería firme el pago de este hito.",
      "Firmar pago de " + amount + " XLM",
    ],
    [
      pos === 2 ? "Rendición de cuentas" : "Tesorería",
      [
        "El sonido llegó primero",
        "Ya tenemos los tambores",
        "Cada aporte tiene un destino",
      ][pos],
      [
        "Se liberaron 25 XLM para el sonido. Los otros 75 siguen en custodia. El colectivo pudo avanzar sin esperar las demás entregas.",
        "El segundo pago cubre los dos tambores. Quedan 25 XLM para realizar la primera jornada de reciclaje.",
        "De los 100 XLM aportados, el colectivo recibió 99,7 y la comisión fue de 0,3. El informe permite verificar los pagos y las huellas de los tres soportes.",
      ][pos],
      [
        "Presentar soporte de tambores",
        "Presentar soporte de la jornada",
        "Descargar informe verificable",
      ][pos],
    ],
  );
}
const row = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`;
const tx = (hash, label, type = "tx") =>
  `<a href="https://stellar.expert/explorer/testnet/${type}/${hash}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
function board(n, data) {
  if (!n)
    return `<img class="cover" src="${cover}" alt="Tambores, hojas y un parlante"><div class="caption"><b>Tambores para el cambio</b>EcoRitmo · Barranquilla</div>`;
  const pos = Math.floor((n - 6) / 3),
    index = order[pos],
    h = data.steps?.[index],
    phase = (n - 6) % 3;
  const paid = replay
    ? n >= 14
      ? 100
      : n >= 11
        ? 75
        : n >= 8
          ? 25
          : 0
    : data.paid / 10000;
  const custody = n >= 5 ? 100 - paid : 0;
  const budget = items
    .map((title, i) =>
      row(
        (n > 2 ? (n >= 8 + 3 * order.indexOf(i) ? "✓ " : "○ ") : "") +
          (i + 1) +
          ". " +
          title,
        n <= 2 ? "$" + amounts[i] * 10 + ".000" : amounts[i] + " XLM",
      ),
    )
    .join("");
  if (n === 1)
    return (
      "<h2>Presupuesto del proyecto</h2>" +
      budget +
      row("Meta en COP", "$1.000.000")
    );
  if (n === 2)
    return (
      '<div class="seal">✓ Sello Renova</div>' +
      row("Marketing digital", "Convocatoria ✓") +
      row("Formulación", "Entregables ✓") +
      row("Contabilidad", "Presupuesto ✓")
    );
  if (n === 4)
    return (
      '<div class="flag">Revisión pendiente</div>' +
      row("Monto individual alto", "100 XLM") +
      row("Acumulado diario elevado", "100 XLM") +
      row("Fondos enviados", "0 XLM")
    );
  const pool = `<small>En custodia</small><strong>${custody} XLM</strong><div class="bar"><i style="width:${custody}%"></i></div>`;
  if (n === 3 || n === 5)
    return (
      pool +
      budget +
      '<div class="links">' +
      tx(data.id, "Contrato", "contract") +
      tx(n === 3 ? data.deploy : data.fund, n === 3 ? "Creación" : "Depósito") +
      "</div>"
    );
  const links =
    tx(h.submitted, "Evidencia") +
    (phase >= 1 ? tx(h.approved, "Aprobación") : "") +
    (phase === 2 ? tx(h.released, "Pago") : "");
  if (n === 14)
    return (
      pool +
      budget +
      '<div class="links">' +
      tx(data.id, "Contrato", "contract") +
      order.map((i) => tx(data.steps[i].released, "Pago " + (i + 1))).join("") +
      "</div>"
    );
  if (!phase)
    return `<div class="flag">${{ yellow: "Revisión manual", red: "Inconsistente", green: "Coherente" }[h.level]} · Lectura local</div><h2>${items[index]}</h2><p>${h.code}</p><details><summary>¿Cómo se prueba con una foto?</summary><p>Escribe este código a mano y fotografía el papel junto al objeto. Con permiso, Gemini revisa ambos. En este ensayo usamos un documento de texto.</p></details><details><summary>Ver soporte ficticio</summary><pre id="fixture"></pre></details><small>Huella del soporte en Stellar</small><code>${h.digest}</code><div class="links">${links}</div>`;
  return (
    pool +
    row("Hito " + (index + 1), items[index]) +
    row(
      phase === 1 ? "Pendiente de firma" : "Pago bruto",
      amounts[index] + " XLM",
    ) +
    (phase === 2
      ? row(
          "Neto al colectivo",
          String(amounts[index] * 0.997).replace(".", ",") + " XLM",
        )
      : "") +
    '<div class="links">' +
    links +
    "</div>"
  );
}
function render() {
  const data = replay ? saved : current,
    n = replay ? step : current.stage;
  const [role, title, desc, next] = chapters[n],
    busy = !replay && current.busy,
    failed = !replay && current.failed;
  $("#mode").textContent = replay
    ? "Reproducción · Testnet"
    : "En vivo · Testnet";
  $("main").innerHTML =
    `<section><article><small>${role} · ${n + 1} / 15</small><h1>${title}</h1><p>${desc}</p></article>
 <aside class="${n ? "" : "photo"}">${board(n, data)}</aside></section>
 <div class="dots" aria-label="Progreso">${chapters.map((c, i) => (replay ? `<button title="${c[1]}" aria-label="Paso ${i + 1}" class="${i <= n ? "on" : ""}" data-step="${i}"></button>` : `<i class="${i <= n ? "on" : ""}"></i>`)).join("")}</div>
 <footer><div>${replay ? '<button id="back" ' + (!n ? "disabled" : "") + ">← Atrás</button>" : ""}${live ? `<button id="toggle">${replay ? "Volver al vivo" : "Ver ensayo guardado"}</button>` : ""}${n === 14 && replay ? '<button data-step="0">Reiniciar</button>' : ""}</div>
 <button class="primary" id="next" ${busy || failed ? "disabled" : ""}>${busy ? "Procesando…" : failed ? "Ensayo detenido" : n === 14 ? next : (replay ? ["Conocer el proyecto", "Ver el sello", "Ver contrato", "Revisar aporte", "Ver depósito", "Ver soporte de sonido", "Ver aprobación", "Ver pago", "Ver soporte de tambores", "Ver aprobación", "Ver pago", "Ver soporte de jornada", "Ver aprobación", "Ver pago"][n] : next) + " →"}</button></footer>
 <p class="note" role="status">${failed ? "No se pudo confirmar el paso. Revisa la consola y el contrato antes de repetir. Puedes continuar con el ensayo guardado." : replay ? "Reproducción de operaciones confirmadas en Stellar Testnet · Sin nuevas operaciones · Usa ← y → para avanzar o volver." : "Acciones automatizadas con cuentas ficticias en Stellar Testnet · Sin dinero real."} ${n === 14 ? "Los datos guardados son locales. Verificar en Stellar requiere conexión." : "1 XLM representa $10.000 COP en esta demo."}</p>`;
  if ($("#fixture"))
    $("#fixture").textContent = data.steps[order[(n - 6) / 3]].proof;
  if (
    [5, 8, 11, 14].includes(n) &&
    !busy &&
    !failed &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    for (let j = 0; j < 44; j++) {
      const f = document.createElement("i");
      f.className = "confetti";
      f.style.left = Math.random() * 100 + "%";
      f.style.background = ["#ffbe35", "#009873", "#ff693d"][j % 3];
      document.body.append(f);
      f.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(105vh) rotate(600deg)" },
        ],
        { duration: 1150 + Math.random() * 900, delay: Math.random() * 300 },
      ).finished.then(() => f.remove());
    }
  }
}
async function sync(advance = false) {
  const expected = current.stage;
  current.busy = true;
  if (!replay) render();
  try {
    if (advance)
      await fetch("/avanzar/" + expected, {
        method: "POST",
        headers: { "X-Renova": "jurado" },
      });
    do {
      current = await (await fetch("/estado", { cache: "no-store" })).json();
      if (current.busy) await new Promise((ok) => setTimeout(ok, 650));
    } while (current.busy);
  } catch {
    current = { ...current, busy: false, failed: true };
  }
  if (!replay) render();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.id === "toggle") {
    replay = !replay;
    step = current.stage;
  } else if (b.dataset.step) step = Number(b.dataset.step);
  else if (b.id === "back") step--;
  else if (b.id === "next") {
    if ((replay ? step : current.stage) === 14) {
      if (reportUrl) URL.revokeObjectURL(reportUrl);
      const a = document.createElement("a");
      reportUrl = URL.createObjectURL(
        new Blob([(replay ? saved : current).html], { type: "text/html" }),
      );
      a.href = reportUrl;
      a.download = "Renova-informe.html";
      a.click();
      return;
    }
    if (!replay) return sync(true);
    step++;
  }
  render();
});
document.addEventListener("keydown", (e) => {
  if (!replay || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowRight" && step < 14) $("#next").click();
  if (e.key === "ArrowLeft") $("#back").click();
});
if (live) sync();
else render();

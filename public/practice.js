// Retos opcionales sobre una ejecución confirmada. Solo viven en esta pestaña.
const challenges = {
  1: [
    "Si pagamos los tambores primero, ¿cuánto queda de la meta?",
    ["$250.000", "$500.000", "$750.000"],
    1,
    "De un millón se restan $500.000. La diferencia sigue protegida.",
  ],
  2: [
    "¿Quién decide si la organización recibe el sello?",
    ["El Coach", "La Fundación"],
    1,
    "El Coach recomienda. La Fundación revisa documentos y prácticas.",
  ],
  4: [
    "Hay dos alertas de riesgo. ¿Qué haces?",
    ["Revisar antes de enviar", "Depositar de inmediato"],
    0,
    "La autorización permite al donante confirmar el envío. Por sí sola no mueve fondos.",
  ],
  5: [
    "El parlante ya llegó. ¿Qué hito revisas primero?",
    ["Tambores", "Sonido", "Todos a la vez"],
    1,
    "El segundo hito tiene presupuesto propio y puede pagarse antes del primero.",
  ],
  6: [
    "Una foto muestra el parlante pero falta el código. ¿Cómo respondes?",
    ["Pedir otra foto", "Aprobar sin comprobar"],
    0,
    "Pide una foto del objeto junto al papel manuscrito. El código ayuda a revisar el origen de la imagen.",
  ],
  7: [
    "La Fundación aprobó. ¿Cuánto dinero salió?",
    ["25 USDC", "100 USDC", "0 USDC"],
    2,
    "Tesorería todavía debe firmar la liberación.",
  ],
  8: [
    "¿Qué sigue protegido después del primer pago?",
    ["75 USDC", "50 USDC"],
    0,
    "Quedan 50 para tambores y 25 para la jornada.",
  ],
  11: [
    "¿Cuánto falta por pagar?",
    ["Nada", "25 USDC"],
    1,
    "Falta el hito de la jornada comunitaria.",
  ],
  13: [
    "¿Es suficiente una huella de archivo para probar una entrega física?",
    ["Sí", "No"],
    1,
    "La huella comprueba la integridad. La Fundación revisa si lo entregado cumple el compromiso.",
  ],
};
function practice() {
  const article = document.querySelector("article");
  if (!article || article.querySelector(".quiz")) return;
  if (step === 14) {
    article.insertAdjacentHTML(
      "beforeend",
      '<div class="quiz"><a href="./#foundation/payments">Explorar los tres pagos →</a></div>',
    );
    return;
  }
  const challenge = challenges[step];
  if (!challenge) return;
  const [question, options, correct, explanation] = challenge;
  const box = document.createElement("div");
  box.className = "quiz";
  box.innerHTML =
    "<b>" +
    question +
    "</b><div>" +
    options
      .map(
        (opt, i) =>
          '<button type="button" data-choice="' + i + '">' + opt + "</button>",
      )
      .join("") +
    '</div><small role="status"></small>';
  box.addEventListener("click", (e) => {
    const choice = e.target.dataset.choice;
    if (choice === undefined) return;
    const ok = Number(choice) === correct;
    box
      .querySelectorAll("button")
      .forEach((b) => b.classList.remove("right", "retry"));
    e.target.classList.add(ok ? "right" : "retry");
    box.querySelector("small").textContent = ok
      ? "¡Correcto! " + explanation
      : "Vuelve a intentarlo. " + explanation;
  });
  article.append(box);
}
new MutationObserver(practice).observe(document.querySelector("main"), {
  childList: true,
});
practice();

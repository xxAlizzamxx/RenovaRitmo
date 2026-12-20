export function giftStatus(r, now = Date.now()) {
  return ["Pendiente", "Autorizado"].includes(r.status) &&
    now - r.date >= 86400000
    ? "Vencido"
    : r.status;
}

export function portfolio(projects, now = Date.now()) {
  const sections = {
    orgs: [],
    campaigns: [],
    gifts: [],
    certificates: [],
    results: [],
    proofs: [],
    payments: [],
  };
  let raised = 0,
    paid = 0,
    review = 0;
  for (const project of projects) {
    const x = project;
    const add = (area, status, title, detail, task = "", ref = "") =>
      sections[area].push({
        area,
        project,
        status,
        title,
        detail,
        task,
        ref: String(ref),
      });
    add(
      "orgs",
      x.sealed
        ? "Con sello"
        : x.requested
          ? "Por revisar"
          : x.feedback
            ? "En corrección"
            : "En formación",
      x.name,
      x.org?.town || x.title || "Perfil inicial",
      !x.sealed && x.requested ? "Revisar solicitud de sello" : "",
    );
    if (!x.id) continue;
    raised += x.raised;
    paid += x.paid;
    add(
      "campaigns",
      x.paid >= x.goal
        ? "Finalizada"
        : x.raised >= x.goal
          ? "Meta alcanzada"
          : "En recaudo",
      x.title,
      x.name,
    );
    const last = x.results?.at(-1);
    if (last)
      add(
        "results",
        last.status,
        x.title,
        last,
        last.status === "Pendiente" ? "Validar impacto" : "",
        last.id,
      );
    const deposits = new Set();
    x.log.forEach((event, i) => {
      if (!event.donation) return;
      const request = x.requests?.find((r) => r.hash && r.hash === event.hash);
      if (event.hash) deposits.add(event.hash);
      add(
        "gifts",
        "Confirmado",
        request?.profile || "Aporte confirmado",
        event,
        "",
        "tx-" + (event.hash || i),
      );
    });
    for (const r of x.requests || []) {
      if (r.certificate && r.hash && deposits.has(r.hash)) {
        const c = r.certificate;
        add(
          "certificates",
          c.status,
          r.profile,
          r,
          c.status === "Pendiente" ? "Revisar certificado" : "",
          r.id,
        );
      }
      if (r.hash && deposits.has(r.hash)) continue;
      const status = giftStatus(r, now);
      if (status === "Pendiente") review += r.amount;
      add(
        "gifts",
        status,
        r.profile,
        r,
        status === "Pendiente"
          ? "Revisar aporte"
          : status === "Por conciliar"
            ? "Verificar depósito"
            : "",
        "req-" + r.id,
      );
    }
    x.steps.forEach((step, i) => {
      const title = step.title;
      if (step.digest || step.note)
        add(
          "proofs",
          step.released || step.approved
            ? "Aprobada"
            : step.digest
              ? "Por revisar"
              : "En corrección",
          title,
          step,
          step.digest && !step.approved && !step.released
            ? "Revisar evidencia"
            : "",
          i,
        );
      if (step.released || step.approved)
        add(
          "payments",
          step.released ? "Pagado" : "Por firmar",
          title,
          step,
          step.released ? "" : "Firmar pago",
          i,
        );
    });
  }
  sections.gifts.sort(
    (a, b) => new Date(b.detail.date) - new Date(a.detail.date),
  );
  for (const list of Object.values(sections))
    list.sort((a, b) => Number(!!b.task) - Number(!!a.task));
  return {
    sections,
    tasks: Object.values(sections)
      .flat()
      .filter((r) => r.task),
    raised,
    paid,
    held: raised - paid,
    review,
  };
}

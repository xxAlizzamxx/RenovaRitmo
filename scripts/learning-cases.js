import { readFileSync } from "node:fs";
import { join } from "node:path";
export async function learningCases(base) {
  const { register, school } = await import("../lib/school.js");
  const { sample } = await import("../lib/project.js");
  for (const key of ["inicio", "aprendizaje"]) {
    const p = register({
      name:
        key === "inicio"
          ? "EcoRitmo · Práctica libre"
          : "EcoRitmo · Ejemplo de aprendizaje",
      town: "Barranquilla",
      line: "Economía circular",
      mission:
        "Invitamos a familias a reciclar en jornadas de música comunitaria.",
      experience: "Una jornada piloto de reciclaje en el barrio.",
    });
    p.key = key;
    await school(p, { action: "plan", ...sample });
    if (key === "inicio") continue;
    await school(p, {
      action: "diagnose",
      context: [2, 1, 0],
      answers: [1, 2, 0, 0, 1, 2],
      consent: false,
    });
    await school(p, {
      action: "lesson",
      id: 2,
      balance: 500000,
      record:
        "Registro la factura, la fecha y el valor junto al pago del hito.",
    });
    await school(p, {
      action: "lesson",
      id: 1,
      step: 0,
      proof: "Acta de recepción de dos tambores y factura de compra.",
    });
    await school(p, {
      action: "lesson",
      id: 0,
      audience: "Familias del barrio",
      message:
        "Trae botellas al parque este sábado a las 9 y apoya los encuentros de música y reciclaje.",
    });
    await school(p, { action: "finishSchool", answers: [0, 1, 2, 0, 1, 2] });
    for (const slot of ["rut", "camara", "aval"])
      await school(p, {
        action: "document",
        slot,
        file: readFileSync(join(base, "demo/Ensayo-" + slot + ".pdf")).toString(
          "base64",
        ),
      });
    await school(p, { action: "requestSeal" });
  }
}

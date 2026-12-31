/** `plain` y `short` son la guía para quien empieza; `invite`, la bienvenida. */
export const STEPS = [
  {
    id: "lectio",
    name: "Lectio",
    plain: "Lectura",
    short: "Lee despacio, más de una vez",
    invite: "Lee tu Biblia",
  },
  {
    id: "meditatio",
    name: "Meditatio",
    plain: "Meditación",
    short: "Quédate con una frase",
    invite: "Medita una frase",
  },
  {
    id: "oratio",
    name: "Oratio",
    plain: "Oración",
    short: "Háblale a Dios",
    invite: "Habla con Dios",
  },
  {
    id: "contemplatio",
    name: "Contemplatio",
    plain: "Contemplación",
    short: "Descansa en silencio",
    invite: "Descansa en Él",
  },
  {
    id: "actio",
    name: "Actio",
    plain: "Acción",
    short: "Elige algo pequeño",
    invite: "Da un paso",
  },
] as const;

export const LAST_STEP = STEPS.length - 1;

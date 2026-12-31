/** `plain` y `short` son la guía para quien empieza. */
export const STEPS = [
  {
    id: "lectio",
    name: "Lectio",
    plain: "Lectura",
    short: "Lee despacio, más de una vez",
  },
  {
    id: "meditatio",
    name: "Meditatio",
    plain: "Meditación",
    short: "Quédate con una frase",
  },
  {
    id: "oratio",
    name: "Oratio",
    plain: "Oración",
    short: "Háblale a Dios",
  },
  {
    id: "contemplatio",
    name: "Contemplatio",
    plain: "Contemplación",
    short: "Descansa en silencio",
  },
  {
    id: "actio",
    name: "Actio",
    plain: "Acción",
    short: "Elige algo pequeño",
  },
] as const;

export const LAST_STEP = STEPS.length - 1;

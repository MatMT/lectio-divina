export const STEPS = [
  { id: "lectio", name: "Lectio" },
  { id: "meditatio", name: "Meditatio" },
  { id: "oratio", name: "Oratio" },
  { id: "contemplatio", name: "Contemplatio" },
  { id: "actio", name: "Actio" },
] as const;

export const LAST_STEP = STEPS.length - 1;

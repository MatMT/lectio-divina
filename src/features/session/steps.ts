export const STEPS = [
  { id: "lectio", name: "Lectio", question: "¿Qué dice el texto?" },
  { id: "meditatio", name: "Meditatio", question: "¿Qué me dice Dios hoy?" },
  { id: "oratio", name: "Oratio", question: "¿Qué le digo yo a Dios?" },
  { id: "contemplatio", name: "Contemplatio", question: "¿Qué conversión me pide el Señor?" },
  { id: "actio", name: "Actio", question: "¿Qué haré mañana?" },
] as const;

export const LAST_STEP = STEPS.length - 1;

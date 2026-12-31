import type { Rhythm } from "../routes/route-model.ts";

/**
 * Variantes de la pregunta de cada paso, en el orden de STEPS. Todas dicen lo
 * mismo que la primera, la clásica, y son breves (máximo 34 letras).
 */
const COMMON = [
  [
    "¿Qué dice el texto?",
    "¿Qué palabra se repite?",
    "¿Quién habla y a quién?",
    "¿Qué sucede en esta escena?",
    "¿Qué frase me detiene?",
    "¿Qué no había notado antes?",
  ],
  [
    "¿Qué me dice Dios hoy?",
    "¿Qué toca esto en mi vida?",
    "¿Dónde me veo en este texto?",
    "¿Qué me consuela o me incomoda?",
    "¿Qué palabra es para mí?",
    "¿Qué luz recibo para este momento?",
  ],
  [
    "¿Qué le digo yo a Dios?",
    "¿Qué quiero agradecerle?",
    "¿Qué necesito pedirle?",
    "¿Por quién quiero orar?",
    "¿Qué me cuesta contarle?",
    "¿Qué nace en mí al escucharlo?",
  ],
  [
    "¿Qué conversión me pide el Señor?",
    "¿Qué me invita a soltar?",
    "¿Cómo me mira Dios ahora?",
    "¿Qué quiere sanar en mí?",
    "¿Puedo quedarme en su presencia?",
    "¿Qué cambia en mí su amor?",
  ],
];

const ACTIO: Record<Rhythm, string[]> = {
  night: [
    "¿Qué haré mañana?",
    "¿Qué paso pequeño daré mañana?",
    "¿A quién puedo servir mañana?",
    "¿Cómo viviré mañana esta palabra?",
    "¿Qué haré distinto mañana?",
    "¿Qué gesto de amor haré mañana?",
  ],
  day: [
    "¿Qué haré hoy?",
    "¿Qué paso pequeño daré hoy?",
    "¿A quién puedo servir hoy?",
    "¿Cómo viviré hoy esta palabra?",
    "¿Qué haré distinto hoy?",
    "¿Qué gesto de amor haré hoy?",
  ],
};

export function questionBank(rhythm: Rhythm): string[][] {
  return [...COMMON, ACTIO[rhythm]];
}

/** Sortea una pregunta por paso, sin repetir las de la oración anterior. */
export function pickQuestions(
  rhythm: Rhythm,
  previous: readonly string[],
  random: () => number = Math.random,
): string[] {
  return questionBank(rhythm).map((variants) => {
    const fresh = variants.filter((question) => !previous.includes(question));
    return fresh[Math.floor(random() * fresh.length)];
  });
}

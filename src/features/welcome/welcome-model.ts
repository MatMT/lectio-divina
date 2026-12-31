/** Lógica pura de la bienvenida: qué se pregunta y qué se recomienda. */

export const EXPERIENCES = [
  {
    id: "first",
    label: "Es mi primera vez",
    hint: "Con explicación y guía",
  },
  { id: "some", label: "La he hecho algunas veces", hint: "Con una guía breve" },
  { id: "regular", label: "Ya es parte de mi oración", hint: "Sin explicaciones" },
] as const;

export const GOALS = [
  { id: "peace", label: "Paz y descanso", reason: "buscas paz y descanso" },
  { id: "jesus", label: "Conocer a Jesús", reason: "quieres conocer más a Jesús" },
  { id: "decide", label: "Tomar una decisión", reason: "tienes una decisión por delante" },
  { id: "strength", label: "Fuerza cada día", reason: "buscas fuerza para cada día" },
  { id: "forgive", label: "Volver a Dios", reason: "quieres volver a Dios" },
  { id: "heal", label: "Sanación", reason: "buscas sanación" },
  { id: "help", label: "Un momento difícil", reason: "pasas por un momento difícil" },
] as const;

export type Experience = (typeof EXPERIENCES)[number]["id"];
export type Goal = (typeof GOALS)[number]["id"];

const ROUTES: Record<Goal, string> = {
  peace: "paz-interior",
  jesus: "evangelio-de-juan",
  decide: "discernimiento",
  strength: "fortaleza",
  forgive: "arrepentimiento",
  heal: "sanacion",
  help: "ayuda",
};

const MINUTES: Record<Experience, number> = { first: 10, some: 15, regular: 20 };

export function recommend(experience: Experience, goal: Goal) {
  // La de 30 días recorre a Lucas; pide un hábito que al empezar aún no existe.
  const routeId =
    goal === "jesus" && experience === "regular" ? "sabiduria-y-evangelio" : ROUTES[goal];
  return { routeId, minutes: MINUTES[experience] };
}

export const WELCOME_KEY = "lectio:welcome";

/**
 * Va en <head>. Decide una sola vez si la bienvenida está pendiente: no lo está
 * para quien ya usaba la app. Mientras carga, oculta el inicio para que no
 * aparezca un instante; con mala señal, a los 4 segundos se muestra igual.
 */
export const WELCOME_SCRIPT = `try{var k="${WELCOME_KEY}",w=localStorage.getItem(k);if(w===null){w=Object.keys(localStorage).some(function(i){return i.indexOf("lectio:")===0})?'"done"':'"pending"';localStorage.setItem(k,w)}if(w==='"pending"'){var d=document.documentElement.dataset;d.welcome="pending";setTimeout(function(){delete d.welcome},4000)}}catch(e){}`;

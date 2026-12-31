/** Lógica pura de la bienvenida: qué se pregunta y qué se recomienda. */

export const EXPERIENCES = [
  { id: "first", label: "Primera vez" },
  { id: "some", label: "A veces" },
  { id: "regular", label: "A menudo" },
] as const;

export const GOALS = [
  { id: "peace", label: "Paz" },
  { id: "jesus", label: "Jesús" },
  { id: "decide", label: "Decidir" },
  { id: "strength", label: "Fuerza" },
  { id: "forgive", label: "Perdón" },
  { id: "heal", label: "Sanación" },
  { id: "help", label: "Ayuda" },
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

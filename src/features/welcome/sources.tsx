"use client";

import { ExternalLink } from "lucide-react";
import { useCallback, useState } from "react";
import { Sheet } from "@/components/ui/sheet";

type Source = { label: string; detail: string; url: string };
type Section = { title: string; text: string; sources: Source[] };

/** Cada enlace se leyó y respalda lo que dice su párrafo. */
const SECTIONS: Section[] = [
  {
    title: "El método",
    text: "Una práctica antigua de la Iglesia: leer y releer un texto bíblico hasta que se vuelve oración. En el siglo XII, el monje cartujo Guigo II la describió en cuatro peldaños. Benedicto XVI los recuerda y añade el último paso: la acción.",
    sources: [
      {
        label: "Verbum Domini, 86 y 87",
        detail: "Benedicto XVI, 2010. Los pasos y sus preguntas",
        url: "https://www.vatican.va/content/benedict-xvi/es/apost_exhortations/documents/hf_ben-xvi_exh_20100930_verbum-domini.html",
      },
      {
        label: "Catecismo, 2654",
        detail: "Cita a Guigo, llamado allí Guido el Cartujano",
        url: "https://www.vatican.va/archive/catechism_sp/p4s1c2a1_sp.html",
      },
      {
        label: "Ángelus del 6 de noviembre de 2005",
        detail: "Benedicto XVI explica en qué consiste",
        url: "https://www.vatican.va/content/benedict-xvi/es/angelus/2005/documents/hf_ben-xvi_ang_20051106.html",
      },
    ],
  },
  {
    title: "Las rutas",
    text: "Arrepentimiento, Sanación y Ayuda usan lecturas que el Leccionario católico propone para esas ocasiones, algunas abreviadas. Las demás rutas, los títulos y las preguntas son una selección propia de esta app.",
    sources: [
      {
        label: "Lecturas para la reconciliación y los enfermos",
        detail: "Leccionario, misas rituales. En inglés",
        url: "https://catholic-resources.org/Lectionary/2002USL-Masses-Rituals.htm",
      },
      {
        label: "Lecturas para diversas necesidades",
        detail: "Leccionario. En inglés",
        url: "https://catholic-resources.org/Lectionary/2002USL-Masses-Various.htm",
      },
    ],
  },
  {
    title: "Las recomendaciones",
    text: "La ruta depende de lo que buscas y los minutos, de tu experiencia. Es un criterio de esta app, no una indicación de la Iglesia. Tus respuestas no salen de este dispositivo.",
    sources: [],
  },
  {
    title: "Una Biblia para empezar",
    text: "Sirve la que tengas en casa. Estas se leen gratis en línea.",
    sources: [
      {
        label: "El libro del Pueblo de Dios",
        detail: "Traducción argentina, en el sitio del Vaticano",
        url: "https://www.vatican.va/archive/ESL0506/_INDEX.HTM",
      },
      {
        label: "Sagrada Biblia",
        detail: "Conferencia Episcopal Española",
        url: "https://www.conferenciaepiscopal.es/biblia/",
      },
    ],
  },
];

type SourcesLinkProps = { label?: string; className?: string };

/** Enlace que abre las fuentes sin salir de la pantalla. */
export function SourcesLink({
  label = "¿De dónde surge este método?",
  className = "",
}: SourcesLinkProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`min-h-12 text-accent active:opacity-70 ${className}`}
      >
        {label}
      </button>
      <Sheet open={open} onClose={close} title="De dónde surge">
        {SECTIONS.map(({ title, text, sources }) => (
          <section key={title} className="pt-3 pb-5 text-left">
            <h3 className="font-medium">{title}</h3>
            <p className="reading mt-1 text-muted">{text}</p>
            <ul className="mt-2">
              {sources.map(({ label: name, detail, url }) => (
                <li key={url} className="border-b border-line">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener"
                    className="flex min-h-14 items-center gap-3 py-3 active:opacity-70"
                  >
                    <span className="flex-1">
                      <span className="block text-accent">{name}</span>
                      <span className="mt-0.5 block text-[0.9375rem] text-muted">{detail}</span>
                    </span>
                    <ExternalLink
                      size="1.125rem"
                      strokeWidth={1.75}
                      className="shrink-0 text-muted"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Sheet>
    </>
  );
}

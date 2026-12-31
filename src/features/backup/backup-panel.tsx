"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { journalStore } from "@/features/journal/journal-store";
import { routesStore } from "@/features/routes/routes-store";
import { mergeBackup, parseBackup, serializeBackup } from "./backup-model";
import { shareOrDownload } from "./share-file";

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Exporta e importa las rutas y el cuaderno en un archivo JSON. */
export function BackupPanel() {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");

  const current = () => ({ journal: journalStore.get(), routes: routesStore.get() });

  async function exportData() {
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, "0"))
      .join("-");
    const file = new File([serializeBackup(current(), now)], `lectio-divina-${day}.json`, {
      type: "application/json",
    });
    setStatus("");
    if (!(await shareOrDownload(file))) setStatus("No se pudo exportar la copia.");
  }

  async function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const backup = parseBackup(await file.text().catch(() => ""));
    if (!backup) {
      setStatus("Ese archivo no es una copia de Lectio Divina.");
      return;
    }
    const before = current();
    const { data, addedEntries, addedRoutes } = mergeBackup(before, backup);
    if (!journalStore.set(data.journal) || !routesStore.set(data.routes)) {
      journalStore.set(before.journal);
      routesStore.set(before.routes);
      setStatus("No hay espacio para guardar la copia en este dispositivo.");
      return;
    }
    setStatus(
      `Copia importada: ${plural(addedEntries, "entrada nueva", "entradas nuevas")} y ${plural(addedRoutes, "ruta nueva", "rutas nuevas")}.`,
    );
  }

  return (
    <section aria-labelledby="backup-title" className="mt-8 pt-5">
      <h2 id="backup-title" className="font-medium">
        Copia de seguridad
      </h2>
      <p className="reading mt-1 text-[0.9375rem] text-muted">
        Tus rutas y tu cuaderno viven solo en este dispositivo. Al importar se suma lo que falte,
        sin borrar nada.
      </p>
      <div className="mt-2 flex gap-6">
        <button
          type="button"
          onClick={exportData}
          className="min-h-12 text-accent active:opacity-70"
        >
          Exportar
        </button>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="min-h-12 text-accent active:opacity-70"
        >
          Importar
        </button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          aria-label="Archivo de copia de seguridad"
          tabIndex={-1}
          onChange={importData}
          className="sr-only"
        />
      </div>
      <p role="status" className="reading text-[0.9375rem] text-muted">
        {status}
      </p>
    </section>
  );
}

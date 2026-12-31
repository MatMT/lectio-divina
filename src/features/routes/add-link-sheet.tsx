"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { findToken } from "./route-link";

type AddLinkSheetProps = {
  open: boolean;
  onClose: () => void;
  onToken: (token: string) => void;
};

/** La app instalada no se abre desde los enlaces en iOS; aquí se pegan. */
export function AddLinkSheet({ open, onClose, onToken }: AddLinkSheetProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const token = findToken(text);
    if (token) onToken(token);
    else setError("Ese link no contiene una ruta.");
  }

  return (
    <Sheet open={open} onClose={onClose} title="Agregar desde un link">
      <form onSubmit={submit} noValidate>
        <input
          type="url"
          value={text}
          autoComplete="off"
          aria-label="Link de la ruta"
          placeholder="Pega aquí el link"
          onChange={(event) => {
            setText(event.target.value);
            setError("");
          }}
          className="field mt-2"
        />
        <p role="alert" className="min-h-[1.5em] py-2 text-[0.9375rem] text-muted">
          {error}
        </p>
        <Button type="submit" disabled={!text.trim()}>
          Ver la ruta
        </Button>
      </form>
    </Sheet>
  );
}

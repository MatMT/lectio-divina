import { SourcesLink } from "@/features/welcome/sources";
import { CONTACT_URL } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-9 text-center text-[0.9375rem] text-muted">
      <SourcesLink className="mb-3 px-3" />
      <p>¿Necesitas ayuda o tienes una idea?</p>
      <a
        href={CONTACT_URL}
        target="_blank"
        rel="noopener"
        className="inline-flex min-h-12 items-center px-3 text-accent active:opacity-70"
      >
        Contacto y soporte: {new URL(CONTACT_URL).host}
      </a>
    </footer>
  );
}

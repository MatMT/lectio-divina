import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  icon: LucideIcon;
  /** Nombre que leen VoiceOver y otros lectores de pantalla. */
  label: string;
  size?: "md" | "lg";
};

const SIZES = {
  md: { button: "size-12", icon: "1.5rem" },
  lg: { button: "size-18 border border-line", icon: "1.875rem" },
};

export function IconButton({
  icon: Icon,
  label,
  size = "md",
  className = "",
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`grid shrink-0 place-items-center rounded-full text-ink transition active:bg-surface disabled:opacity-30 aria-pressed:text-accent ${SIZES[size].button} ${className}`}
      {...props}
    >
      <Icon size={SIZES[size].icon} strokeWidth={1.75} aria-hidden />
    </button>
  );
}

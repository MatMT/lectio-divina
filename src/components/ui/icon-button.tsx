import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  icon: LucideIcon;
  /** Nombre que leen VoiceOver y otros lectores de pantalla. */
  label: string;
  size?: "md" | "lg";
};

const SIZES = {
  md: { button: "size-12", icon: 22 },
  lg: { button: "size-[4.5rem] border border-line", icon: 28 },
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
      className={`grid shrink-0 place-items-center rounded-full text-ash transition active:bg-raised active:text-smoke disabled:opacity-30 aria-pressed:text-amber ${SIZES[size].button} ${className}`}
      {...props}
    >
      <Icon size={SIZES[size].icon} strokeWidth={1.5} aria-hidden />
    </button>
  );
}

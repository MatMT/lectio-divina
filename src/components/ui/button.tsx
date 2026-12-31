import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & { variant?: "primary" | "quiet" };

const VARIANTS = {
  primary: "bg-accent font-medium text-on-accent active:opacity-80",
  quiet: "text-muted active:text-ink",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-14 w-full rounded-2xl px-6 text-[1.0625rem] transition disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & { variant?: "primary" | "quiet" };

const VARIANTS = {
  primary: "bg-amber font-medium text-night active:opacity-80",
  quiet: "text-ash active:text-smoke",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-14 w-full rounded-2xl px-6 text-[1.0625rem] transition ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

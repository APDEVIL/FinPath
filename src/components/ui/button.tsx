import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "~/lib/utils";
const styles = cva("rounded-xl px-5 py-3 text-sm font-medium transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40", {
  variants: { variant: { default: "bg-primary text-white", outline: "bg-card shadow-soft", accent: "bg-accent text-[#2b1208]" } },
  defaultVariants: { variant: "default" },
});
export function Button({ className, variant, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof styles>) {
  return <button type="button" className={cn(styles({ variant }), className)} {...p} />;
}

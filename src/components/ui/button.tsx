import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "bg-brand-600 text-white shadow-lift hover:bg-brand-700 active:bg-brand-800",
  navy: "bg-navy-800 text-white hover:bg-navy-900",
  accent: "bg-accent-500 text-white hover:bg-accent-600",
  outline: "border border-slate-200 bg-white text-slate-800 hover:border-brand-300 hover:bg-brand-50",
  ghost: "text-slate-700 hover:bg-slate-100",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
  whatsapp: "bg-[#25d366] text-white hover:bg-[#1ebe5b]",
} as const;

const sizes = {
  sm: "h-9 px-3 text-sm rounded-lg gap-1.5",
  md: "h-11 px-5 text-[15px] rounded-xl gap-2",
  lg: "h-13 px-7 text-base rounded-2xl gap-2.5",
  icon: "size-10 rounded-xl",
} as const;

export type ButtonStyle = { variant?: keyof typeof variants; size?: keyof typeof sizes; className?: string };

export const buttonClass = ({ variant = "primary", size = "md", className }: ButtonStyle = {}) =>
  cn(
    "inline-flex shrink-0 items-center justify-center font-semibold transition-all duration-150 select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );

export function Button({ variant, size, className, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}

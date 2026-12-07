import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)} aria-label="SIA College home">
      <Image src="/images/logo.webp" alt="" width={44} height={40} className="h-10 w-auto" priority />
      <span className="leading-none">
        <span className="block font-display text-lg font-extrabold tracking-tight text-navy-900">SIA COLLEGE</span>
        <span className="block text-[10px] font-medium tracking-wide text-slate-500">Computer Institute &amp; Education Consultant</span>
      </span>
    </Link>
  );
}

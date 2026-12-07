import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sky px-6 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-2 text-2xl font-bold text-navy-900">Page not found</h1>
        <Link href="/" className={buttonClass({ className: "mt-6" })}>
          Go home
        </Link>
      </div>
    </main>
  );
}

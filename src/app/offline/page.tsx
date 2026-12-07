import Link from "next/link";
import { WifiOff } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

export const metadata = { title: "You are offline" };

export default function OfflinePage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sky px-6 text-center">
      <div>
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-white text-brand-600 shadow-card">
          <WifiOff className="size-8" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-navy-900">You are offline</h1>
        <p className="mt-2 text-slate-600">Courses you have already viewed are still available. Connect to the internet to see the latest fees.</p>
        <Link href="/courses" className={buttonClass({ className: "mt-6" })}>
          Browse saved courses
        </Link>
      </div>
    </main>
  );
}

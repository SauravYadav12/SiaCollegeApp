import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sky px-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}

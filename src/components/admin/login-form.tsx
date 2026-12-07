"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Loader2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { useLogin } from "@/lib/queries";

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const login = useLogin();
  const [form, setForm] = useState({ email: "", password: "" });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate(form, {
      onSuccess: () => {
        router.replace(next?.startsWith("/admin") ? next : "/admin");
        router.refresh();
      },
    });
  };

  return (
    <Card className="w-full max-w-sm p-7">
      <Image src="/images/logo.webp" alt="SIA College" width={120} height={110} className="mx-auto h-16 w-auto" priority />
      <h1 className="mt-4 text-center text-xl font-bold text-navy-900">Admin sign in</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="Email">
          <Input type="email" autoComplete="username" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password" error={login.error?.message}>
          <Input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />} Sign in
        </Button>
      </form>
    </Card>
  );
}

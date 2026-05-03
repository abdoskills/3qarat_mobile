"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ClientLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/client/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const body = await response.json().catch(() => null);

      if (!response.ok) {
        const validationError = body?.errors
          ? Object.values(body.errors).flat().find((value) => typeof value === "string")
          : null;

        setError((validationError as string | null) ?? body?.message ?? "Login failed. Please check your email and password.");
        return;
      }

      router.push("/account/profile");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="sales-field">
        <span>Email</span>
        <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="field-line" />
      </label>

      <label className="sales-field">
        <span>Password</span>
        <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required className="field-line" />
      </label>

      {error && <p className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}

      <button type="submit" disabled={loading} className="sales-primary-button w-full disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? "Checking..." : "Login"}
      </button>

      <p className="text-center text-sm text-neutral-500">
        No account yet?{" "}
        <Link href="/account/register" className="font-bold text-neutral-900">
          Create one
        </Link>
      </p>
    </form>
  );
}

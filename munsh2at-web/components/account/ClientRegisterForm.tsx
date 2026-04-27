"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ClientRegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/client/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, password }),
    });

    const body = await response.json().catch(() => null);

    if (!response.ok) {
      setError(body?.message ?? "تعذر إنشاء الحساب.");
      setLoading(false);
      return;
    }

    router.push("/account/profile");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="sales-field">
        <span>الاسم الكامل</span>
        <input value={name} onChange={(event) => setName(event.target.value)} required className="field-line" />
      </label>

      <label className="sales-field">
        <span>البريد الإلكتروني</span>
        <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="field-line" />
      </label>

      <label className="sales-field">
        <span>رقم الهاتف</span>
        <input value={phone} onChange={(event) => setPhone(event.target.value)} required className="field-line" />
      </label>

      <label className="sales-field">
        <span>كلمة المرور</span>
        <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength={6} required className="field-line" />
      </label>

      {error && <p className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}

      <button type="submit" disabled={loading} className="sales-primary-button w-full disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
      </button>

      <p className="text-center text-sm text-neutral-500">
        لديك حساب بالفعل؟{" "}
        <Link href="/account/login" className="font-bold text-neutral-900">
          تسجيل الدخول
        </Link>
      </p>
    </form>
  );
}

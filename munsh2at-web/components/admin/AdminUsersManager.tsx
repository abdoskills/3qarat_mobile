"use client";

import { useState } from "react";

import { createAdminUser, updateAdminUser } from "@/lib/api";
import type { AdminUser } from "@/types/api";

type Props = {
  initialUsers: AdminUser[];
};

type Drafts = Record<number, AdminUser & { password?: string }>;
type CreateUserForm = {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "admin" | "sales";
  is_active: boolean;
};

const emptyForm: CreateUserForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "sales",
  is_active: true,
};

export function AdminUsersManager({ initialUsers }: Props) {
  const [users, setUsers] = useState(initialUsers);
  const [drafts, setDrafts] = useState<Drafts>(() =>
    Object.fromEntries(initialUsers.map((user) => [user.id, { ...user, password: "" }])),
  );
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function syncDraft(user: AdminUser) {
    setDrafts((current) => ({
      ...current,
      [user.id]: {
        ...user,
        password: "",
      },
    }));
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setError(null);
    setSuccess(null);

    try {
      const created = await createAdminUser({
        ...form,
        phone: form.phone || undefined,
      });

      const nextUsers = [created, ...users];
      setUsers(nextUsers);
      syncDraft(created);
      setForm(emptyForm);
      setSuccess("تم إنشاء المستخدم بنجاح.");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "تعذر إنشاء المستخدم.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSave(userId: number) {
    const draft = drafts[userId];

    if (!draft) {
      return;
    }

    setSavingId(userId);
    setError(null);
    setSuccess(null);

    try {
      const updated = await updateAdminUser(userId, {
        name: draft.name,
        email: draft.email,
        phone: draft.phone || undefined,
        password: draft.password || undefined,
        role: draft.role as "admin" | "sales",
        is_active: draft.is_active,
      });

      setUsers((current) => current.map((user) => (user.id === userId ? updated : user)));
      syncDraft(updated);
      setSuccess("تم تحديث المستخدم بنجاح.");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "تعذر تحديث المستخدم.");
    } finally {
      setSavingId(null);
    }
  }

  function updateDraft(userId: number, field: string, value: string | boolean) {
    setDrafts((current) => ({
      ...current,
      [userId]: {
        ...current[userId],
        [field]: value,
      },
    }));
  }

  function formatDate(value: string | null) {
    if (!value) {
      return "غير مسجل";
    }

    return new Intl.DateTimeFormat("ar-EG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  }

  return (
    <div className="space-y-6">
      <section className="sales-sheet">
        <p className="sales-kicker">إنشاء مستخدم</p>
        <h2 className="mt-3 font-serif text-3xl font-semibold text-neutral-900 sm:text-4xl">إضافة حساب للفريق</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-500">
          يظهر كل حساب جديد في القائمة بالأسفل، ويمكن للإدارة تغيير صلاحية المستخدم بين الإدارة والمبيعات.
        </p>

        <form onSubmit={handleCreate} className="mt-6 space-y-5">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <label className="sales-field">
              <span>الاسم</span>
              <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required className="field-line" />
            </label>
            <label className="sales-field">
              <span>البريد الإلكتروني</span>
              <input value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} type="email" required className="field-line" />
            </label>
            <label className="sales-field">
              <span>رقم الهاتف</span>
              <input value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} className="field-line" />
            </label>
            <label className="sales-field">
              <span>كلمة المرور</span>
              <input value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} type="password" required className="field-line" />
            </label>
            <label className="sales-field">
              <span>الصلاحية</span>
              <select
                value={form.role}
                onChange={(event) => setForm((current) => ({ ...current, role: event.target.value as "admin" | "sales" }))}
              >
                <option value="sales">المبيعات</option>
                <option value="admin">الإدارة</option>
              </select>
            </label>
            <label className="sales-field">
              <span>الحالة</span>
              <select
                value={form.is_active ? "active" : "inactive"}
                onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.value === "active" }))}
              >
                <option value="active">نشط</option>
                <option value="inactive">غير نشط</option>
              </select>
            </label>
          </div>

          {error && <p className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}
          {success && <p className="rounded-[1.25rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</p>}

          <button type="submit" disabled={creating} className="sales-primary-button disabled:cursor-not-allowed disabled:opacity-60">
            {creating ? "جاري إنشاء المستخدم..." : "إنشاء مستخدم"}
          </button>
        </form>
      </section>

      <section className="sales-sheet">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="sales-kicker">كل المستخدمين</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-neutral-900 sm:text-4xl">إدارة صلاحيات الفريق</h2>
          </div>
          <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-sm font-semibold text-neutral-500">
            {users.length} حساب
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {users.map((user) => {
            const draft = drafts[user.id] ?? { ...user, password: "" };
            const isProtectedUser = user.role === "super_admin";

            return (
              <article key={user.id} className="rounded-[1.5rem] border border-[rgba(31,41,55,0.08)] bg-white p-5">
                {isProtectedUser && (
                  <div className="mb-4 rounded-[1.25rem] border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                    حسابات الإدارة العليا محمية ولا يمكن تعديلها من هذه اللوحة.
                  </div>
                )}
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                  <label className="sales-field">
                    <span>الاسم</span>
                    <input value={draft.name} onChange={(event) => updateDraft(user.id, "name", event.target.value)} disabled={isProtectedUser} className="field-line" />
                  </label>
                  <label className="sales-field">
                    <span>البريد الإلكتروني</span>
                    <input value={draft.email} onChange={(event) => updateDraft(user.id, "email", event.target.value)} type="email" disabled={isProtectedUser} className="field-line" />
                  </label>
                  <label className="sales-field">
                    <span>رقم الهاتف</span>
                    <input value={draft.phone ?? ""} onChange={(event) => updateDraft(user.id, "phone", event.target.value)} disabled={isProtectedUser} className="field-line" />
                  </label>
                  <label className="sales-field">
                    <span>كلمة مرور جديدة</span>
                    <input value={draft.password ?? ""} onChange={(event) => updateDraft(user.id, "password", event.target.value)} type="password" placeholder="اتركها فارغة للإبقاء عليها" disabled={isProtectedUser} className="field-line" />
                  </label>
                  <label className="sales-field">
                    <span>الصلاحية</span>
                    <select value={draft.role} onChange={(event) => updateDraft(user.id, "role", event.target.value)} disabled={isProtectedUser}>
                      <option value="sales">المبيعات</option>
                      <option value="admin">الإدارة</option>
                      {draft.role === "super_admin" && <option value="super_admin">إدارة عليا</option>}
                    </select>
                  </label>
                  <label className="sales-field">
                    <span>الحالة</span>
                    <select
                      value={draft.is_active ? "active" : "inactive"}
                      onChange={(event) => updateDraft(user.id, "is_active", event.target.value === "active")}
                      disabled={isProtectedUser}
                    >
                      <option value="active">نشط</option>
                      <option value="inactive">غير نشط</option>
                    </select>
                  </label>
                  <div className="sales-field">
                    <span>تاريخ الإنشاء</span>
                    <div className="rounded-[1.15rem] border border-[rgba(31,41,55,0.1)] bg-[rgba(248,246,240,0.72)] px-4 py-3 text-sm text-neutral-700">
                      {formatDate(user.created_at)}
                    </div>
                  </div>
                  <div className="sales-field">
                    <span>الحفظ</span>
                    <button
                      type="button"
                      onClick={() => handleSave(user.id)}
                      disabled={savingId === user.id || isProtectedUser}
                      className="sales-primary-button disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isProtectedUser ? "حساب محمي" : savingId === user.id ? "جاري الحفظ..." : "حفظ التغييرات"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

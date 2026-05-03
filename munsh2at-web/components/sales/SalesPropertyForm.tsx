"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { createSalesProperty, uploadSalesPropertyImages } from "@/lib/api";

const initialState = {
  title: "",
  price: "",
  location: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  garage: "",
  broker_name: "",
  description: "",
};

type PendingPreview = {
  id: string;
  url: string;
  name: string;
};

type SalesPropertyFormProps = {
  workspaceBase?: "/admin" | "/sales";
};

export function SalesPropertyForm({ workspaceBase = "/sales" }: SalesPropertyFormProps) {
  const isAdminMode = workspaceBase === "/admin";
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [form, setForm] = useState(initialState);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [pendingPreviews, setPendingPreviews] = useState<PendingPreview[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    router.prefetch(workspaceBase);
    router.prefetch(`${workspaceBase}/properties`);
    router.prefetch(`${workspaceBase}/activity`);
    router.prefetch(`${workspaceBase}/reports/monthly`);
  }, [router, workspaceBase]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    if (imageUrls.length === 0) {
      setError("ارفع صورة واحدة على الأقل قبل إضافة العقار.");
      setSubmitting(false);
      return;
    }

    try {
      await createSalesProperty({
        title: form.title,
        price: Number(form.price),
        location: form.location || undefined,
        area: form.area || undefined,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
        garage: form.garage ? Number(form.garage) : undefined,
        broker_name: isAdminMode ? form.broker_name.trim() || undefined : undefined,
        description: form.description || undefined,
        image_urls: imageUrls,
      });

      setForm(initialState);
      setImageUrls([]);
      setPendingPreviews((current) => {
        current.forEach((item) => URL.revokeObjectURL(item.url));
        return [];
      });
      setSuccess("تمت إضافة العقار.");
      router.push(workspaceBase);
    } catch (submissionError: unknown) {
      setError(submissionError instanceof Error ? submissionError.message : "تعذر إضافة العقار.");
    } finally {
      setSubmitting(false);
    }
  }

  function updateField(field: keyof typeof initialState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function uploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((file) => file.type.startsWith("image/"));

    if (files.length === 0) {
      setError("يرجى إضافة ملفات صور فقط.");
      return;
    }

    const previews = files.map((file, index) => ({
      id: `${file.name}-${file.size}-${index}-${Date.now()}`,
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setPendingPreviews(previews);
    setUploadingImages(true);
    setError(null);
    setSuccess(null);

    try {
      const uploadedUrls = await uploadSalesPropertyImages(files);
      setImageUrls((current) => [...current, ...uploadedUrls]);
      setSuccess(`تم رفع ${uploadedUrls.length} صورة بنجاح.`);
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : "تعذر رفع الصور.");
    } finally {
      previews.forEach((item) => URL.revokeObjectURL(item.url));
      setPendingPreviews([]);
      setUploadingImages(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function removeImage(urlToRemove: string) {
    setImageUrls((current) => current.filter((url) => url !== urlToRemove));
  }

  function handleDrop(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault();

    if (uploadingImages) {
      return;
    }

    void uploadFiles(event.dataTransfer.files);
  }

  function handlePaste(event: React.ClipboardEvent<HTMLButtonElement>) {
    if (uploadingImages) {
      return;
    }

    const files = event.clipboardData.files;

    if (files.length === 0) {
      return;
    }

    event.preventDefault();
    void uploadFiles(files);
  }

  const displayItems = [
    ...imageUrls.map((url) => ({
      key: url,
      url,
      name: url.split("/").pop() ?? "صورة",
      pending: false,
    })),
    ...pendingPreviews.map((preview) => ({
      key: preview.id,
      url: preview.url,
      name: preview.name,
      pending: true,
    })),
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="sales-field">
          <span>اسم العقار</span>
          <input value={form.title} onChange={(event) => updateField("title", event.target.value)} required />
        </label>
        <label className="sales-field">
          <span>السعر</span>
          <input value={form.price} onChange={(event) => updateField("price", event.target.value)} type="number" min="0" required />
        </label>
        <label className="sales-field">
          <span>الموقع</span>
          <input value={form.location} onChange={(event) => updateField("location", event.target.value)} />
        </label>
        <label className="sales-field">
          <span>المساحة</span>
          <input value={form.area} onChange={(event) => updateField("area", event.target.value)} placeholder="مثال: 180 متر" />
        </label>
        <label className="sales-field">
          <span>غرف النوم</span>
          <input value={form.bedrooms} onChange={(event) => updateField("bedrooms", event.target.value)} type="number" min="0" />
        </label>
        <label className="sales-field">
          <span>الحمامات</span>
          <input value={form.bathrooms} onChange={(event) => updateField("bathrooms", event.target.value)} type="number" min="0" />
        </label>
        <label className="sales-field">
          <span>الجراج</span>
          <input value={form.garage} onChange={(event) => updateField("garage", event.target.value)} type="number" min="0" />
        </label>
        {isAdminMode && (
          <label className="sales-field">
            <span>Broker Name</span>
            <input value={form.broker_name} onChange={(event) => updateField("broker_name", event.target.value)} required />
          </label>
        )}
      </div>

      <label className="sales-field">
        <span>الوصف</span>
        <textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} rows={5} />
      </label>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-neutral-900">الصور</p>
            <p className="text-sm text-neutral-500">اسحب الصور هنا أو الصقها أو اضغط لاختيار الملفات.</p>
          </div>
          <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
            {displayItems.length} مرفوع
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            if (event.target.files) {
              void uploadFiles(event.target.files);
            }
          }}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(event) => event.preventDefault()}
          onPaste={handlePaste}
          disabled={uploadingImages}
          className="flex min-h-40 w-full flex-col items-center justify-center rounded-[1.6rem] border border-dashed border-[rgba(31,41,55,0.18)] bg-[rgba(248,246,240,0.7)] px-6 py-8 text-center transition hover:bg-[rgba(248,246,240,0.95)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="text-base font-semibold text-neutral-900">
            {uploadingImages ? "جاري رفع الصور..." : "اسحب الصور هنا أو الصقها أو اضغط هنا"}
          </span>
          <span className="mt-2 text-sm text-neutral-500">صيغ الصور الشائعة حتى 5 ميجابايت للصورة</span>
        </button>

        {displayItems.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {displayItems.map((item) => (
              <article key={item.key} className="overflow-hidden rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white">
                <div className="aspect-[4/3] bg-[rgba(248,246,240,0.65)]">
                  <div className="relative h-full w-full">
                    <Image
                      src={item.url}
                      alt="معاينة صورة العقار"
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover"
                    />
                    {item.pending && (
                      <div className="absolute inset-0 flex items-end bg-[rgba(31,41,55,0.12)] p-3">
                        <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-black text-neutral-700">
                          جاري الرفع...
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 p-3">
                  <p className="truncate text-xs text-neutral-500">{item.name}</p>
                  {!item.pending && (
                    <button
                      type="button"
                      onClick={() => removeImage(item.url)}
                      className="sales-mini-button sales-mini-button-danger shrink-0"
                    >
                      حذف
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {error && <p className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}
      {success && <p className="rounded-[1.25rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</p>}

      <button type="submit" disabled={submitting || uploadingImages} className="sales-primary-button disabled:cursor-not-allowed disabled:opacity-60">
        {submitting ? "جاري حفظ العقار..." : "إضافة عقار جديد"}
      </button>
    </form>
  );
}

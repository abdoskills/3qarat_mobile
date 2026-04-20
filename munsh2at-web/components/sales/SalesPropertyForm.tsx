"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { createSalesProperty, uploadSalesPropertyImages } from "@/lib/api";

const initialState = {
  title: "",
  price: "",
  location: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  garage: "",
  description: "",
};

export function SalesPropertyForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [form, setForm] = useState(initialState);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await createSalesProperty({
        title: form.title,
        price: Number(form.price),
        location: form.location || undefined,
        area: form.area || undefined,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : undefined,
        garage: form.garage ? Number(form.garage) : undefined,
        description: form.description || undefined,
        image_urls: imageUrls,
      });

      setForm(initialState);
      setImageUrls([]);
      setSuccess("Apartment added.");
      router.push("/sales");
    } catch (submissionError: unknown) {
      setError(submissionError instanceof Error ? submissionError.message : "Could not add apartment.");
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
      setError("Add image files only.");
      return;
    }

    setUploadingImages(true);
    setError(null);
    setSuccess(null);

    try {
      const uploadedUrls = await uploadSalesPropertyImages(files);
      setImageUrls((current) => [...current, ...uploadedUrls]);
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload images.");
    } finally {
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="sales-field">
          <span>Apartment Title</span>
          <input value={form.title} onChange={(event) => updateField("title", event.target.value)} required />
        </label>
        <label className="sales-field">
          <span>Price</span>
          <input value={form.price} onChange={(event) => updateField("price", event.target.value)} type="number" min="0" required />
        </label>
        <label className="sales-field">
          <span>Location</span>
          <input value={form.location} onChange={(event) => updateField("location", event.target.value)} />
        </label>
        <label className="sales-field">
          <span>Area</span>
          <input value={form.area} onChange={(event) => updateField("area", event.target.value)} placeholder="e.g. 180 sqm" />
        </label>
        <label className="sales-field">
          <span>Bedrooms</span>
          <input value={form.bedrooms} onChange={(event) => updateField("bedrooms", event.target.value)} type="number" min="0" />
        </label>
        <label className="sales-field">
          <span>Bathrooms</span>
          <input value={form.bathrooms} onChange={(event) => updateField("bathrooms", event.target.value)} type="number" min="0" />
        </label>
        <label className="sales-field">
          <span>Garage</span>
          <input value={form.garage} onChange={(event) => updateField("garage", event.target.value)} type="number" min="0" />
        </label>
      </div>

      <label className="sales-field">
        <span>Description</span>
        <textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} rows={5} />
      </label>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-neutral-900">Photos</p>
            <p className="text-sm text-neutral-500">Drag photos here, paste screenshots, or click to choose files.</p>
          </div>
          <div className="rounded-full border border-[rgba(31,41,55,0.08)] bg-[rgba(248,246,240,0.92)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
            {imageUrls.length} uploaded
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
            {uploadingImages ? "Uploading photos..." : "Drop photos, paste, or click here"}
          </span>
          <span className="mt-2 text-sm text-neutral-500">JPG, PNG, WEBP up to 5 MB each</span>
        </button>

        {imageUrls.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {imageUrls.map((url) => (
              <article key={url} className="overflow-hidden rounded-[1.4rem] border border-[rgba(31,41,55,0.08)] bg-white">
                <div className="aspect-[4/3] bg-[rgba(248,246,240,0.65)]">
                  <div className="relative h-full w-full">
                    <Image src={url} alt="Apartment upload preview" fill sizes="(max-width: 1280px) 50vw, 33vw" className="object-cover" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 p-3">
                  <p className="truncate text-xs text-neutral-500">{url.split("/").pop()}</p>
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    className="sales-mini-button sales-mini-button-danger shrink-0"
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {error && <p className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}
      {success && <p className="rounded-[1.25rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</p>}

      <button type="submit" disabled={submitting || uploadingImages} className="sales-primary-button disabled:cursor-not-allowed disabled:opacity-60">
        {submitting ? "Saving apartment..." : "Add New Apartment"}
      </button>
    </form>
  );
}

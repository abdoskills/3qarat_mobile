"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { createLead, submitSoldLeadFeedback, trackSalesActivity } from "@/lib/api";
import { SalesContact, SoldFeedback } from "@/types/api";

type Props = {
  propertyId: number;
  propertyStatus: "available" | "sold_out";
  salesContact: SalesContact | null;
  soldFeedback?: SoldFeedback | null;
};

type SubmittedRating = {
  name: string;
  rating: number;
  comment: string;
};

const ratingLabels: Record<number, string> = {
  1: "ضعيف",
  2: "مقبول",
  3: "جيد",
  4: "جيد جدًا",
  5: "ممتاز",
};

function RatingStar({ active, size = "h-8 w-8" }: { active: boolean; size?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`${size} transition duration-200 ${active ? "fill-[#d6a63a] text-[#d6a63a]" : "fill-transparent text-[rgba(31,41,55,0.22)]"}`}
    >
      <path
        stroke="currentColor"
        strokeWidth="1.6"
        d="M12 3.4l2.63 5.33 5.88.85-4.25 4.14 1 5.85L12 16.84l-5.26 2.73 1-5.85-4.25-4.14 5.88-.85L12 3.4z"
      />
    </svg>
  );
}

function RatingPreview({ name, rating, comment, title }: { name: string; rating: number; comment: string | null; title: string }) {
  return (
    <div className="rounded-[1.4rem] border border-emerald-200 bg-emerald-50/80 p-4 sm:rounded-[1.6rem] sm:p-5">
      <p className="text-xs font-extrabold tracking-[0.18em] text-emerald-700">{title}</p>
      <div className="mt-3 flex items-center justify-between gap-4">
        <div>
          <p className="text-base font-bold text-foreground sm:text-lg">{name}</p>
          <p className="text-sm text-muted">رأي المشتري في التواصل</p>
        </div>
        <p className="text-sm font-semibold text-emerald-700">{ratingLabels[rating]}</p>
      </div>
      <div className="mt-3 flex items-center gap-1" dir="ltr">
        {[1, 2, 3, 4, 5].map((value) => (
          <RatingStar key={value} active={value <= rating} size="h-6 w-6" />
        ))}
      </div>
      {comment ? (
        <p className="mt-4 rounded-2xl bg-white/85 px-4 py-3 text-sm leading-7 text-muted">{comment}</p>
      ) : (
        <p className="mt-4 text-sm text-muted">لم يضف المشتري تعليقًا نصيًا مع التقييم.</p>
      )}
    </div>
  );
}

export default function LeadForm({ propertyId, propertyStatus, salesContact, soldFeedback = null }: Props) {
  const router = useRouter();
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [ratingName, setRatingName] = useState("");
  const [ratingPhone, setRatingPhone] = useState("");
  const [ratingComment, setRatingComment] = useState("");
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [ratingSuccess, setRatingSuccess] = useState<string | null>(null);
  const [submittedRating, setSubmittedRating] = useState<SubmittedRating | null>(null);

  const isSoldOut = propertyStatus === "sold_out";
  const hasDirectPhone = Boolean(salesContact?.phone);
  const directPhoneHref = salesContact?.phone ? `tel:${salesContact.phone.replace(/\s+/g, "")}` : null;
  const visibleRating = submittedRating
    ? { name: submittedRating.name, rating: submittedRating.rating, comment: submittedRating.comment }
    : soldFeedback?.rating
      ? { name: soldFeedback.buyer_name, rating: soldFeedback.rating, comment: soldFeedback.comment }
      : null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await createLead({
        client_name: clientName,
        client_phone: clientPhone,
        client_note: message,
        property_id: propertyId,
      });

      void trackSalesActivity({
        property_id: propertyId,
        event_type: "inquiry_submitted",
        visitor_name: clientName,
        visitor_phone: clientPhone,
        meta: {
          source: "lead-form",
        },
      }).catch(() => null);

      router.push(`/inquiry-success?propertyId=${propertyId}`);
    } catch (submissionError: unknown) {
      setError(submissionError instanceof Error ? submissionError.message : "حدث خطأ أثناء الإرسال.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRatingSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!ratingValue) {
      setRatingError("اختر تقييمًا من 1 إلى 5 نجوم أولًا.");
      return;
    }

    setRatingLoading(true);
    setRatingError(null);
    setRatingSuccess(null);

    try {
      const response = await submitSoldLeadFeedback(propertyId, {
        client_name: ratingName,
        client_phone: ratingPhone,
        rating: ratingValue,
        feedback: ratingComment || undefined,
      });

      setSubmittedRating({
        name: ratingName,
        rating: ratingValue,
        comment: ratingComment,
      });
      setRatingSuccess(response.message);
      setRatingName("");
      setRatingPhone("");
      setRatingComment("");
      setRatingValue(0);
    } catch (submissionError: unknown) {
      setRatingError(submissionError instanceof Error ? submissionError.message : "تعذر حفظ التقييم.");
    } finally {
      setRatingLoading(false);
    }
  }

  return (
    <div className="glass-card rounded-[1.75rem] p-5 sm:rounded-[2rem] sm:p-7">
      <p className="eyebrow">{isSoldOut ? "العقار مباع" : "تواصل مع الفريق"}</p>
      <h2 className="section-title mt-4 text-3xl text-foreground sm:text-4xl">
        {isSoldOut ? "العقار تم بيعه" : "اطلب المزيد من التفاصيل"}
      </h2>
      <p className="mt-3 text-sm leading-7 text-muted">
        {isSoldOut
          ? "يمكنك تصفح تفاصيل العقار بشكل طبيعي، لكن تم إيقاف نموذج التواصل لهذا العقار لأنه لم يعد متاحًا."
          : "أرسل استفسارك وسيقوم مسؤول المبيعات المختص بالتواصل معك في أقرب وقت."}
      </p>

      {salesContact && (
        <div className="mt-6 rounded-[1.4rem] bg-surface-strong/70 p-4 sm:rounded-[1.6rem] sm:p-5">
          <p className="text-xs font-extrabold tracking-[0.18em] text-brand-strong">بيانات مسؤول المبيعات</p>
          <p className="mt-3 text-base font-bold text-foreground sm:text-lg">{salesContact.name}</p>
          {salesContact.phone && <p className="text-sm text-muted">{salesContact.phone}</p>}
          {salesContact.email && <p className="text-sm text-muted">{salesContact.email}</p>}
        </div>
      )}

      {isSoldOut ? (
        <div className="mt-6 space-y-5">
          {visibleRating && (
            <RatingPreview
              name={visibleRating.name}
              rating={visibleRating.rating}
              comment={visibleRating.comment}
              title="رأي المشتري بعد إتمام البيع"
            />
          )}

          <div className="rounded-[1.4rem] border border-danger/20 bg-danger/8 p-4 text-sm leading-7 text-danger sm:rounded-[1.6rem] sm:p-5">
            لا يمكن إدخال بيانات جديدة أو إرسال استفسار لهذا العقار بعد الآن. إذا كنت تبحث عن عقار مشابه، يمكنك التواصل هاتفيًا مع مسؤول المبيعات لمعرفة الفرص القريبة منه.
          </div>

          {hasDirectPhone && directPhoneHref ? (
            <a href={directPhoneHref} className="button-primary w-full">
              اتصل بمسؤول المبيعات
            </a>
          ) : (
            <div className="rounded-[1.4rem] border border-border bg-white/70 p-4 text-sm text-muted sm:rounded-[1.6rem] sm:p-5">
              لا يوجد رقم هاتف مباشر متاح حاليًا لمسؤول المبيعات.
            </div>
          )}

          {!visibleRating && (
            <div className="rounded-[1.4rem] border border-[rgba(184,137,31,0.2)] bg-[rgba(248,246,240,0.82)] p-4 sm:rounded-[1.6rem] sm:p-5">
              <p className="text-xs font-extrabold tracking-[0.18em] text-brand-strong">إذا كنت المشتري</p>
              <h3 className="mt-3 text-lg font-bold text-foreground sm:text-xl">قيّم تجربة التواصل بعد البيع</h3>
              <p className="mt-2 text-sm leading-7 text-muted">
                هذا التقييم مخصص فقط للشخص الذي اشترى العقار بالفعل. يجب أن يطابق الاسم ورقم الهاتف بيانات الصفقة المباعة.
              </p>

              <form onSubmit={handleRatingSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">الاسم الكامل</label>
                  <input
                    value={ratingName}
                    onChange={(event) => setRatingName(event.target.value)}
                    className="w-full rounded-2xl border border-border bg-white/90 px-4 py-3 outline-none transition focus:border-brand"
                    placeholder="مثال: محمد أحمد"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">رقم الهاتف</label>
                  <input
                    value={ratingPhone}
                    onChange={(event) => setRatingPhone(event.target.value)}
                    className="w-full rounded-2xl border border-border bg-white/90 px-4 py-3 outline-none transition focus:border-brand"
                    placeholder="مثال: 0100 123 4567"
                    required
                  />
                </div>

                <div>
                  <label className="mb-3 block text-xs font-extrabold tracking-[0.18em] text-muted">التقييم</label>
                  <div className="flex flex-wrap items-center gap-1" dir="ltr">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRatingValue(value)}
                        className="rounded-full p-1 transition hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(184,137,31,0.18)]"
                        aria-label={`${value} من 5 نجوم`}
                        aria-pressed={ratingValue === value}
                      >
                        <RatingStar active={value <= ratingValue} />
                      </button>
                    ))}
                  </div>

                  <div className="mt-2 min-h-6">
                    {ratingValue > 0 ? (
                      <p className="text-sm font-semibold text-muted">تقييمك: {ratingLabels[ratingValue]}</p>
                    ) : (
                      <p className="text-sm text-muted">اختر عدد النجوم المناسب.</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">تعليقك</label>
                  <textarea
                    value={ratingComment}
                    onChange={(event) => setRatingComment(event.target.value)}
                    rows={4}
                    className="w-full rounded-2xl border border-border bg-white/90 px-4 py-3 outline-none transition focus:border-brand"
                    placeholder="اكتب رأيك في سرعة التواصل أو الاحترافية أو المتابعة."
                  />
                </div>

                <button
                  type="submit"
                  disabled={ratingLoading}
                  className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {ratingLoading ? "جاري حفظ التقييم..." : "إرسال التقييم"}
                </button>

                {ratingError && <p className="rounded-2xl bg-danger/8 px-4 py-3 text-sm font-semibold text-danger">{ratingError}</p>}
                {ratingSuccess && <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{ratingSuccess}</p>}
              </form>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">الاسم الكامل</label>
            <input
              value={clientName}
              onChange={(event) => setClientName(event.target.value)}
              className="w-full rounded-2xl border border-border bg-white/85 px-4 py-3 outline-none transition focus:border-brand"
              placeholder="مثال: محمد أحمد"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">رقم الهاتف</label>
            <input
              value={clientPhone}
              onChange={(event) => setClientPhone(event.target.value)}
              className="w-full rounded-2xl border border-border bg-white/85 px-4 py-3 outline-none transition focus:border-brand"
              placeholder="مثال: 0100 123 4567"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-extrabold tracking-[0.18em] text-muted">الرسالة</label>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              className="w-full rounded-2xl border border-border bg-white/85 px-4 py-3 outline-none transition focus:border-brand"
              placeholder="اكتب لنا نوع المتابعة أو التفاصيل التي تحتاجها."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "جاري الإرسال..." : "إرسال الاستفسار"}
          </button>

          {error && <p className="rounded-2xl bg-danger/8 px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
        </form>
      )}
    </div>
  );
}

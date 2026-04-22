import { LoadingScreen } from "@/components/layout/LoadingScreen";

export default function Loading() {
  return (
    <LoadingScreen
      eyebrow="جاري التحميل"
      title="نجهز الصفحة التالية لك"
      description="نعمل الآن على جلب أحدث بيانات العقارات وتجهيز التجربة بأفضل سرعة ممكنة."
      overlay
    />
  );
}

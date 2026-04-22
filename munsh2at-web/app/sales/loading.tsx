import { LoadingScreen } from "@/components/layout/LoadingScreen";

export default function Loading() {
  return (
    <LoadingScreen
      eyebrow="المبيعات"
      title="يتم تجهيز لوحة المبيعات"
      description="نحمل بيانات الصفقات والنشاطات الأخيرة حتى تظهر لك لوحة العمل كاملة."
      variant="workspace"
    />
  );
}

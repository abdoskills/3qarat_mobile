import { LoadingScreen } from "@/components/layout/LoadingScreen";

export default function Loading() {
  return (
    <LoadingScreen
      eyebrow="مساحة العمل"
      title="نعرض مؤشرات المبيعات الآن"
      description="يتم تحميل الأداء الشهري والصفقات والمتابعة اليومية داخل لوحة العمل."
      variant="workspace"
      container="div"
    />
  );
}

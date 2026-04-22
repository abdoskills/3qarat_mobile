import { LoadingScreen } from "@/components/layout/LoadingScreen";

export default function AdminLoading() {
  return (
    <LoadingScreen
      eyebrow="الإدارة"
      title="لوحة الإدارة قيد التجهيز"
      description="نجمع بيانات المستخدمين والصلاحيات وأحدث التحديثات لعرضها لك بشكل منظم."
      variant="workspace"
    />
  );
}

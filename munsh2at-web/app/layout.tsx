import type { Metadata } from "next";

import "./globals.css";

import { AppChrome } from "@/components/layout/AppChrome";

export const metadata: Metadata = {
  title: "منشآت العقارية",
  description: "منصة عقارية عربية لعرض الفرص المميزة وإدارة المتابعة البيعية باحتراف.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="antialiased">
      <body>
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}

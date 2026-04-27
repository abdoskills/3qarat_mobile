import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Noto_Kufi_Arabic } from "next/font/google";

import "./globals.css";

import { AppChrome } from "@/components/layout/AppChrome";

const display = Noto_Kufi_Arabic({
  variable: "--font-display",
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
});

const body = IBM_Plex_Sans_Arabic({
  variable: "--font-body",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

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
    <html lang="ar" dir="rtl" className={`${display.variable} ${body.variable} antialiased`}>
      <body>
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}

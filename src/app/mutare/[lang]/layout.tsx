import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isLocale } from "@/i18n/config";
import "./notice.css";

export const metadata: Metadata = {
  title: "Dellys → Impuls Sport",
  robots: { index: false, follow: true },
};

export default async function MoveNoticeLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return <html lang={lang}><body>{children}</body></html>;
}

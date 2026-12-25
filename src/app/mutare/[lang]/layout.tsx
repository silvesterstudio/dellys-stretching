import type { Metadata } from "next";
import { Unbounded } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isLocale } from "@/i18n/config";
import "./notice.css";

const unbounded = Unbounded({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "700", "900"],
  display: "swap",
  variable: "--font-unbounded",
});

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

  return <html lang={lang} className={unbounded.variable}><body>{children}</body></html>;
}

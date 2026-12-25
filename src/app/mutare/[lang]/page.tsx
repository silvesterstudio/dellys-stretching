import { notFound } from "next/navigation";
import { cookies, headers } from "next/headers";
import { isLocale } from "@/i18n/config";
import { AuthHashRelay } from "@/components/auth/AuthHashRelay";
import { ContinueToProgram } from "./ContinueToProgram";

const copy = {
  ro: {
    title: "Dellys se mută la Impuls Sport",
    description: "De acum, programul și rezervările pentru antrenamentele de grup Dellys sunt pe Impuls Sport.",
  },
  ru: {
    title: "Dellys переходит на Impuls Sport",
    description: "Теперь расписание и запись на групповые тренировки Dellys доступны на сайте Impuls Sport.",
  },
};

export default async function MoveNoticePage({ params, searchParams }: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ loc?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const { loc } = await searchParams;
  // Cookie presence only avoids an unnecessary round trip for anonymous visitors.
  // The shared Impuls backend validates the session before issuing a handoff.
  const hasSessionCookie = (await cookies()).getAll()
    .some(({ name }) => /^sb-[a-z0-9-]+-auth-token(?:\.[0-9]+)?$/i.test(name));
  const impulsOrigin = process.env.DELLYS_HANDOFF_IMPULS_ORIGIN ?? "https://impulssport.md";
  const destination = hasSessionCookie
    ? new URL("/api/auth/dellys/start", impulsOrigin)
    : new URL(`/classes/${lang}/program`, impulsOrigin);
  if (hasSessionCookie) {
    destination.searchParams.set("lang", lang);
    const requestHeaders = await headers();
    if (requestHeaders.get("host") === "www.dellys.md" ||
        requestHeaders.get("x-forwarded-host") === "www.dellys.md") {
      destination.searchParams.set("source", "www");
    }
  }
  if (loc && /^[a-z0-9_-]{1,64}$/i.test(loc)) destination.searchParams.set("loc", loc);

  return (
    <main className="move-notice">
      <AuthHashRelay locale={lang} />
      <div className="move-notice-card">
        {/* The file comes from impulssport.md through the shared rewrite. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="move-notice-logo" src="/impulsnewlogo.png" alt="Impuls Sport" />
        <h1>{copy[lang].title}</h1>
        <p>{copy[lang].description}</p>
        <ContinueToProgram locale={lang} href={destination.href} />
      </div>
    </main>
  );
}

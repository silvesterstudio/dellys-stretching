import { notFound } from "next/navigation";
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
  const program = new URL(`/classes/${lang}/program`, "https://impulssport.md");
  if (loc && /^[a-z0-9_-]{1,64}$/i.test(loc)) program.searchParams.set("loc", loc);

  return (
    <main className="move-notice">
      <AuthHashRelay locale={lang} />
      <div className="move-notice-card">
        <h1>{copy[lang].title}</h1>
        <p>{copy[lang].description}</p>
        <ContinueToProgram locale={lang} href={program.href} />
      </div>
    </main>
  );
}

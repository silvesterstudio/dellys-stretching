"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/constants";

const redirectDelaySeconds = 10;
const copy = {
  ro: {
    open: "Vezi programul grupelor",
    pending: `Vei ajunge automat la program în ${redirectDelaySeconds} secunde.`,
    cancelled: "Redirecționarea automată s-a oprit.",
    stop: "Oprește redirecționarea",
  },
  ru: {
    open: "Открыть расписание",
    pending: `Расписание откроется автоматически через ${redirectDelaySeconds} секунд.`,
    cancelled: "Автоматический переход остановлен.",
    stop: "Остановить переход",
  },
};

export function ContinueToProgram({ locale, href }: { locale: Locale; href: string }) {
  const [active, setActive] = useState(true);
  const text = copy[locale];

  useEffect(() => {
    if (!active) return;
    const timeoutId = window.setTimeout(() => window.location.replace(href), redirectDelaySeconds * 1000);
    return () => window.clearTimeout(timeoutId);
  }, [active, href]);

  return (
    <div className="move-notice-actions">
      <a className="move-notice-link" href={href}>{text.open}</a>
      <div className="move-notice-timer">
        <p role="status">{active ? text.pending : text.cancelled}</p>
        {active && <button type="button" onClick={() => setActive(false)}>{text.stop}</button>}
      </div>
    </div>
  );
}

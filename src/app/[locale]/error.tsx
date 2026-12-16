"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("errors");
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="container-site flex min-h-[60vh] flex-col items-start justify-center py-24" role="alert">
      <h1 className="text-4xl sm:text-5xl">{t("errorTitle")}</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-600">{t("errorBody")}</p>
      <Button size="lg" className="mt-8" onClick={() => retry()}>
        {t("retry")}
      </Button>
    </section>
  );
}

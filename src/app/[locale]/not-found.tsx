import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("errors");
  return (
    <section className="container-site flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="eyebrow mb-4">404</p>
      <h1 className="text-4xl sm:text-5xl">{t("notFoundTitle")}</h1>
      <p className="mt-4 max-w-xl text-lg text-ink-600">{t("notFoundBody")}</p>
      <Link href="/" className={buttonClasses("primary", "lg", "mt-8")}>
        {t("goHome")}
      </Link>
    </section>
  );
}

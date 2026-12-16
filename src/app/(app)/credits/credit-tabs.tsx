import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CREDIT_KINDS } from "@/lib/credits";
import { chipVariants } from "@bloomper/fgv-web-ui/shell/chips";

/**
 * Links between the kinds of credit, the current one marked.
 */
export async function CreditTabs({ current }: { current: string }) {
  const t = await getTranslations("Credits");

  return (
    <nav
      aria-label={t("kinds")}
      className="flex flex-wrap gap-2"
    >
      {Object.keys(CREDIT_KINDS).map((segment) => (
        <Link
          key={segment}
          href={`/credits/${segment}`}
          aria-current={segment === current ? "page" : undefined}
          className={chipVariants({ active: segment === current })}
        >
          {t(`kind.${segment}`)}
        </Link>
      ))}
    </nav>
  );
}

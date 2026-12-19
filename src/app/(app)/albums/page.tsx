import { Suspense } from "react";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { AlbumGrid } from "@/components/album/album-grid";
import { SortSelect } from "@/components/sort-select.client";
import { getAlbums } from "@/lib/catalog/catalog.server";
import type { AlbumSort } from "@/gql/graphql";
import { decadesOf, parseDecade } from "@/utils/decades";
import { Policies } from "@/utils/policy.server";
import { withPolicyPage } from "@/utils/route.server";
import { kindName } from "@/utils/format";
import { DataEmpty } from "@bloomper/fgv-web-ui/shell/data-empty";
import { Page, PageHeader } from "@bloomper/fgv-web-ui/shell/page-header";
import { FilterBar, FilterReset, FilterSelect, FilterToggle } from "@bloomper/fgv-web-ui/shell/url-filters";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SORTS: AlbumSort[] = ["YEAR_DESC", "YEAR_ASC", "TITLE", "PUBLISHED", "RATING", "LIKES", "PLAYS"];

type Params = {
  category?: string;
  year?: string;
  decade?: string;
  spex?: string;
  sort?: string;
  liked?: string;
  kind?: string;
};

export default async function AlbumsPage({ searchParams }: { searchParams: Promise<Params> }) {
  return withPolicyPage(Policies.app.requireAccess, async () => {
    const t = await getTranslations("Albums");
    const { category, year, decade, spex, sort, liked, kind } = await searchParams;
    const locale = await getLocale();
    const kindId = kind && ID.test(kind) ? kind : null;
    const categoryId = category && ID.test(category) ? category : null;
    const yearNumber = year && /^\d{4}$/.test(year) ? Number(year) : null;
    const decadeNumber = yearNumber ? null : parseDecade(decade);
    const spexId = spex && ID.test(spex) ? spex : null;
    const sortBy = SORTS.find((candidate) => candidate === sort) ?? "YEAR_DESC";
    const onlyLiked = liked === "1";
    const data = await getAlbums({
      categoryId,
      year: yearNumber,
      spexId,
      sort: sortBy,
      liked: onlyLiked || null,
      kindId,
      fromYear: decadeNumber ? decadeNumber : null,
      toYear: decadeNumber ? decadeNumber + 9 : null,
    });
    // The spex as the albums have it: the original when the filter is one, else the revival itself.
    const linked = data?.albums.flatMap((album) => album.spex);
    const spexTitle = spexId
      ? (linked?.find((item) => item.id === spexId)?.title ?? linked?.find((item) => item.familyId === spexId)?.title)
      : null;
    const filter = {
      category: categoryId ?? undefined,
      kind: kindId ?? undefined,
      decade: decadeNumber ? String(decadeNumber) : undefined,
      year: yearNumber ? String(yearNumber) : undefined,
      liked: onlyLiked ? "1" : undefined,
      spex: spexId ?? undefined,
      sort: sortBy === "YEAR_DESC" ? undefined : sortBy,
    };
    const withoutSpex = new URLSearchParams(
      Object.entries(filter).flatMap(([key, value]) => (value && key !== "spex" ? [[key, value]] : []))
    );
    const years = data?.years ?? [];
    // Kinds are configured by admins; those without albums are not offered
    const kinds = (data?.albumKinds ?? []).filter((item) => item.albumCount > 0 || item.id === kindId);

    return (
      <Page variant="content">
        <PageHeader
          title={t("title")}
          actions={
            <Suspense>
              <SortSelect
                label={t("sortLabel")}
                value={sortBy}
                options={SORTS.map((value) => ({ value, label: t(`sort.${value}`) }))}
              />
            </Suspense>
          }
        />
        {spexId && (
          <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
            <span>{t("spexFilter", { title: spexTitle ?? "?" })}</span>
            <Link
              href={withoutSpex.size ? `/albums?${withoutSpex}` : "/albums"}
              className="text-link hover:text-link/80"
            >
              {t("clearSpex")}
            </Link>
          </p>
        )}
        <FilterBar
          label={t("filters")}
          values={filter}
        >
          <FilterSelect
            name="category"
            label={t("categories")}
            allLabel={t("allCategories")}
            options={data?.categories.map((item) => ({ value: item.id, label: item.name })) ?? []}
          />
          {(kinds.length > 1 || kindId) && (
            <FilterSelect
              name="kind"
              label={t("kinds")}
              allLabel={t("allKinds")}
              options={kinds.map((item) => ({ value: item.id, label: kindName(item, locale) }))}
            />
          )}
          <FilterSelect
            name="decade"
            label={t("decades")}
            allLabel={t("allDecades")}
            options={decadesOf(years).map((item) => ({ value: String(item), label: t("decade", { decade: item }) }))}
            clears={["year"]}
          />
          <FilterSelect
            name="year"
            label={t("years")}
            allLabel={t("allYears")}
            options={years.map((item) => ({ value: String(item), label: String(item) }))}
            clears={["decade"]}
          />
          <FilterToggle
            name="liked"
            label={t("onlyLiked")}
          />
          <FilterReset
            names={["category", "kind", "decade", "year", "liked", "spex"]}
            label={t("resetFilters")}
          />
        </FilterBar>
        {data && data.albums.length > 0 ? (
          <AlbumGrid albums={data.albums} />
        ) : (
          <DataEmpty
            title={t("none")}
            description={null}
          />
        )}
      </Page>
    );
  });
}

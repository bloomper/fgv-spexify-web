import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Plus, Send } from "lucide-react";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Badge } from "@bloomper/fgv-web-ui/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@bloomper/fgv-web-ui/ui/table";
import { DataEmpty } from "@bloomper/fgv-web-ui/shell/data-empty";
import { Page, PageHeader } from "@bloomper/fgv-web-ui/shell/page-header";
import { pageOf, pageSizeOf } from "@bloomper/fgv-web-ui/shell/pagination";
import { ServerPagination } from "@bloomper/fgv-web-ui/shell/server-pagination";
import {
  FilterBar,
  FilterChoice,
  FilterReset,
  FilterSearch,
  FilterSelect,
} from "@bloomper/fgv-web-ui/shell/url-filters";
import { getAlbums } from "@/lib/catalog/catalog.server";
import { Policies } from "@/utils/policy.server";
import { withPolicyPage } from "@/utils/route.server";
import { kindName } from "@/utils/format";

const DEFAULT_PAGE_SIZE = 25;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FILTERS = ["q", "category", "kind", "year", "status"];

type Search = {
  q?: string;
  category?: string;
  kind?: string;
  year?: string;
  status?: string;
  page?: string;
  size?: string;
};

/**
 * Every album, published or not, for editors: narrowed by text, spex category, kind, year and whether it is published,
 * in the address like the other applications' lists, and paged.
 */
export default async function ManageAlbumsPage({ searchParams }: { searchParams: Promise<Search> }) {
  return withPolicyPage(Policies.editor.requireEditor, async () => {
    const t = await getTranslations("Manage");
    const locale = await getLocale();
    const search = await searchParams;
    const q = search.q?.trim().slice(0, 100) || undefined;
    const categoryId = search.category && ID.test(search.category) ? search.category : undefined;
    const kindId = search.kind && ID.test(search.kind) ? search.kind : undefined;
    const year = /^\d{4}$/.test(search.year ?? "") ? Number(search.year) : undefined;
    const status = search.status === "published" || search.status === "unpublished" ? search.status : undefined;
    const [all, data] = await Promise.all([
      getAlbums({ includeUnpublished: true }),
      q || categoryId || kindId || year
        ? getAlbums({ includeUnpublished: true, q, categoryId, kindId, year })
        : undefined,
    ]);
    const albums =
      (data ?? all)?.albums.filter((album) => !status || album.published === (status === "published")) ?? [];
    const unpublished = all?.albums.filter((album) => !album.published).length ?? 0;
    const pageSize = pageSizeOf(search.size, DEFAULT_PAGE_SIZE);
    const pages = Math.max(1, Math.ceil(albums.length / pageSize));
    const page = Math.min(pageOf(search.page), pages);
    const shown = albums.slice((page - 1) * pageSize, page * pageSize);

    return (
      <Page variant="content">
        <PageHeader
          title={t("albums")}
          description={t("albumCount", { count: albums.length })}
          actions={
            <>
              {unpublished > 0 && (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/manage/publish" />}
                >
                  <Send />
                  {t("publishWaiting", { count: unpublished })}
                </Button>
              )}
              <Button
                nativeButton={false}
                render={<Link href="/manage/albums/new" />}
              >
                <Plus />
                {t("newAlbum")}
              </Button>
            </>
          }
        />
        <FilterBar
          label={t("filterAlbums")}
          values={{
            q,
            category: categoryId,
            kind: kindId,
            year: year ? String(year) : undefined,
            status,
            size: search.size,
          }}
        >
          <FilterSearch
            name="q"
            label={t("searchAlbums")}
          />
          <FilterSelect
            name="category"
            label={t("category")}
            allLabel={t("allCategories")}
            options={all?.categories.map((category) => ({ value: category.id, label: category.name })) ?? []}
          />
          <FilterSelect
            name="kind"
            label={t("kind")}
            allLabel={t("allKinds")}
            options={all?.albumKinds.map((kind) => ({ value: kind.id, label: kindName(kind, locale) })) ?? []}
          />
          <FilterSelect
            name="year"
            label={t("year")}
            allLabel={t("allYears")}
            options={all?.years.map((value) => ({ value: String(value), label: String(value) })) ?? []}
          />
          <FilterChoice
            name="status"
            label={t("status")}
            options={[
              { value: "all", label: t("allStatuses") },
              { value: "unpublished", label: t("unpublished") },
              { value: "published", label: t("published") },
            ]}
          />
          <FilterReset
            names={FILTERS}
            label={t("resetFilters")}
          />
        </FilterBar>
        {shown.length === 0 ? (
          <DataEmpty
            title={
              albums.length === 0 && !FILTERS.some((name) => search[name as keyof Search])
                ? t("noAlbums")
                : t("noMatchingAlbums")
            }
            description={null}
          />
        ) : (
          <div>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("title")}</TableHead>
                    <TableHead>{t("year")}</TableHead>
                    <TableHead className="hidden sm:table-cell">{t("category")}</TableHead>
                    <TableHead className="hidden sm:table-cell">{t("tracks")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((album) => (
                    <TableRow key={album.id}>
                      <TableCell className="whitespace-normal">
                        <Link
                          href={`/manage/albums/${album.id}`}
                          className="hover:text-link font-medium"
                        >
                          {album.title}
                        </Link>
                        {!album.kind.isDefault && (
                          <span className="text-muted-foreground ml-2 text-xs">{kindName(album.kind, locale)}</span>
                        )}
                      </TableCell>
                      <TableCell className="tabular-nums">{album.year}</TableCell>
                      <TableCell className="hidden sm:table-cell">{album.spex[0]?.categoryName}</TableCell>
                      <TableCell className="hidden tabular-nums sm:table-cell">{album.trackCount}</TableCell>
                      <TableCell>
                        {album.published ? (
                          <Badge variant="secondary">{t("published")}</Badge>
                        ) : (
                          <Badge variant="outline">{t("unpublished")}</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <ServerPagination
              page={page}
              pageSize={pageSize}
              pages={pages}
            />
          </div>
        )}
      </Page>
    );
  });
}

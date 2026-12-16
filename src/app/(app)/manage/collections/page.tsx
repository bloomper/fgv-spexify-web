import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Plus } from "lucide-react";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@bloomper/fgv-web-ui/ui/table";
import { getCollections } from "@/lib/catalog/catalog.server";
import { formatInstant } from "@/utils/format";
import { Policies } from "@/utils/policy.server";
import { withPolicyPage } from "@/utils/route.server";
import { DataEmpty } from "@bloomper/fgv-web-ui/shell/data-empty";
import { Page, PageHeader } from "@bloomper/fgv-web-ui/shell/page-header";
import { pageOf, pageSizeOf } from "@bloomper/fgv-web-ui/shell/pagination";
import { ServerPagination } from "@bloomper/fgv-web-ui/shell/server-pagination";
import { FilterBar, FilterReset, FilterSearch } from "@bloomper/fgv-web-ui/shell/url-filters";

const DEFAULT_PAGE_SIZE = 25;

/** The collections, for editors: searched by title or description, in the address, and paged like the albums. */
export default async function ManageCollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; size?: string }>;
}) {
  return withPolicyPage(Policies.editor.requireEditor, async () => {
    const t = await getTranslations("Collections");
    const search = await searchParams;
    const q = search.q?.trim().slice(0, 100) || undefined;
    const needle = q?.toLocaleLowerCase("sv");
    const all = await getCollections();
    const collections = needle
      ? all.filter((collection) =>
          [collection.title, collection.description].some((text) => text?.toLocaleLowerCase("sv").includes(needle))
        )
      : all;
    const pageSize = pageSizeOf(search.size, DEFAULT_PAGE_SIZE);
    const pages = Math.max(1, Math.ceil(collections.length / pageSize));
    const page = Math.min(pageOf(search.page), pages);
    const shown = collections.slice((page - 1) * pageSize, page * pageSize);

    return (
      <Page variant="content">
        <PageHeader
          title={t("manageTitle")}
          actions={
            <Button
              nativeButton={false}
              render={<Link href="/manage/collections/new" />}
            >
              <Plus />
              {t("new")}
            </Button>
          }
        />
        <p className="text-muted-foreground max-w-prose text-sm">{t("manageText")}</p>
        {all.length > 0 && (
          <FilterBar
            label={t("filter")}
            values={{ q, size: search.size }}
          >
            <FilterSearch
              name="q"
              label={t("search")}
            />
            <FilterReset
              names={["q"]}
              label={t("resetFilters")}
            />
          </FilterBar>
        )}
        {shown.length === 0 ? (
          <DataEmpty
            title={all.length === 0 ? t("none") : t("noMatches")}
            description={null}
          />
        ) : (
          <div>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("titleLabel")}</TableHead>
                    <TableHead>{t("albumsLabel")}</TableHead>
                    <TableHead className="hidden sm:table-cell">{t("changed")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((collection) => (
                    <TableRow key={collection.id}>
                      <TableCell className="whitespace-normal">
                        <Link
                          href={`/manage/collections/${collection.id}`}
                          className="hover:text-link font-medium"
                        >
                          {collection.title}
                        </Link>
                      </TableCell>
                      <TableCell className="tabular-nums">{collection.albums.length}</TableCell>
                      <TableCell className="hidden tabular-nums sm:table-cell">
                        {formatInstant(collection.lastModifiedAt ?? collection.createdAt)?.slice(0, 10)}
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

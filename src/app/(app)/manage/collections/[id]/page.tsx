import { notFound } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { RecordHistory } from "@/components/audit/change-log";
import { getAlbums, getCollection, getCollections } from "@/lib/catalog/catalog.server";
import { Policies } from "@/utils/policy.server";
import { withPolicyPage } from "@/utils/route.server";
import { auditLink } from "../../audit/links";
import { CollectionEditor } from "../collection-editor.client";
import { RestructureCollection } from "./restructure-collection.client";
import { Page, PageHeader } from "@bloomper/fgv-web-ui/shell/page-header";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditCollectionPage({ params }: { params: Promise<{ id: string }> }) {
  return withPolicyPage(Policies.editor.requireEditor, async () => {
    const { id } = await params;

    if (!ID.test(id)) {
      notFound();
    }

    const t = await getTranslations("Collections");
    const [collection, data, all] = await Promise.all([
      getCollection(id),
      getAlbums({ includeUnpublished: true }),
      getCollections(),
    ]);

    if (!collection) {
      notFound();
    }
    return (
      <Page variant="content">
        <PageHeader
          title={collection.title}
          actions={
            <Link
              href={`/collections/${collection.id}`}
              className="text-link hover:text-link/80 text-sm"
            >
              {t("view")}
            </Link>
          }
        />
        <CollectionEditor
          collection={{
            id: collection.id,
            title: collection.title,
            description: collection.description,
            albumIds: collection.albums.map((album) => album.id),
          }}
          albums={data?.albums ?? []}
        />
        <RestructureCollection
          collectionId={collection.id}
          collectionTitle={collection.title}
          albums={collection.albums.map((album) => ({ id: album.id, title: album.title, year: album.year }))}
          candidates={all
            .filter((other) => other.id !== collection.id)
            .map((other) => ({ id: other.id, title: other.title, albumCount: other.albums.length }))}
        />
        <RecordHistory
          entityId={collection.id}
          path="/manage/audit"
          linkOf={auditLink}
        />
      </Page>
    );
  });
}

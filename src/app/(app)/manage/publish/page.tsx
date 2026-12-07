import { getLocale, getTranslations } from "next-intl/server";
import { getUnpublished } from "@/lib/catalog/catalog.server";
import { Policies } from "@/utils/policy.server";
import { withPolicyPage } from "@/utils/route.server";
import { kindName } from "@/utils/format";
import { Page, PageHeader } from "@bloomper/fgv-web-ui/shell/page-header";
import { BulkPublish } from "./bulk-publish.client";

/** How many of the tracks wait for their audio, or null when none does. */
const missingAudio = (tracks: { hasAudio: boolean }[]) => {
  const missing = tracks.filter((track) => !track.hasAudio).length;

  return missing > 0 ? { missing, total: tracks.length } : null;
};

/**
 * What waits to be published, e.g. after a migration: unpublished albums and the unpublished tracks of published
 * albums, to publish several or all at once.
 */
export default async function BulkPublishPage() {
  return withPolicyPage(Policies.editor.requireEditor, async () => {
    const [t, locale, data] = await Promise.all([getTranslations("BulkPublish"), getLocale(), getUnpublished()]);

    return (
      <Page variant="content">
        <PageHeader
          title={t("title")}
          description={t("description")}
        />
        <BulkPublish
          albums={(data?.albums ?? []).map((album) => ({
            id: album.id,
            href: `/manage/albums/${album.id}`,
            label: album.title,
            detail: [album.year, album.spex[0]?.categoryName, t("trackCount", { count: album.trackCount })]
              .filter(Boolean)
              .join(" · "),
            badge: album.kind.isDefault ? null : kindName(album.kind, locale),
            missingAudio: missingAudio(album.tracks),
          }))}
          tracks={(data?.tracks ?? []).map((track) => ({
            id: track.id,
            href: `/manage/albums/${track.albumId}`,
            label: `${track.side ?? ""}${track.trackNumber}. ${track.title}`,
            detail: track.albumTitle,
            missingAudio: missingAudio([track]),
          }))}
        />
      </Page>
    );
  });
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ExternalLink } from "lucide-react";
import { PlayAllButtons, TrackList } from "@/components/album/track-list.client";
import { toRows } from "@/components/album/to-rows";
import { CreditName } from "@/components/credit-name";
import { getCreditSpexare, getSpexareCreditTracks } from "@/lib/catalog/catalog.server";
import { getListeningState } from "@/lib/catalog/listening.server";
import { CREDIT_KINDS } from "@/lib/credits";
import { spexregisterSpexareUrl } from "@/lib/spexregister.server";
import { Policies } from "@/utils/policy.server";
import { withPolicyPage } from "@/utils/route.server";
import { DataEmpty } from "@bloomper/fgv-web-ui/shell/data-empty";
import { Page, PageHeader } from "@bloomper/fgv-web-ui/shell/page-header";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The listed tracks a spexare is credited on with a kind, under the name Spexregister has for them. Those who can open
 * Spexregister get a link to the spexare there, as on Spexipedia.
 */
export default async function SpexareCreditPage({ params }: { params: Promise<{ kind: string; id: string }> }) {
  return withPolicyPage(Policies.app.requireAccess, async () => {
    const { kind: segment, id } = await params;
    const kind = CREDIT_KINDS[segment];

    if (!kind || !ID.test(id)) {
      notFound();
    }

    const t = await getTranslations("Credits");
    const [spexare, tracks, listening, spexregisterUrl] = await Promise.all([
      getCreditSpexare(id),
      getSpexareCreditTracks(kind, id),
      getListeningState(),
      spexregisterSpexareUrl(id),
    ]);

    if (!spexare && tracks.length === 0) {
      notFound();
    }

    // Play counts would take a request per song to Navidrome, so the list goes without them, as search does
    const rows = toRows(tracks);

    return (
      <Page variant="content">
        <PageHeader
          title={spexare ? <CreditName name={spexare.name} /> : t("unnamedSpexare")}
          eyebrow={
            <Link
              href={`/credits/${segment}`}
              className="text-link hover:text-link/80"
            >
              {t(`kind.${segment}`)}
            </Link>
          }
          actions={
            spexregisterUrl && (
              <a
                href={spexregisterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link hover:text-link/80 inline-flex items-center gap-1 text-sm"
              >
                {t("inSpexregister")}
                <ExternalLink
                  className="size-3.5"
                  aria-hidden
                />
              </a>
            )
          }
        />
        {rows.length === 0 ? (
          <DataEmpty
            title={t("noTracks")}
            description={null}
          />
        ) : (
          <>
            <PlayAllButtons tracks={rows} />
            <TrackList
              tracks={rows}
              starred={listening.starred}
              playlists={listening.playlists}
              spexflixUrl={null}
              showAlbum
            />
          </>
        )}
      </Page>
    );
  });
}

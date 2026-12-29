"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { formatInstant } from "@/utils/format";
import {
  deleteAlbumAction,
  deleteCollectionAction,
  deleteTrackAction,
  emptyTrashAction,
  trashAlbumAction,
  trashCollectionAction,
  trashTrackAction,
} from "@/app/(app)/manage/actions.server";
import { useDialogs } from "@bloomper/fgv-web-ui/shell/dialogs";
import { DataEmpty } from "@bloomper/fgv-web-ui/shell/data-empty";

type Item = { id: string; title: string; trashedAt?: string | null; detail?: string; albumId?: string };

type Kind = "album" | "track" | "collection";

/**
 * Trashed albums, tracks and collections: editors restore, admins delete for good, which deletes the files; a
 * collection's albums stay.
 */
export function TrashList({
  albums,
  tracks,
  collections,
  admin,
}: {
  albums: Item[];
  tracks: Item[];
  collections: Item[];
  admin: boolean;
}) {
  const t = useTranslations("Trash");
  const { confirm } = useDialogs();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const run = (work: () => Promise<{ ok: boolean; message?: string }>) =>
    startTransition(async () => {
      const result = await work();

      if (result.ok) {
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });

  const restore = (item: Item, kind: Kind) => {
    switch (kind) {
      case "album":
        return trashAlbumAction(item.id, false);
      case "track":
        return trashTrackAction(item.albumId!, item.id, false);
      case "collection":
        return trashCollectionAction(item.id, false);
    }
  };
  const remove = (item: Item, kind: Kind) => {
    switch (kind) {
      case "album":
        return deleteAlbumAction(item.id);
      case "track":
        return deleteTrackAction(item.id);
      case "collection":
        return deleteCollectionAction(item.id);
    }
  };

  const isEmpty = albums.length === 0 && tracks.length === 0 && collections.length === 0;
  const list = (items: Item[], kind: Kind) => (
    <ul className="divide-y rounded-lg border">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-wrap items-center gap-3 px-3 py-2"
        >
          <div className="min-w-0 flex-1">
            <div className="font-medium">{item.title}</div>
            <div className="text-muted-foreground text-xs">
              {[item.detail, item.trashedAt ? t("trashedAt", { date: formatInstant(item.trashedAt) ?? "" }) : null]
                .filter(Boolean)
                .join(" · ")}
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => run(() => restore(item, kind))}
          >
            {t("restore")}
          </Button>
          {admin && (
            <Button
              variant="destructive"
              size="sm"
              disabled={pending}
              onClick={async () => {
                if (
                  await confirm({
                    title: t(kind === "collection" ? "confirmDeleteCollection" : "confirmDelete", {
                      title: item.title,
                    }),
                    confirmLabel: t("delete"),
                    destructive: true,
                  })
                ) {
                  run(() => remove(item, kind));
                }
              }}
            >
              {t("delete")}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-1 flex-col gap-6">
      {isEmpty && (
        <DataEmpty
          title={t("empty")}
          description={null}
        />
      )}
      {admin && !isEmpty && (
        <Button
          variant="destructive"
          disabled={pending}
          onClick={async () => {
            if (await confirm({ title: t("confirmEmpty"), confirmLabel: t("emptyTrash"), destructive: true })) {
              run(emptyTrashAction);
            }
          }}
        >
          {t("emptyTrash")}
        </Button>
      )}
      {albums.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">{t("albums")}</h2>
          {list(albums, "album")}
        </section>
      )}
      {tracks.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">{t("trackHeading")}</h2>
          {list(tracks, "track")}
        </section>
      )}
      {collections.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">{t("collections")}</h2>
          {list(collections, "collection")}
        </section>
      )}
    </div>
  );
}

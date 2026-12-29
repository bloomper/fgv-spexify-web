"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { CollectionForm, type CollectionAlbumOption } from "@/components/album/collection-form.client";
import {
  createCollectionAction,
  trashCollectionAction,
  updateCollectionAction,
} from "@/app/(app)/manage/actions.server";
import { useDialogs } from "@bloomper/fgv-web-ui/shell/dialogs";
import { track } from "@bloomper/fgv-web-ui/shell/track";

type Props = {
  collection?: { id: string; title: string; description?: string | null; albumIds: string[] };
  albums: CollectionAlbumOption[];
};

/**
 * Creates a collection, or changes one or puts it in the trash. The new collection's form starts over after saving, as
 * Cache Components keep the page mounted.
 */
export function CollectionEditor({ collection, albums }: Props) {
  const t = useTranslations("Collections");
  const router = useRouter();
  const { confirm } = useDialogs();
  const [generation, setGeneration] = useState(0);

  return (
    <div className="space-y-6">
      <CollectionForm
        // Merging and splitting change what the form shows: it starts over with the new albums, or saving would undo them
        key={`${generation}:${collection?.description ?? ""}:${collection?.albumIds.join() ?? ""}`}
        albums={albums}
        submitLabel={collection ? t("save") : t("create")}
        initial={
          collection
            ? {
                title: collection.title,
                description: collection.description,
                albumIds: collection.albumIds,
              }
            : undefined
        }
        onSubmit={async (input) => {
          const result = collection
            ? await updateCollectionAction(collection.id, input)
            : await createCollectionAction(input);

          if (!result.ok) {
            toast.error(result.message);
            return false;
          }
          if (collection) {
            toast.success(t("saved"));
            router.refresh();
          } else {
            track("collection-create", { albums: input.albumIds.length });
            router.push(`/manage/collections/${result.data}`);
            setGeneration((current) => current + 1);
          }
          return true;
        }}
      />
      {collection && (
        <Button
          variant="outline"
          onClick={async () => {
            if (
              !(await confirm({
                title: t("confirmTrash"),
                description: t("confirmTrashText"),
                confirmLabel: t("trash"),
              }))
            ) {
              return;
            }

            const result = await trashCollectionAction(collection.id, true);

            if (result.ok) {
              router.push("/manage/collections");
            } else {
              toast.error(result.message);
            }
          }}
        >
          <Trash2 />
          {t("trash")}
        </Button>
      )}
    </div>
  );
}

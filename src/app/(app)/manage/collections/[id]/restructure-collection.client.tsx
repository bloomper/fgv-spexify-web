"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Merge, Split } from "lucide-react";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Checkbox } from "@bloomper/fgv-web-ui/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@bloomper/fgv-web-ui/ui/dialog";
import { Input } from "@bloomper/fgv-web-ui/ui/input";
import { Label } from "@bloomper/fgv-web-ui/ui/label";
import { mergeCollectionsAction, splitCollectionAction } from "@/app/(app)/manage/actions.server";

export type RestructureAlbum = { id: string; title: string; year?: number | null };
export type MergeCandidate = { id: string; title: string; albumCount: number };

/** What to ask before splitting: at least one album moves, and at least one stays. */
export function canSplit(selected: number, total: number): boolean {
  return selected >= 1 && selected < total;
}

/**
 * Splitting a collection in two and merging others into it, as Spexflix does with its collections of videos. The albums
 * themselves are not changed, and the collections merged into this one go to the trash.
 */
export function RestructureCollection({
  collectionId,
  collectionTitle,
  albums,
  candidates,
}: {
  collectionId: string;
  collectionTitle: string;
  albums: RestructureAlbum[];
  candidates: MergeCandidate[];
}) {
  const t = useTranslations("Collections.restructure");
  const [dialog, setDialog] = useState<"split" | "merge" | null>(null);

  return (
    <section className="space-y-2 rounded-lg border p-4">
      <h2 className="text-sm font-semibold">{t("title")}</h2>
      <p className="text-muted-foreground text-sm">{t("text")}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={albums.length < 2}
          onClick={() => setDialog("split")}
        >
          <Split aria-hidden />
          {t("split")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={candidates.length === 0}
          onClick={() => setDialog("merge")}
        >
          <Merge aria-hidden />
          {t("merge")}
        </Button>
      </div>
      {dialog === "split" && (
        <SplitDialog
          collectionId={collectionId}
          collectionTitle={collectionTitle}
          albums={albums}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "merge" && (
        <MergeDialog
          collectionId={collectionId}
          candidates={candidates}
          onClose={() => setDialog(null)}
        />
      )}
    </section>
  );
}

function useSelection() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const toggle = (id: string, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);

      if (on) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });

  return { selected, toggle };
}

function SplitDialog({
  collectionId,
  collectionTitle,
  albums,
  onClose,
}: {
  collectionId: string;
  collectionTitle: string;
  albums: RestructureAlbum[];
  onClose: () => void;
}) {
  const t = useTranslations("Collections.restructure");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(t("splitTitleDefault", { title: collectionTitle }));
  const { selected, toggle } = useSelection();
  const valid = canSplit(selected.size, albums.length) && title.trim().length > 0;

  const submit = () =>
    startTransition(async () => {
      const ids = albums.filter((album) => selected.has(album.id)).map((album) => album.id);
      const result = await splitCollectionAction(collectionId, ids, title.trim());

      if (!result.ok) {
        toast.error(result.message);
      } else if (result.data) {
        toast.success(t("splitDone", { count: ids.length }));
        onClose();
        router.push(`/manage/collections/${result.data}`);
      }
    });

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("split")}</DialogTitle>
        </DialogHeader>
        <p className="text-muted-foreground text-sm">{t("splitText")}</p>
        <div className="space-y-2">
          <Label htmlFor="split-title">{t("splitTitle")}</Label>
          <Input
            id="split-title"
            value={title}
            maxLength={255}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <fieldset className="space-y-1">
          <legend className="text-sm font-medium">
            {t("splitAlbums", { selected: selected.size, total: albums.length })}
          </legend>
          <ul className="max-h-72 space-y-1 overflow-y-auto rounded border p-2">
            {albums.map((album) => (
              <li
                key={album.id}
                className="flex items-center gap-2 text-sm"
              >
                <Checkbox
                  id={`split-${album.id}`}
                  checked={selected.has(album.id)}
                  onCheckedChange={(checked) => toggle(album.id, checked === true)}
                />
                <Label
                  htmlFor={`split-${album.id}`}
                  className="flex-1 font-normal"
                >
                  {[album.title, album.year].filter(Boolean).join(", ")}
                </Label>
              </li>
            ))}
          </ul>
          {selected.size === albums.length && <p className="text-destructive text-sm">{t("splitAll")}</p>}
        </fieldset>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            {tCommon("cancel")}
          </Button>
          <Button
            type="button"
            disabled={!valid || pending}
            onClick={submit}
          >
            {t("splitConfirm", { count: selected.size })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MergeDialog({
  collectionId,
  candidates,
  onClose,
}: {
  collectionId: string;
  candidates: MergeCandidate[];
  onClose: () => void;
}) {
  const t = useTranslations("Collections.restructure");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { selected, toggle } = useSelection();

  const submit = () =>
    startTransition(async () => {
      const result = await mergeCollectionsAction(collectionId, [...selected]);

      if (!result.ok) {
        toast.error(result.message);
      } else if (result.data) {
        toast.success(t("mergeDone", { added: result.data.added, trashed: result.data.trashed }));
        onClose();
        router.refresh();
      }
    });

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("merge")}</DialogTitle>
        </DialogHeader>
        <p className="text-muted-foreground text-sm">{t("mergeText")}</p>
        <ul className="max-h-80 space-y-1 overflow-y-auto rounded border p-2">
          {candidates.map((candidate) => (
            <li
              key={candidate.id}
              className="flex items-center gap-2 text-sm"
            >
              <Checkbox
                id={`merge-${candidate.id}`}
                checked={selected.has(candidate.id)}
                onCheckedChange={(checked) => toggle(candidate.id, checked === true)}
              />
              <Label
                htmlFor={`merge-${candidate.id}`}
                className="flex-1 font-normal"
              >
                {candidate.title}
                <span className="text-muted-foreground"> · {t("albumCount", { count: candidate.albumCount })}</span>
              </Label>
            </li>
          ))}
        </ul>
        {selected.size > 0 && <p className="text-sm">{t("mergeSummary", { count: selected.size })}</p>}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            {tCommon("cancel")}
          </Button>
          <Button
            type="button"
            disabled={selected.size === 0 || pending}
            onClick={submit}
          >
            {t("mergeConfirm", { count: selected.size })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

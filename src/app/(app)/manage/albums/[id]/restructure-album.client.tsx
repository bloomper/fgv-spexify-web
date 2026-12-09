"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Merge, Split } from "lucide-react";
import { Badge } from "@bloomper/fgv-web-ui/ui/badge";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Checkbox } from "@bloomper/fgv-web-ui/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@bloomper/fgv-web-ui/ui/dialog";
import { Input } from "@bloomper/fgv-web-ui/ui/input";
import { Label } from "@bloomper/fgv-web-ui/ui/label";
import { NativeSelect, NativeSelectOption } from "@bloomper/fgv-web-ui/ui/native-select";
import { mergeAlbumsAction, searchMergeCandidatesAction, splitAlbumAction } from "@/app/(app)/manage/actions.server";
import type { KindOption } from "@/components/album/album-form.client";
import { kindName } from "@/utils/format";

export type RestructureTrack = {
  id: string;
  discNumber: number;
  trackNumber: number;
  title: string;
  hasAudio: boolean;
};

export type MergeCandidate = {
  id: string;
  title: string;
  year?: number | null;
  catalogueNumber?: string | null;
  kind: { nameSv: string; nameEn: string };
  published: boolean;
  trackCount: number;
  audioTrackCount: number;
};

/** Whether an album's tracks have audio: none (only entries of the discography), some, or all (or it has no tracks). */
export function audioOf(album: Pick<MergeCandidate, "trackCount" | "audioTrackCount">): "none" | "some" | "all" {
  if (album.trackCount > 0 && album.audioTrackCount === 0) {
    return "none";
  }
  return album.audioTrackCount < album.trackCount ? "some" : "all";
}

/**
 * The rows of the merge dialog: the albums already chosen (so that a new search does not hide them), then what is
 * shown, the suggested albums (about the same spex) first, each once.
 */
export function mergeRows(chosen: MergeCandidate[], shown: MergeCandidate[], suggested: Set<string>): MergeCandidate[] {
  const rows = new Map<string, MergeCandidate>();

  for (const album of [
    ...chosen,
    ...shown.filter((album) => suggested.has(album.id)),
    ...shown.filter((album) => !suggested.has(album.id)),
  ]) {
    if (!rows.has(album.id)) {
      rows.set(album.id, album);
    }
  }
  return [...rows.values()];
}

/** What to ask before splitting: at least one track moves, and at least one stays. */
export function canSplit(selected: number, total: number): boolean {
  return selected >= 1 && selected < total;
}

/**
 * Splitting an album in two and merging others into it, for what an import got wrong: a recording and the wiki's entry
 * of the same record as two albums, or one folder of takes and masters that is really two albums.
 */
export function RestructureAlbum({
  albumId,
  albumTitle,
  kindId,
  kinds,
  tracks,
  candidates,
}: {
  albumId: string;
  albumTitle: string;
  kindId: string;
  kinds: KindOption[];
  tracks: RestructureTrack[];
  candidates: MergeCandidate[];
}) {
  const t = useTranslations("Manage.restructure");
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
          disabled={tracks.length < 2}
          onClick={() => setDialog("split")}
        >
          <Split aria-hidden />
          {t("split")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setDialog("merge")}
        >
          <Merge aria-hidden />
          {t("merge")}
        </Button>
      </div>
      {dialog === "split" && (
        <SplitDialog
          albumId={albumId}
          albumTitle={albumTitle}
          kindId={kindId}
          kinds={kinds}
          tracks={tracks}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "merge" && (
        <MergeDialog
          albumId={albumId}
          candidates={candidates}
          onClose={() => setDialog(null)}
        />
      )}
    </section>
  );
}

function SplitDialog({
  albumId,
  albumTitle,
  kindId,
  kinds,
  tracks,
  onClose,
}: {
  albumId: string;
  albumTitle: string;
  kindId: string;
  kinds: KindOption[];
  tracks: RestructureTrack[];
  onClose: () => void;
}) {
  const t = useTranslations("Manage.restructure");
  const tManage = useTranslations("Manage");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(t("splitTitleDefault", { title: albumTitle }));
  const [kind, setKind] = useState(kindId);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const valid = canSplit(selected.size, tracks.length) && title.trim().length > 0;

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

  const submit = () =>
    startTransition(async () => {
      // In the album's own order, which is the order of the new album
      const ids = tracks.filter((track) => selected.has(track.id)).map((track) => track.id);
      const result = await splitAlbumAction(albumId, ids, title.trim(), kind === kindId ? null : kind);

      if (!result.ok) {
        toast.error(result.message);
      } else if (result.data) {
        toast.success(t("splitDone", { count: ids.length }));
        onClose();
        router.push(`/manage/albums/${result.data}`);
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
        <div className="space-y-2">
          <Label htmlFor="split-kind">{t("splitKind")}</Label>
          <NativeSelect
            id="split-kind"
            value={kind}
            onChange={(event) => setKind(event.target.value)}
          >
            {kinds.map((option) => (
              <NativeSelectOption
                key={option.id}
                value={option.id}
              >
                {kindName(option, locale)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <fieldset className="space-y-1">
          <legend className="text-sm font-medium">{t("splitTracks", { selected: selected.size, total: tracks.length })}</legend>
          <ul className="max-h-72 space-y-1 overflow-y-auto rounded border p-2">
            {tracks.map((track) => (
              <li
                key={track.id}
                className="flex items-center gap-2 text-sm"
              >
                <Checkbox
                  id={`split-${track.id}`}
                  checked={selected.has(track.id)}
                  onCheckedChange={(checked) => toggle(track.id, checked === true)}
                />
                <Label
                  htmlFor={`split-${track.id}`}
                  className="flex-1 font-normal"
                >
                  <span className="text-muted-foreground tabular-nums">{track.trackNumber}.</span> {track.title}
                </Label>
                {!track.hasAudio && <Badge variant="secondary">{tManage("noAudio")}</Badge>}
              </li>
            ))}
          </ul>
          {selected.size === tracks.length && <p className="text-destructive text-sm">{t("splitAll")}</p>}
        </fieldset>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            {tManage("cancel")}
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
  albumId,
  candidates,
  onClose,
}: {
  albumId: string;
  candidates: MergeCandidate[];
  onClose: () => void;
}) {
  const t = useTranslations("Manage.restructure");
  const tManage = useTranslations("Manage");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [searching, startSearch] = useTransition();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MergeCandidate[] | null>(null);
  const [chosen, setChosen] = useState<MergeCandidate[]>([]);
  const latest = useRef("");
  const searched = query.trim().length >= 2;
  const suggested = new Set(candidates.map((candidate) => candidate.id));
  const rows = mergeRows(chosen, searched ? (results ?? []) : candidates, suggested);
  const selected = new Set(chosen.map((album) => album.id));

  useEffect(() => {
    const q = query.trim();

    latest.current = q;
    if (q.length < 2) {
      return;
    }

    const timer = setTimeout(
      () =>
        startSearch(async () => {
          const result = await searchMergeCandidatesAction(albumId, q);

          if (latest.current !== q) {
            return;
          }
          if (result.ok) {
            setResults(result.data);
          } else {
            toast.error(result.message);
          }
        }),
      300
    );

    return () => clearTimeout(timer);
  }, [albumId, query]);

  const toggle = (album: MergeCandidate, on: boolean) =>
    setChosen((current) => {
      const others = current.filter((other) => other.id !== album.id);

      return on ? [...others, album] : others;
    });

  const submit = () =>
    startTransition(async () => {
      const result = await mergeAlbumsAction(albumId, [...selected]);

      if (!result.ok) {
        toast.error(result.message);
      } else if (result.data) {
        toast.success(t("mergeDone", { moved: result.data.moved, folded: result.data.folded, trashed: result.data.trashed }));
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
        <div className="space-y-2">
          <Label htmlFor="merge-search">{t("searchLabel")}</Label>
          <Input
            id="merge-search"
            type="search"
            value={query}
            placeholder={t("searchPlaceholder")}
            maxLength={100}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <p
          className="text-muted-foreground text-sm"
          aria-live="polite"
        >
          {searched
            ? searching
              ? t("searching")
              : results && results.length === 0
                ? t("noResults")
                : t("results")
            : candidates.length > 0
              ? t("suggested")
              : t("noSuggestions")}
        </p>
        {rows.length > 0 && (
          <ul className="max-h-80 space-y-1 overflow-y-auto rounded border p-2">
            {rows.map((candidate) => {
              const audio = audioOf(candidate);

              return (
                <li
                  key={candidate.id}
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    id={`merge-${candidate.id}`}
                    checked={selected.has(candidate.id)}
                    onCheckedChange={(checked) => toggle(candidate, checked === true)}
                  />
                  <Label
                    htmlFor={`merge-${candidate.id}`}
                    className="block flex-1 font-normal"
                  >
                    {candidate.title}
                    <span className="text-muted-foreground">
                      {[
                        candidate.year,
                        candidate.catalogueNumber,
                        kindName(candidate.kind, locale),
                        t("trackCount", { count: candidate.trackCount }),
                        audio === "some" ? t("someAudio", { audio: candidate.audioTrackCount, count: candidate.trackCount }) : null,
                      ]
                        .filter((part) => part !== null && part !== undefined && part !== "")
                        .map((part) => ` · ${part}`)
                        .join("")}
                    </span>
                  </Label>
                  {audio === "none" && <Badge variant="outline">{t("noAudio")}</Badge>}
                  {!candidate.published && <Badge variant="secondary">{t("unpublished")}</Badge>}
                </li>
              );
            })}
          </ul>
        )}
        {selected.size > 0 && <p className="text-sm">{t("mergeSummary", { count: selected.size })}</p>}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            {tManage("cancel")}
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

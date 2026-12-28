"use client";

import * as React from "react";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImageUp,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  TextQuote,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Badge } from "@bloomper/fgv-web-ui/ui/badge";
import { Switch } from "@bloomper/fgv-web-ui/ui/switch";
import { Input } from "@bloomper/fgv-web-ui/ui/input";
import { Label } from "@bloomper/fgv-web-ui/ui/label";
import { Textarea } from "@bloomper/fgv-web-ui/ui/textarea";
import { Checkbox } from "@bloomper/fgv-web-ui/ui/checkbox";
import { NativeSelect, NativeSelectOption } from "@bloomper/fgv-web-ui/ui/native-select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@bloomper/fgv-web-ui/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@bloomper/fgv-web-ui/ui/dropdown-menu";
import { CoverImage } from "@/components/album/cover-image.client";
import { CreditName } from "@/components/credit-name";
import { PeoplePicker, type PersonValue, toPersonInput, toPersonValue } from "@/components/album/people-picker.client";
import type { CreditPerson } from "@/lib/credits";
import type { PickedSpex } from "@/components/spex/spex-picker.client";
import { AlbumForm, type KindOption } from "@/components/album/album-form.client";
import { formatDuration } from "@/components/player/lyrics";
import { uploadFile } from "@/components/upload/tus.client";
import type { CreditKind, TrackInput } from "@/gql/graphql";
import {
  addTrackAction,
  createTrackAction,
  removeBackCoverAction,
  publishAlbumAction,
  publishTrackAction,
  removeCoverAction,
  setTrackNumberAction,
  reorderAction,
  replaceAudioAction,
  trashAlbumAction,
  trashTrackAction,
  updateAlbumAction,
  updateTrackAction,
} from "@/app/(app)/manage/actions.server";
import { track as trackEvent } from "@bloomper/fgv-web-ui/shell/track";
import { useDialogs } from "@bloomper/fgv-web-ui/shell/dialogs";
import { DataEmpty } from "@bloomper/fgv-web-ui/shell/data-empty";

/**
 * The cover types the server takes; it stores TIFF, HEIC/HEIF and SVG converted. The extensions are for browsers that
 * know no HEIC type.
 */
const COVER_ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,image/tiff,image/heic,image/heif,image/svg+xml,.tif,.tiff,.heic,.heif,.svg";

export type EditorTrack = {
  id: string;
  discNumber: number;
  trackNumber: number;
  title: string;
  performers?: string | null;
  melody?: string | null;
  lyricsAuthor?: string | null;
  arranger?: string | null;
  /** Who the track credits; for a recording of a number, the lyrics authors and arrangers are the number's. */
  people?: CreditPerson[];
  lyrics?: string | null;
  lyricsSynced: boolean;
  side?: string | null;
  /** Null for a track without audio, an entry of the discography only. */
  format?: string | null;
  hasAudio: boolean;
  /** Whether the melody and credits are the number's in Spexipedia, and edited there. */
  creditsFromNumber: boolean;
  credits: { kindId: string; kindNameSv: string; kindNameEn: string; name: string }[];
  spexipediaUrl?: string | null;
  fileSize: number;
  durationMs: number;
  published: boolean;
  listed: boolean;
  fileMissing: boolean;
  numberId?: string | null;
};

/** A number of the album's spex in Spexipedia, which a track may be a recording of. */
export type SpexNumber = { id: string; act: number; position: number; title: string };

export type EditorAlbum = {
  id: string;
  title: string;
  year?: number | null;
  kind: { id: string };
  description?: string | null;
  hasCover: boolean;
  hasBackCover: boolean;
  catalogueNumber?: string | null;
  medium?: { id: string } | null;
  released?: string | null;
  recorded?: string | null;
  conductor?: string | null;
  published: boolean;
  spex: PickedSpex[];
  tracks: EditorTrack[];
};

const ACCEPT = ".flac,.mp3,.m4a,.aac,.ogg,.oga,.opus,.wav,audio/*";

type UploadState = {
  name: string;
  progress: number;
  state: "uploading" | "processing" | "done" | "failed";
  message?: string;
};

function useAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const run = (
    work: () => Promise<{
      ok: boolean;
      message?: string;
    }>,
    success?: string
  ) =>
    startTransition(async () => {
      const result = await work();

      if (result.ok) {
        if (success) {
          toast.success(success);
        }
        router.refresh();
      } else {
        toast.error(result.message ?? "Error");
      }
    });

  return { pending, run };
}

function TrackDialog({
  albumId,
  track,
  numbers,
  onClose,
  adding = false,
}: {
  albumId: string;
  track: EditorTrack;
  numbers: SpexNumber[];
  onClose: () => void;
  /** A new track without audio, for the discography. */
  adding?: boolean;
}) {
  const t = useTranslations("Manage");
  const locale = useLocale();
  const fromNumber = !adding && track.creditsFromNumber;
  const { pending, run } = useAction();
  const [numberId, setNumberId] = useState(track.numberId ?? "");
  const [input, setInput] = useState<Omit<TrackInput, "performers" | "lyricsAuthors" | "arrangers">>({
    discNumber: track.discNumber,
    trackNumber: track.trackNumber,
    title: track.title,
    melody: track.melody ?? "",
    lyrics: track.lyrics ?? "",
    lyricsSynced: track.lyricsSynced,
    side: track.side ?? "",
  });
  // Spexare as Spexregister names them; for a recording of a number the lyrics authors and arrangers are Spexipedia's
  const peopleOfKind = (kind: CreditKind) =>
    (track.people ?? []).filter((person) => person.kind === kind).map(toPersonValue);
  const [performers, setPerformers] = useState<PersonValue[]>(() => peopleOfKind("PERFORMER"));
  const [lyricsAuthors, setLyricsAuthors] = useState<PersonValue[]>(() =>
    fromNumber ? [] : peopleOfKind("LYRICS_AUTHOR")
  );
  const [arrangers, setArrangers] = useState<PersonValue[]>(() => (fromNumber ? [] : peopleOfKind("ARRANGER")));
  const field = (key: keyof typeof input) => ({
    value: String(input[key] ?? ""),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setInput({
        ...input,
        [key]: event.target.value,
      }),
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{adding ? t("addTrack") : t("editTrack")}</DialogTitle>
        </DialogHeader>
        <form
          id="track-form"
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            run(async () => {
              const values: TrackInput = {
                ...input,
                discNumber: Number(input.discNumber),
                trackNumber: Number(input.trackNumber),
                performers: performers.map(toPersonInput),
                ...(fromNumber
                  ? {}
                  : { lyricsAuthors: lyricsAuthors.map(toPersonInput), arrangers: arrangers.map(toPersonInput) }),
              };

              if (adding) {
                const added = await addTrackAction(albumId, values);

                if (added.ok) {
                  onClose();
                }
                return added;
              }

              const result = await updateTrackAction(albumId, track.id, values);

              if (!result.ok) {
                return result;
              }
              if (numberId !== (track.numberId ?? "")) {
                const linked = await setTrackNumberAction(albumId, track.id, numberId || null);

                if (!linked.ok) {
                  return linked;
                }
              }
              onClose();
              return result;
            }, t("saved"));
          }}
        >
          <div className="grid grid-cols-[4rem_5rem_5rem_1fr] gap-3">
            <div className="space-y-1">
              <Label htmlFor="side">{t("side")}</Label>
              <Input
                id="side"
                maxLength={10}
                placeholder="A"
                {...field("side")}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="disc">{t("disc")}</Label>
              <Input
                id="disc"
                type="number"
                min={1}
                {...field("discNumber")}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="number">{t("number")}</Label>
              <Input
                id="number"
                type="number"
                min={1}
                {...field("trackNumber")}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="track-title">{t("title")}</Label>
              <Input
                id="track-title"
                required
                maxLength={255}
                {...field("title")}
              />
            </div>
          </div>
          {!adding && (numbers.length > 0 || track.numberId) && (
            <div className="space-y-1">
              <Label htmlFor="spexipedia-number">{t("spexipediaNumber")}</Label>
              <NativeSelect
                id="spexipedia-number"
                className="w-full"
                value={numberId}
                onChange={(event) => setNumberId(event.target.value)}
              >
                <NativeSelectOption value="">{t("noSpexipediaNumber")}</NativeSelectOption>
                {track.numberId && !numbers.some((number) => number.id === track.numberId) && (
                  <NativeSelectOption value={track.numberId}>{t("otherSpexipediaNumber")}</NativeSelectOption>
                )}
                {numbers.map((number) => (
                  <NativeSelectOption
                    key={number.id}
                    value={number.id}
                  >
                    {t("numberOption", { act: number.act, position: number.position, title: number.title })}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <p className="text-muted-foreground text-xs">{t("spexipediaNumberHelp")}</p>
            </div>
          )}
          <PeoplePicker
            label={t("performers")}
            value={performers}
            onChange={setPerformers}
          />
          {fromNumber ? (
            // The number's melody and credits are Spexipedia's (fgv-infra-deploy docs/data-ownership.md)
            <div className="bg-muted/40 space-y-1 rounded-md border p-3 text-sm">
              <p className="font-medium">{t("creditsFromNumber")}</p>
              {track.melody && (
                <p>
                  <span className="text-muted-foreground">{t("melody")}:</span> {track.melody}
                </p>
              )}
              {track.credits.map((credit, i) => (
                <p key={`${credit.kindId}-${i}`}>
                  <span className="text-muted-foreground">
                    {locale === "en" ? credit.kindNameEn : credit.kindNameSv}:
                  </span>{" "}
                  <CreditName name={credit.name} />
                </p>
              ))}
              {!track.melody && track.credits.length === 0 && (
                <p className="text-muted-foreground">{t("noCreditsFromNumber")}</p>
              )}
              {track.spexipediaUrl && (
                <a
                  href={track.spexipediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link hover:text-link/80 inline-flex items-center gap-1"
                >
                  {t("editInSpexipedia")}
                  <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <Label htmlFor="melody">{t("melody")}</Label>
                <Input
                  id="melody"
                  maxLength={500}
                  placeholder={t("melodyPlaceholder")}
                  {...field("melody")}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <PeoplePicker
                  label={t("lyricsAuthor")}
                  value={lyricsAuthors}
                  onChange={setLyricsAuthors}
                />
                <PeoplePicker
                  label={t("arranger")}
                  value={arrangers}
                  onChange={setArrangers}
                />
              </div>
            </>
          )}
          <div className="space-y-1">
            <Label htmlFor="lyrics">{t("lyrics")}</Label>
            <Textarea
              id="lyrics"
              rows={8}
              className="font-mono text-sm"
              {...field("lyrics")}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={input.lyricsSynced}
              onCheckedChange={(checked) => setInput({ ...input, lyricsSynced: checked === true })}
            />
            {t("lyricsSynced")}
          </label>
        </form>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
          >
            {t("cancel")}
          </Button>
          <Button
            type="submit"
            form="track-form"
            disabled={pending}
          >
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Editing an album: its fields, cover, publishing, and its tracks, which are uploaded here, edited, reordered,
 * published one by one and moved to the trash.
 */
export function AlbumEditor({
  album,
  kinds,
  media = [],
  numbers = [],
  spexipediaUrl,
}: {
  album: EditorAlbum;
  spexipediaUrl?: string | null;
  kinds: KindOption[];
  media?: KindOption[];
  numbers?: SpexNumber[];
}) {
  const t = useTranslations("Manage");
  const { confirm } = useDialogs();
  const router = useRouter();
  const { pending, run } = useAction();
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const [editing, setEditing] = useState<EditorTrack | null>(null);
  const [adding, setAdding] = useState<EditorTrack | null>(null);
  const backCoverInput = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const replaceFor = useRef<string | null>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const update = (index: number, change: Partial<UploadState>) =>
    setUploads((current) => current.map((item, i) => (i === index ? { ...item, ...change } : item)));

  const uploadAll = async (files: File[]) => {
    const start = uploads.length;

    setUploads((current) => [
      ...current,
      ...files.map((file) => ({
        name: file.name,
        progress: 0,
        state: "uploading" as const,
      })),
    ]);
    for (const [offset, file] of files.entries()) {
      const index = start + offset;

      try {
        const uploadId = await uploadFile(file, (progress) => update(index, { progress }));

        update(index, { state: "processing", progress: 1 });

        const result = await createTrackAction(album.id, uploadId);

        update(index, result.ok ? { state: "done" } : { state: "failed", message: result.message });
        if (result.ok) {
          trackEvent("track-upload");
        }
      } catch (error) {
        update(index, { state: "failed", message: error instanceof Error ? error.message : String(error) });
      }
    }
    router.refresh();
  };

  const replaceAudio = async (file: File) => {
    const trackId = replaceFor.current;

    if (!trackId) {
      return;
    }

    const index = uploads.length;

    setUploads((current) => [...current, { name: file.name, progress: 0, state: "uploading" }]);
    try {
      const uploadId = await uploadFile(file, (progress) => update(index, { progress }));

      update(index, { state: "processing", progress: 1 });

      const result = await replaceAudioAction(album.id, trackId, uploadId);

      update(index, result.ok ? { state: "done" } : { state: "failed", message: result.message });
      router.refresh();
    } catch (error) {
      update(index, { state: "failed", message: error instanceof Error ? error.message : String(error) });
    }
  };

  const move = (index: number, delta: number) => {
    const ids = album.tracks.map((track) => track.id);
    const target = index + delta;

    if (target < 0 || target >= ids.length) {
      return;
    }
    [ids[index], ids[target]] = [ids[target], ids[index]];
    run(() => reorderAction(album.id, ids));
  };

  const uploadCover = (file: File, back = false) =>
    run(async () => {
      const form = new FormData();

      form.append("file", file);

      const response = await fetch(`/api/cover-upload/${album.id}${back ? "?side=back" : ""}`, {
        method: "POST",
        body: form,
      });
      const body = (await response.json().catch(() => ({}))) as { message?: string };

      return response.ok ? { ok: true } : { ok: false, message: body.message ?? t("failed") };
    }, t("saved"));

  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-6 lg:flex-row">
        <div className="w-48 shrink-0 space-y-2">
          <CoverImage
            key={String(album.hasCover)}
            albumId={album.id}
            title={album.title}
            className="w-48 rounded-lg shadow"
          />
          <input
            ref={coverInput}
            type="file"
            accept={COVER_ACCEPT}
            className="hidden"
            name="cover"
            aria-label={t("uploadCover")}
            onChange={(event) => event.target.files?.[0] && uploadCover(event.target.files[0])}
          />
          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => coverInput.current?.click()}
            >
              <ImageUp />
              {album.hasCover ? t("replaceCover") : t("uploadCover")}
            </Button>
            {album.hasCover && (
              <Button
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => run(() => removeCoverAction(album.id))}
              >
                {t("removeCover")}
              </Button>
            )}
            {!album.hasCover && <p className="text-muted-foreground text-xs">{t("posterFallback")}</p>}
            <input
              ref={backCoverInput}
              type="file"
              accept={COVER_ACCEPT}
              className="hidden"
              name="back-cover"
              aria-label={t("uploadBackCover")}
              onChange={(event) => event.target.files?.[0] && uploadCover(event.target.files[0], true)}
            />
            <Button
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => backCoverInput.current?.click()}
            >
              <ImageUp />
              {album.hasBackCover ? t("replaceBackCover") : t("uploadBackCover")}
            </Button>
            {album.hasBackCover && (
              <Button
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => run(() => removeBackCoverAction(album.id))}
              >
                {t("removeBackCover")}
              </Button>
            )}
          </div>
        </div>
        <div className="flex-1 space-y-6">
          <label className="flex items-center gap-3 rounded-lg border p-3">
            <Switch
              checked={album.published}
              disabled={pending}
              onCheckedChange={(checked) => {
                trackEvent("album-publish", { published: checked });
                run(() => publishAlbumAction(album.id, checked));
              }}
            />
            <span>
              <span className="block font-medium">{album.published ? t("published") : t("unpublished")}</span>
              <span className="text-muted-foreground block text-xs">{t("publishText")}</span>
            </span>
          </label>
          <AlbumForm
            kinds={kinds}
            media={media}
            spexipediaUrl={spexipediaUrl}
            submitLabel={t("save")}
            initial={{
              spex: album.spex,
              title: album.title,
              year: album.year,
              kindId: album.kind.id,
              description: album.description,
              catalogueNumber: album.catalogueNumber,
              mediumId: album.medium?.id ?? null,
              released: album.released,
              recorded: album.recorded,
              conductor: album.conductor,
            }}
            onSubmit={async (input) => {
              const result = await updateAlbumAction(album.id, input);

              if (result.ok) {
                toast.success(t("saved"));
                router.refresh();
              } else {
                toast.error(result.message);
              }
              return result.ok;
            }}
          />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{t("tracks")}</h2>
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() =>
              setAdding({
                id: "",
                discNumber: 1,
                trackNumber: album.tracks.length + 1,
                title: "",
                lyricsSynced: false,
                fileSize: 0,
                durationMs: 0,
                published: true,
                listed: false,
                fileMissing: false,
                hasAudio: false,
                creditsFromNumber: false,
                credits: [],
              })
            }
          >
            <Plus />
            {t("addTrackWithoutAudio")}
          </Button>
        </div>
        <div
          className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-accent" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void uploadAll(Array.from(event.dataTransfer.files));
          }}
        >
          <Upload className="text-muted-foreground size-6" />
          <p className="text-sm">{t("dropFiles")}</p>
          <p className="text-muted-foreground text-xs">{t("formats")}</p>
          <label className="text-link hover:text-link/80 cursor-pointer text-sm">
            {t("chooseFiles")}
            <input
              type="file"
              multiple
              accept={ACCEPT}
              className="sr-only"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);

                event.target.value = "";
                void uploadAll(files);
              }}
            />
          </label>
        </div>
        <input
          ref={replaceInput}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];

            event.target.value = "";
            if (file) {
              void replaceAudio(file);
            }
          }}
        />
        {uploads.length > 0 && (
          <ul
            className="space-y-1"
            aria-live="polite"
          >
            {uploads.map((item, i) => (
              <li
                key={`${item.name}-${i}`}
                className="flex items-center gap-3 text-sm"
              >
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                {item.state === "uploading" && (
                  <progress
                    max={1}
                    value={item.progress}
                    className="w-32"
                    aria-label={item.name}
                  />
                )}
                <span className={item.state === "failed" ? "text-destructive" : "text-muted-foreground"}>
                  {item.state === "failed" ? item.message : t(`upload.${item.state}`)}
                </span>
              </li>
            ))}
          </ul>
        )}
        {album.tracks.length === 0 ? (
          <DataEmpty
            title={t("noTracks")}
            description={null}
          />
        ) : (
          <ol className="divide-y rounded-lg border">
            {album.tracks.map((track, index) => (
              <li
                key={track.id}
                className="flex flex-wrap items-center gap-2 px-3 py-2"
              >
                <span className="text-muted-foreground w-10 text-sm tabular-nums">
                  {album.tracks.some((other) => other.discNumber > 1) ? `${track.discNumber}.` : ""}
                  {track.trackNumber}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{track.title}</span>
                    {track.fileMissing && <Badge variant="destructive">{t("fileMissing")}</Badge>}
                    {!track.hasAudio && <Badge variant="secondary">{t("noAudio")}</Badge>}
                    {!track.published && <Badge variant="outline">{t("unpublished")}</Badge>}
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {[
                      track.side && t("sideLabel", { side: track.side }),
                      track.performers,
                      ...(track.hasAudio
                        ? [
                            track.format,
                            formatDuration(track.durationMs / 1000),
                            `${(track.fileSize / 1024 / 1024).toFixed(1)} MB`,
                          ]
                        : []),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>
                <Switch
                  checked={track.published}
                  disabled={pending}
                  aria-label={t("publishTrack", { title: track.title })}
                  onCheckedChange={(checked) => run(() => publishTrackAction(album.id, track.id, checked))}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={pending || index === 0}
                  aria-label={t("moveUp", { title: track.title })}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={pending || index === album.tracks.length - 1}
                  aria-label={t("moveDown", { title: track.title })}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t("more", { title: track.title })}
                      />
                    }
                  >
                    <MoreHorizontal />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditing(track)}>
                      <Pencil />
                      {t("edit")}
                    </DropdownMenuItem>
                    {track.hasAudio && (
                      <DropdownMenuItem render={<Link href={`/manage/tracks/${track.id}/lyrics`} />}>
                        <TextQuote />
                        {t("editLyrics")}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => {
                        replaceFor.current = track.id;
                        replaceInput.current?.click();
                      }}
                    >
                      <RefreshCw />
                      {track.hasAudio ? t("replaceAudio") : t("uploadAudio")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => run(() => trashTrackAction(album.id, track.id, true), t("trashed"))}
                    >
                      <Trash2 />
                      {t("toTrash")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="border-destructive/40 space-y-2 rounded-lg border p-4">
        <h2 className="font-semibold">{t("trashAlbum")}</h2>
        <p className="text-muted-foreground text-sm">{t("trashAlbumText")}</p>
        <Button
          variant="destructive"
          disabled={pending}
          onClick={async () => {
            if (
              await confirm({
                title: t("confirmTrashAlbum", { title: album.title }),
                confirmLabel: t("toTrash"),
                destructive: true,
              })
            ) {
              run(async () => {
                const result = await trashAlbumAction(album.id, true);

                if (result.ok) {
                  router.push("/manage/albums");
                }
                return result;
              }, t("trashed"));
            }
          }}
        >
          <Trash2 />
          {t("toTrash")}
        </Button>
      </section>

      {editing && (
        <TrackDialog
          albumId={album.id}
          track={editing}
          numbers={numbers}
          onClose={() => setEditing(null)}
        />
      )}
      {adding && (
        <TrackDialog
          albumId={album.id}
          track={adding}
          numbers={numbers}
          adding
          onClose={() => setAdding(null)}
        />
      )}
    </div>
  );
}

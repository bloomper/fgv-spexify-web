"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  BookOpenText,
  Download,
  FileMusic,
  Film,
  Heart,
  ListEnd,
  ListPlus,
  ListStart,
  MicVocal,
  MoreHorizontal,
  Music,
  Pause,
  Play,
  Radio,
  Shuffle,
  X,
} from "lucide-react";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Badge } from "@bloomper/fgv-web-ui/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@bloomper/fgv-web-ui/ui/dropdown-menu";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/context-menu.client";
import { CoverImage } from "@/components/album/cover-image.client";
import {
  endTrackDrag,
  startTrackDrag,
  useCanDrag,
  useDragReorder,
  useTrackDrop,
} from "@/components/player/drag.client";
import { playedSince, type PlayerTrack, usePlayer } from "@/components/player/player-provider.client";
import { formatDuration } from "@/components/player/lyrics";
import {
  addToPlaylistAction,
  rateAction,
  removeFromPlaylistAction,
  reorderPlaylistAction,
  starAction,
} from "@/app/(app)/actions.server";
import { useRadio } from "@/components/player/radio.client";
import { creditHref, peopleOf, personHref, splitCredits } from "@/lib/credits";
import { CreditName } from "@/components/credit-name";
import { AverageRating, RatingInput, RatingStars } from "@/components/rating.client";
import { cn } from "@bloomper/fgv-web-ui/utils";
import { formatDate } from "@/utils/format";
import { useDialogs } from "@bloomper/fgv-web-ui/shell/dialogs";
import { track as trackEvent } from "@bloomper/fgv-web-ui/shell/track";
import { useServerState } from "@bloomper/fgv-web-ui/hooks/use-server-state";
import { NumberKindIcon } from "@/components/album/number-kind-icon";

export type TrackRow = PlayerTrack & {
  discNumber: number;
  trackNumber: number;
  melody?: string | null;
  lyricsAuthor?: string | null;
  arranger?: string | null;
  /** Playable by listeners: with audio, in a published album and published itself. */
  listed: boolean;
  /** Whether the track has its audio; one without is only an entry of the discography, which cannot be played. */
  hasAudio: boolean;
  /** Whether the track itself is published; without audio it is shown as published or not by this alone. */
  published?: boolean;
  fileMissing: boolean;
  videoLinks?: { videoId: string; videoTitle: string; chapterTitle: string; startSeconds: number }[];
  /** The number the track records, on its spex's page in Spexipedia, which is public. */
  spexipediaUrl?: string | null;
  /** The arrangement of the number in Spexarkivet, for users with access to it. */
  sheetMusicUrl?: string | null;
  /** How often the user played it, from Navidrome; undefined when not known. */
  playCount?: number;
  /** When the user last played it. */
  played?: string | null;
  /** The user's rating, 1 to 5, or 0 when not rated; undefined when not known. */
  rating?: number;
  /** Everyone's average rating, or null when nobody rated it. */
  averageRating?: number | null;
  ratingCount?: number;
};

/** Whether the track can be played: it has audio, and its file is there. */
const canPlay = (track: TrackRow) => track.hasAudio && !track.fileMissing;

/**
 * Whether to mark the track unpublished: with audio, when listeners cannot play it; without, when it is not published
 * itself (it is still in the discography of a published album).
 */
const unpublished = (track: TrackRow) => (track.hasAudio ? !track.listed : track.published === false);

type Props = {
  tracks: TrackRow[];
  starred: string[];
  playlists: { id: string; name: string }[];
  spexflixUrl: string | null;
  /**
   * Songs from many albums, e.g. liked songs, a playlist or a top list: each row shows its album's cover and title
   * instead of the track number, which only means something on the album's own page.
   */
  showAlbum?: boolean;
  /** Numbers the rows 1, 2, 3… before the covers, for a top list. */
  ranked?: boolean;
  /** What a top list ranks by, by track id, shown beside each row, e.g. "12 gillar". */
  stats?: Record<string, React.ReactNode>;
  /** On a playlist's page: offers removing a track from it, by its position, and moving it. */
  playlistId?: string;
  /**
   * A track a link points to (`?track=` on an album's page, as Spexipedia links a number's recording): its row is
   * scrolled to, marked and given focus, so Enter plays it. It does not start by itself.
   */
  focusTrackId?: string | null;
};

/**
 * The track's performers as links to their pages, separated by commas: spexare by id, under the name Spexregister has
 * for them, others by name.
 */
function PerformerLinks({ track }: { track: TrackRow }) {
  return performersOf(track).map((person, i) => (
    <React.Fragment key={person.spexareId ?? `name:${person.name}`}>
      {i > 0 && ", "}
      <Link
        href={personHref("PERFORMER", person)}
        className="hover:text-foreground"
      >
        <CreditName name={person.name ?? ""} />
      </Link>
    </React.Fragment>
  ));
}

/** The performers that have a name to show; from the joined names when the track came without its people. */
function performersOf(track: TrackRow): { name?: string | null; spexareId?: string | null }[] {
  return track.people
    ? peopleOf(track.people, "PERFORMER")
    : splitCredits(track.performers).map((name) => ({ name, spexareId: null }));
}

/**
 * The row's subtitle: album, performers and melody, the latter two linking to everything else they are in.
 */
function TrackSubtitle({ track, showAlbum }: { track: TrackRow; showAlbum?: boolean }) {
  const t = useTranslations("Album");
  const parts: React.ReactNode[] = [];

  if (showAlbum) {
    parts.push(
      <Link
        key="album"
        href={`/albums/${track.albumId}`}
        className="hover:text-foreground"
      >
        {track.albumTitle}
      </Link>
    );
  }
  if (performersOf(track).length > 0) {
    parts.push(
      <PerformerLinks
        key="performers"
        track={track}
      />
    );
  }
  if (track.melody) {
    parts.push(
      <React.Fragment key="melody">
        {t("melodyLabel")}{" "}
        <Link
          href={creditHref("MELODY", track.melody.trim())}
          className="hover:text-foreground"
        >
          {track.melody.trim()}
        </Link>
      </React.Fragment>
    );
  }
  return parts.map((part, i) => (
    <React.Fragment key={i}>
      {i > 0 && " · "}
      {part}
    </React.Fragment>
  ));
}

/** One place in the {@link DropTray}. */
function DropTarget({
  icon,
  onDrop,
  children,
}: {
  icon: React.ReactNode;
  onDrop: (track: PlayerTrack) => void;
  children: React.ReactNode;
}) {
  const drop = useTrackDrop(onDrop);

  return (
    <li
      className={cn(
        "bg-secondary flex max-w-60 items-center gap-2 rounded-md border border-dashed px-4 py-3 text-sm font-medium [&_svg]:size-4 [&_svg]:shrink-0",
        drop.over && "border-primary bg-primary text-primary-foreground border-solid"
      )}
      {...drop.props}
    >
      {icon}
      <span className="truncate">{children}</span>
    </li>
  );
}

/**
 * Where a dragged track can be dropped, shown above the player while it is dragged: the queue and the user's own
 * playlists, or a new one. Only for the pointer; the track's menu does the same.
 */
function DropTray({
  track,
  playlists,
  onPlaylist,
}: {
  track: TrackRow;
  playlists: Props["playlists"];
  onPlaylist: (track: PlayerTrack, playlistId: string | null) => void;
}) {
  const t = useTranslations("Album");
  const player = usePlayer();

  return createPortal(
    <div
      aria-hidden
      data-testid="drop-tray"
      className="bg-background/95 fixed inset-x-0 bottom-[var(--player-height,0px)] z-40 border-t p-3 shadow-lg backdrop-blur"
    >
      <ul className="flex max-h-40 flex-wrap justify-center gap-2 overflow-y-auto">
        {canPlay(track) && (
          <DropTarget
            icon={<ListEnd />}
            onDrop={(dropped) => player.enqueue([dropped])}
          >
            {t("addToQueue")}
          </DropTarget>
        )}
        {track.navidromeId && (
          <>
            {playlists.map((playlist) => (
              <DropTarget
                key={playlist.id}
                icon={<ListPlus />}
                onDrop={(dropped) => onPlaylist(dropped, playlist.id)}
              >
                {playlist.name}
              </DropTarget>
            ))}
            <DropTarget
              icon={<ListPlus />}
              onDrop={(dropped) => onPlaylist(dropped, null)}
            >
              {t("newPlaylist")}
            </DropTarget>
          </>
        )}
      </ul>
    </div>,
    document.body
  );
}

/** How many playlists the track menu lists; the rest are chosen in a dialog that can be searched. */
const MENU_PLAYLISTS = 5;

/**
 * Tracks with play buttons, likes, ratings, downloads, playlists and links to Spexflix. Stars, playlists and play counts live in
 * Navidrome, so they work only for published tracks, which Navidrome knows. Hovering a row shows a play button in
 * place of its number. A row's "…" menu also opens on right click or a long press, and a row can be dragged to the
 * queue and to playlists ({@link DropTray}), and in the user's own playlist to another place in it.
 */
export function TrackList({
  tracks,
  starred: initialStarred,
  playlists,
  spexflixUrl,
  showAlbum,
  ranked,
  stats,
  playlistId,
  focusTrackId,
}: Props) {
  const t = useTranslations("Album");
  const locale = useLocale();
  const player = usePlayer();
  const radio = useRadio();
  const { prompt, choose } = useDialogs();
  const [starred, setStarred] = useServerState(new Set(initialStarred), (ids) => [...ids].sort().join());
  const [ratings, setRatings] = useServerState<Record<string, number>>(
    Object.fromEntries(tracks.map((track) => [track.id, track.rating ?? 0])),
    JSON.stringify
  );
  const ratingOf = (track: TrackRow) => ratings[track.id] ?? track.rating ?? 0;
  const [, startTransition] = useTransition();
  const playable = tracks.filter(canPlay);
  const focused = focusTrackId && tracks.some((track) => track.id === focusTrackId) ? focusTrackId : null;
  const focusedRow = React.useRef<HTMLLIElement>(null);

  // Once, when the page opens: the row is brought into view and its play button focused
  React.useEffect(() => {
    const element = focusedRow.current;

    if (!focused || !element) {
      return;
    }
    element.scrollIntoView?.({ block: "center" });
    element.querySelector<HTMLButtonElement>("button:not([disabled])")?.focus({ preventScroll: true });
  }, [focused]);
  const discs = new Set(tracks.map((track) => track.discNumber)).size > 1;

  // Plays this session reported count at once, until Navidrome's own numbers include them
  const playsOf = (track: TrackRow) => {
    const session = track.navidromeId ? player.plays[track.navidromeId] : undefined;

    if (!session || track.playCount === undefined || !playedSince(track.played, session.at)) {
      return { playCount: track.playCount, played: track.played };
    }
    return { playCount: track.playCount + session.count, played: session.at };
  };

  const moveInPlaylist = (from: number, to: number) => {
    if (!playlistId || to < 0 || to >= tracks.length) {
      return;
    }

    const ids = tracks.map((track) => track.navidromeId!);
    const [moved] = ids.splice(from, 1);

    ids.splice(to, 0, moved);
    startTransition(async () => {
      const result = await reorderPlaylistAction(playlistId, ids);

      if (!result.ok) {
        toast.error(result.message);
      }
    });
  };

  const toggleStar = (track: TrackRow) => {
    if (!track.navidromeId) {
      return;
    }

    const id = track.navidromeId;
    const next = !starred.has(id);

    setStarred((current) => {
      const copy = new Set(current);

      if (next) {
        copy.add(id);
      } else {
        copy.delete(id);
      }
      return copy;
    });
    startTransition(async () => {
      const result = await starAction(id, next);

      if (result.ok) {
        trackEvent("track-star", { starred: next });
      } else {
        setStarred((current) => {
          const copy = new Set(current);

          if (next) {
            copy.delete(id);
          } else {
            copy.add(id);
          }
          return copy;
        });
        toast.error(t("starFailed"));
      }
    });
  };

  const rate = (track: TrackRow, rating: number) => {
    if (!track.navidromeId) {
      return;
    }

    const previous = ratingOf(track);
    const id = track.navidromeId;

    setRatings((current) => ({ ...current, [track.id]: rating }));
    startTransition(async () => {
      const result = await rateAction(id, rating);

      if (result.ok) {
        trackEvent("track-rate", { rating });
      } else {
        setRatings((current) => ({ ...current, [track.id]: previous }));
        toast.error(t("rateFailed"));
      }
    });
  };

  const canDrag = useCanDrag();
  const [dragged, setDragged] = useState<TrackRow | null>(null);
  const reorder = useDragReorder(moveInPlaylist);

  const addTo = async (track: PlayerTrack, playlistId: string | null) => {
    if (!track.navidromeId) {
      return;
    }

    const name = playlistId
      ? null
      : await prompt({
          title: t("newPlaylistTitle"),
          label: t("playlistName"),
          confirmLabel: t("createPlaylist"),
          maxLength: 100,
        });

    if (!playlistId && !name) {
      return;
    }
    startTransition(async () => {
      const result = await addToPlaylistAction(playlistId, name, [track.navidromeId!]);

      if (result.ok) {
        trackEvent("playlist-add", { created: !playlistId });
        toast.success(t("addedToPlaylist"));
      } else {
        toast.error(result.message);
      }
    });
  };

  const chooseAndAdd = async (track: TrackRow) => {
    const playlistId = await choose({
      title: t("chooseTitle", { title: track.title }),
      items: playlists.map((playlist) => ({ id: playlist.id, label: playlist.name })),
      createLabel: t("newPlaylist"),
    });

    if (playlistId !== null) {
      await addTo(track, playlistId || null);
    }
  };

  return (
    <>
      <ol className="divide-y rounded-lg border">
        {tracks.map((track, i) => {
          const isCurrent = player.current?.id === track.id;
          const playIndex = playable.indexOf(track);
          const newDisc = discs && (i === 0 || tracks[i - 1].discNumber !== track.discNumber);
          const { playCount, played } = playsOf(track);
          const draggable = canDrag && (canPlay(track) || Boolean(track.navidromeId));
          // The same in the "…" menu and in the one that opens on right click or a long press
          const menu = (
            <>
              <DropdownMenuItem
                onClick={() => player.playNext([track])}
                disabled={!canPlay(track)}
              >
                <ListStart />
                {t("playNext")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => player.enqueue([track])}
                disabled={!canPlay(track)}
              >
                <ListEnd />
                {t("addToQueue")}
              </DropdownMenuItem>
              {track.listed && canPlay(track) && (
                <DropdownMenuItem
                  onClick={() => radio.start({ trackId: track.id })}
                  disabled={radio.pending}
                >
                  <Radio />
                  {t("startRadio")}
                </DropdownMenuItem>
              )}
              {track.navidromeId && (
                <>
                  <DropdownMenuSeparator className="sm:hidden" />
                  <div className="flex items-center justify-between gap-3 px-2 py-1 text-sm sm:hidden">
                    <span>{t("rateTrack")}</span>
                    <RatingInput
                      value={ratingOf(track)}
                      onChange={(rating) => rate(track, rating)}
                      label={t("rate", { title: track.title })}
                    />
                  </div>
                  <DropdownMenuSeparator />
                  {playlists.slice(0, MENU_PLAYLISTS).map((playlist) => (
                    <DropdownMenuItem
                      key={playlist.id}
                      onClick={() => void addTo(track, playlist.id)}
                    >
                      <ListPlus />
                      {t("addToPlaylist", { name: playlist.name })}
                    </DropdownMenuItem>
                  ))}
                  {playlists.length > MENU_PLAYLISTS && (
                    <DropdownMenuItem onClick={() => void chooseAndAdd(track)}>
                      <ListPlus />
                      {t("morePlaylists")}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => void addTo(track, null)}>
                    <ListPlus />
                    {t("newPlaylist")}
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                render={
                  <a
                    href={`/api/download/track/${track.id}`}
                    download
                    data-umami-event="track-download"
                  />
                }
                disabled={!canPlay(track)}
              >
                <Download />
                {t("download")}
              </DropdownMenuItem>
              {playlistId && (
                <DropdownMenuItem
                  onClick={() =>
                    startTransition(async () => {
                      const result = await removeFromPlaylistAction(playlistId, i);

                      if (!result.ok) {
                        toast.error(result.message);
                      }
                    })
                  }
                >
                  <X />
                  {t("removeFromPlaylist")}
                </DropdownMenuItem>
              )}
              {playlistId && i > 0 && (
                <DropdownMenuItem onClick={() => moveInPlaylist(i, i - 1)}>
                  <ArrowUp />
                  {t("moveUp")}
                </DropdownMenuItem>
              )}
              {playlistId && i < tracks.length - 1 && (
                <DropdownMenuItem onClick={() => moveInPlaylist(i, i + 1)}>
                  <ArrowDown />
                  {t("moveDown")}
                </DropdownMenuItem>
              )}
              {showAlbum && (
                <DropdownMenuItem render={<Link href={`/albums/${track.albumId}`} />}>
                  {t("goToAlbum")}
                </DropdownMenuItem>
              )}
              {(track.melody || performersOf(track).length > 0) && <DropdownMenuSeparator />}
              {track.melody && (
                <DropdownMenuItem render={<Link href={creditHref("MELODY", track.melody.trim())} />}>
                  <Music />
                  {t("goToMelody")}
                </DropdownMenuItem>
              )}
              {performersOf(track)
                .slice(0, 3)
                .map((person) => (
                  <DropdownMenuItem
                    key={person.spexareId ?? `name:${person.name}`}
                    render={<Link href={personHref("PERFORMER", person)} />}
                  >
                    <MicVocal />
                    {t("goToCredit", { name: person.name ?? "" })}
                  </DropdownMenuItem>
                ))}
              {track.spexipediaUrl && (
                <DropdownMenuItem
                  render={
                    <a
                      href={track.spexipediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <BookOpenText />
                  {t("inSpexipedia")}
                </DropdownMenuItem>
              )}
              {track.sheetMusicUrl && (
                <DropdownMenuItem
                  render={
                    <a
                      href={track.sheetMusicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <FileMusic />
                  {t("sheetMusicInArchive")}
                </DropdownMenuItem>
              )}
              {spexflixUrl &&
                track.videoLinks?.map((link) => (
                  <DropdownMenuItem
                    key={`${link.videoId}-${link.startSeconds}`}
                    render={
                      <a
                        href={`${spexflixUrl}/videos/${link.videoId}?t=${link.startSeconds}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <Film />
                    {t("watchInSpexflix", { video: link.videoTitle })}
                  </DropdownMenuItem>
                ))}
            </>
          );

          return (
            <React.Fragment key={track.id}>
              {newDisc && (
                <li className="bg-muted/50 text-muted-foreground px-3 py-1.5 text-xs font-medium">
                  {t("disc", { number: track.discNumber })}
                </li>
              )}
              <ContextMenu>
                <ContextMenuTrigger
                  render={<li ref={track.id === focused ? focusedRow : undefined} />}
                  data-focused={track.id === focused || undefined}
                  className={cn(
                    "group/track hover:bg-muted/50 flex scroll-mt-20 items-center gap-2 px-2 py-2 sm:gap-3 sm:px-3",
                    track.id === focused && "ring-primary bg-primary/5 ring-2 ring-inset",
                    isCurrent && "bg-accent hover:bg-accent",
                    reorder.line(i)
                  )}
                  draggable={draggable}
                  onDragStart={(event) => {
                    // A link in the row is dragged as a link
                    if ((event.target as Element).closest("a")) {
                      return;
                    }
                    startTrackDrag(event, track, canPlay(track));
                    // Not at once: Chrome ends a drag when the page changes under it as it starts
                    setTimeout(() => {
                      setDragged(track);
                      if (playlistId) {
                        reorder.start(i);
                      }
                    });
                  }}
                  onDragEnd={() => {
                    endTrackDrag();
                    // After the start's own, also when the drag ended at once
                    setTimeout(() => {
                      setDragged(null);
                      reorder.end();
                    });
                  }}
                  {...(playlistId ? reorder.props(i) : {})}
                >
                  {ranked && (
                    <span className="text-muted-foreground w-6 shrink-0 text-right text-sm font-semibold tabular-nums">
                      {i + 1}
                    </span>
                  )}
                  {showAlbum ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="relative size-10 shrink-0 overflow-hidden p-0"
                      disabled={!canPlay(track)}
                      aria-label={
                        isCurrent && player.playing
                          ? t("pause", { title: track.title })
                          : t("play", { title: track.title })
                      }
                      onClick={() => (isCurrent ? player.toggle() : player.playQueue(playable, playIndex))}
                    >
                      <CoverImage
                        albumId={track.albumId}
                        title=""
                        className="size-10 rounded"
                      />
                      <span
                        className={cn(
                          "absolute inset-0 flex items-center justify-center rounded bg-black/50 text-white",
                          isCurrent ? "flex" : "hidden group-focus-within/track:flex group-hover/track:flex"
                        )}
                        data-testid="hover-play"
                      >
                        {isCurrent && player.playing ? <Pause /> : <Play />}
                      </span>
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 shrink-0"
                      disabled={!canPlay(track)}
                      aria-label={
                        isCurrent && player.playing
                          ? t("pause", { title: track.title })
                          : t("play", { title: track.title })
                      }
                      onClick={() => (isCurrent ? player.toggle() : player.playQueue(playable, playIndex))}
                    >
                      {isCurrent && player.playing ? (
                        <Pause />
                      ) : isCurrent || !canPlay(track) ? (
                        isCurrent ? (
                          <Play />
                        ) : (
                          <span className="text-muted-foreground text-sm tabular-nums">{track.trackNumber}</span>
                        )
                      ) : (
                        <>
                          <span className="text-muted-foreground text-sm tabular-nums group-focus-within/track:hidden group-hover/track:hidden">
                            {track.trackNumber}
                          </span>
                          <Play
                            className="hidden group-focus-within/track:block group-hover/track:block"
                            data-testid="hover-play"
                          />
                        </>
                      )}
                    </Button>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {track.numberKind && (
                        <NumberKindIcon
                          kind={track.numberKind}
                          locale={locale}
                        />
                      )}
                      <span className="truncate text-sm font-medium">{track.title}</span>
                      {unpublished(track) && <Badge variant="outline">{t("unpublished")}</Badge>}
                      {!track.hasAudio && <Badge variant="secondary">{t("noAudio")}</Badge>}
                      {track.fileMissing && <Badge variant="destructive">{t("fileMissing")}</Badge>}
                    </div>
                    <div className="text-muted-foreground truncate text-xs">
                      <TrackSubtitle
                        track={track}
                        showAlbum={showAlbum}
                      />
                    </div>
                    {track.navidromeId && track.rating === undefined && (
                      <AverageRating
                        average={track.averageRating}
                        count={track.ratingCount}
                        className="hidden sm:inline-flex"
                      />
                    )}
                    {track.navidromeId && (
                      <div className="flex items-center gap-2 sm:hidden">
                        <RatingStars value={ratingOf(track)} />
                        <AverageRating
                          average={track.averageRating}
                          count={track.ratingCount}
                        />
                      </div>
                    )}
                    {track.spexipediaUrl && (
                      <div className="mt-1">
                        <a
                          href={track.spexipediaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link hover:text-link/80 inline-flex items-center gap-1 text-xs"
                        >
                          <BookOpenText className="size-3.5" />
                          {t("inSpexipedia")}
                        </a>
                      </div>
                    )}
                    {track.sheetMusicUrl && (
                      <div className="mt-1">
                        <a
                          href={track.sheetMusicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link hover:text-link/80 inline-flex items-center gap-1 text-xs"
                        >
                          <FileMusic className="size-3.5" />
                          {t("sheetMusicInArchive")}
                        </a>
                      </div>
                    )}
                    {spexflixUrl && track.videoLinks && track.videoLinks.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-2">
                        {track.videoLinks.map((link) => (
                          <a
                            key={`${link.videoId}-${link.startSeconds}`}
                            href={`${spexflixUrl}/videos/${link.videoId}?t=${link.startSeconds}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-link hover:text-link/80 inline-flex items-center gap-1 text-xs"
                          >
                            <Film className="size-3.5" />
                            {t("watchInSpexflix", { video: link.videoTitle })}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  {track.navidromeId && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0"
                      onClick={() => toggleStar(track)}
                      aria-pressed={starred.has(track.navidromeId)}
                      aria-label={
                        starred.has(track.navidromeId)
                          ? t("unstar", { title: track.title })
                          : t("star", { title: track.title })
                      }
                    >
                      <Heart className={cn(starred.has(track.navidromeId) && "fill-current text-rose-500")} />
                    </Button>
                  )}
                  {track.navidromeId && track.rating !== undefined && (
                    <span className="hidden shrink-0 flex-col items-end gap-0.5 sm:flex">
                      <RatingInput
                        value={ratingOf(track)}
                        onChange={(rating) => rate(track, rating)}
                        label={t("rate", { title: track.title })}
                      />
                      <AverageRating
                        average={track.averageRating}
                        count={track.ratingCount}
                      />
                    </span>
                  )}
                  {stats && (
                    <span className="text-muted-foreground w-24 shrink-0 text-right text-xs tabular-nums">
                      {stats[track.id]}
                    </span>
                  )}
                  {/* A top list says everyone's number; the user's own count beside it would read as a contradiction */}
                  {playCount !== undefined && !stats && (
                    <span
                      className="text-muted-foreground hidden w-28 shrink-0 text-right text-xs tabular-nums lg:block"
                      title={played ? t("lastPlayed", { date: formatDate(played) ?? "" }) : undefined}
                    >
                      {playCount > 0 ? (
                        <>
                          <span className="block">{t("plays", { count: playCount })}</span>
                          {played && <span className="block">{formatDate(played)}</span>}
                        </>
                      ) : (
                        <span className="block">{t("neverPlayed")}</span>
                      )}
                    </span>
                  )}
                  <span className="text-muted-foreground hidden w-12 shrink-0 text-right text-xs tabular-nums sm:block">
                    {formatDuration(track.durationMs / 1000)}
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0"
                          aria-label={t("more", { title: track.title })}
                        />
                      }
                    >
                      <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">{menu}</DropdownMenuContent>
                  </DropdownMenu>
                </ContextMenuTrigger>
                <ContextMenuContent>{menu}</ContextMenuContent>
              </ContextMenu>
            </React.Fragment>
          );
        })}
      </ol>
      {/* Not on one's own playlist: it would cover the rows the track is moved among, and the player takes it anyway */}
      {dragged && !playlistId && (
        <DropTray
          track={dragged}
          playlists={playlists}
          onPlaylist={(track, playlistId) => void addTo(track, playlistId)}
        />
      )}
    </>
  );
}

export function PlayAllButtons({ tracks, radioAlbumId }: { tracks: TrackRow[]; radioAlbumId?: string }) {
  const t = useTranslations("Album");
  const player = usePlayer();
  const radio = useRadio();
  const playable = tracks.filter(canPlay);

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="lg"
        className="rounded-full px-6"
        onClick={() => player.playQueue(playable, 0)}
        disabled={playable.length === 0}
      >
        <Play className="fill-current" />
        {t("playAll")}
      </Button>
      <Button
        size="lg"
        variant="outline"
        className="rounded-full"
        onClick={() => {
          player.setShuffle(true);
          player.playQueue(playable, Math.floor(Math.random() * playable.length));
        }}
        disabled={playable.length === 0}
      >
        <Shuffle />
        {t("shuffle")}
      </Button>
      {radioAlbumId && (
        <Button
          size="lg"
          variant="outline"
          className="rounded-full"
          onClick={() => radio.start({ albumId: radioAlbumId })}
          disabled={radio.pending}
          title={t("albumRadioHint")}
        >
          <Radio />
          {t("albumRadio")}
        </Button>
      )}
    </div>
  );
}

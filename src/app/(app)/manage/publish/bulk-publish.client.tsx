"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Button } from "@bloomper/fgv-web-ui/ui/button";
import { Badge } from "@bloomper/fgv-web-ui/ui/badge";
import { Checkbox } from "@bloomper/fgv-web-ui/ui/checkbox";
import { DataEmpty } from "@bloomper/fgv-web-ui/shell/data-empty";
import { useDialogs } from "@bloomper/fgv-web-ui/shell/dialogs";
import { publishAlbumsAction, publishTracksAction } from "@/app/(app)/manage/actions.server";
import type { ActionResult } from "@/lib/graphql.server";

export type PublishItem = {
  id: string;
  href: string;
  label: string;
  detail?: string | null;
  badge?: string | null;
  /** How many of its tracks (a track: itself) wait for their audio; null when none does. */
  missingAudio?: { missing: number; total: number } | null;
};

/**
 * How many are published per request. Publishing an album moves and tags every track of it, which takes a while with
 * hundreds of tracks, so a long list is sent in parts that each finish well within a request's time.
 */
export const BATCH_SIZE = { albums: 5, tracks: 50 };

/**
 * Unpublished albums and the tracks that wait in published albums, each list with checkboxes to publish the selected
 * ones, or all of them, after a confirmation. *All* means what the list shows, not what arrived since.
 */
export function BulkPublish({ albums, tracks }: { albums: PublishItem[]; tracks: PublishItem[] }) {
  const t = useTranslations("BulkPublish");

  if (albums.length === 0 && tracks.length === 0) {
    return (
      <DataEmpty
        title={t("none")}
        description={null}
      />
    );
  }
  return (
    <div className="space-y-8">
      {albums.length > 0 && (
        <PublishList
          title={t("albums")}
          items={albums}
          confirmSelected={(count) => t("confirmAlbums", { count })}
          confirmAll={(count) => t("confirmAllAlbums", { count })}
          batchSize={BATCH_SIZE.albums}
          publish={publishAlbumsAction}
        />
      )}
      {tracks.length > 0 && (
        <PublishList
          title={t("tracks")}
          hint={t("tracksHint")}
          items={tracks}
          confirmSelected={(count) => t("confirmTracks", { count })}
          confirmAll={(count) => t("confirmAllTracks", { count })}
          batchSize={BATCH_SIZE.tracks}
          publish={publishTracksAction}
        />
      )}
    </div>
  );
}

function PublishList({
  title,
  hint,
  items,
  confirmSelected,
  confirmAll,
  batchSize,
  publish,
}: {
  title: string;
  hint?: string;
  items: PublishItem[];
  confirmSelected: (count: number) => string;
  confirmAll: (count: number) => string;
  batchSize: number;
  publish: (ids: string[] | null) => Promise<ActionResult<number>>;
}) {
  const t = useTranslations("BulkPublish");
  const router = useRouter();
  const { confirm } = useDialogs();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // Only what is still listed counts: a refresh leaves out what was published
  const chosen = items.filter((item) => selected.has(item.id)).map((item) => item.id);
  const allSelected = chosen.length === items.length;
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const run = async (ids: string[], question: string) => {
    if (!(await confirm({ title: question, description: t("confirmText"), confirmLabel: t("publish") }))) {
      return;
    }
    startTransition(async () => {
      let published = 0;
      let failure: string | null = null;

      for (let start = 0; start < ids.length && failure === null; start += batchSize) {
        setProgress({ done: start, total: ids.length });

        const result = await publish(ids.slice(start, start + batchSize));

        if (result.ok) {
          published += result.data;
        } else {
          failure = result.message;
        }
      }
      setProgress(null);
      if (failure !== null) {
        toast.error(failure);
      }
      if (published > 0 || failure === null) {
        toast.success(t("published", { count: published }));
      }
      setSelected(new Set());
      router.refresh();
    });
  };

  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-lg font-semibold">
          {title} <span className="text-muted-foreground text-sm tabular-nums">{items.length}</span>
        </h2>
        <Button
          size="sm"
          variant="outline"
          disabled={pending || chosen.length === 0}
          onClick={() => run(chosen, confirmSelected(chosen.length))}
        >
          <Send aria-hidden /> {t("publishSelected", { count: chosen.length })}
        </Button>
        <Button
          size="sm"
          disabled={pending}
          onClick={() =>
            run(
              items.map((item) => item.id),
              confirmAll(items.length)
            )
          }
        >
          <Send aria-hidden /> {t("publishAll", { count: items.length })}
        </Button>
      </div>
      {progress && (
        <p
          role="status"
          className="text-muted-foreground text-sm tabular-nums"
        >
          {t("publishing", progress)}
        </p>
      )}
      {hint && <p className="text-muted-foreground text-sm text-pretty">{hint}</p>}
      <ul className="divide-border bg-card max-h-[36rem] divide-y overflow-y-auto rounded-lg border text-sm">
        <li className="flex items-center gap-3 px-3 py-2">
          <label className="text-muted-foreground flex items-center gap-2">
            <Checkbox
              checked={allSelected}
              indeterminate={!allSelected && chosen.length > 0}
              onCheckedChange={(checked) => setSelected(new Set(checked ? items.map((item) => item.id) : []))}
            />
            {t("selectAll")}
          </label>
        </li>
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2"
          >
            <Checkbox
              aria-label={t("select", { label: item.label })}
              checked={selected.has(item.id)}
              onCheckedChange={(checked) =>
                setSelected((current) => {
                  const next = new Set(current);

                  if (checked) {
                    next.add(item.id);
                  } else {
                    next.delete(item.id);
                  }
                  return next;
                })
              }
            />
            <Link
              href={item.href}
              className="hover:text-link min-w-0 font-medium break-words"
            >
              {item.label}
            </Link>
            {item.badge && <Badge variant="secondary">{item.badge}</Badge>}
            {item.missingAudio && (
              <Badge variant="outline">
                {item.missingAudio.missing === item.missingAudio.total
                  ? t("noAudio")
                  : t("someNoAudio", item.missingAudio)}
              </Badge>
            )}
            {item.detail && <span className="text-muted-foreground text-xs">{item.detail}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

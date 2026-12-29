"use client";

import { type DragEvent, useState, useSyncExternalStore } from "react";
import type { PlayerTrack } from "@/components/player/player-provider.client";

const COARSE = "(pointer: coarse)";

function onPointerChange(notify: () => void) {
  const query = window.matchMedia(COARSE);

  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/**
 * Whether to offer dragging: not on a touch screen, where a long press opens the context menu and the menus and
 * buttons do the same things.
 */
export function useCanDrag(): boolean {
  return useSyncExternalStore(
    onPointerChange,
    () => !window.matchMedia(COARSE).matches,
    () => false
  );
}

// The track being dragged from a track list. A drop target may not read what is dragged until it is dropped, so it is
// kept here; that also keeps anything dragged in from elsewhere out of the queue and the playlists
let dragged: PlayerTrack | null = null;
let playable = false;

/** Whether the track being dragged can be played, and so be put in the queue. */
export const draggedIsPlayable = () => playable;

/** Starts dragging a track, shown as its whole row whatever part of it was grabbed. */
export function startTrackDrag(event: DragEvent<HTMLElement>, track: PlayerTrack, canPlay: boolean) {
  dragged = track;
  playable = canPlay;
  event.dataTransfer.effectAllowed = "copyMove";
  event.dataTransfer.setData("text/plain", track.title);
  event.dataTransfer.setDragImage(event.currentTarget, 16, 16);
}

export function endTrackDrag() {
  dragged = null;
}

/**
 * Makes an element take tracks dragged from a track list. {@code over} says whether one it accepts is
 * held over it, for highlighting it.
 */
export function useTrackDrop(onDrop: (track: PlayerTrack) => void, accepts: () => boolean = () => true) {
  const [over, setOver] = useState(false);
  // A sheet or dialog opened from inside the element is not part of it, although React passes its events on
  const inside = (event: DragEvent<HTMLElement>) => event.currentTarget.contains(event.target as Node);

  return {
    over,
    props: {
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (dragged && accepts() && inside(event)) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
          setOver(true);
        }
      },
      onDragLeave: (event: DragEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOver(false);
        }
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        setOver(false);
        if (dragged && accepts() && inside(event)) {
          event.preventDefault();
          onDrop(dragged);
        }
      },
    },
  };
}

/**
 * Reorders a list by dragging its rows: {@code move} is told the row's place and the one it was dropped on, which it
 * takes, as with the buttons that move it a step.
 */
export function useDragReorder(move: (from: number, to: number) => void) {
  const [from, setFrom] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const end = () => {
    setFrom(null);
    setOver(null);
  };

  return {
    start: setFrom,
    end,
    /** For each row, beside its own {@code draggable} and {@code onDragStart}. */
    props: (index: number) => ({
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (from !== null) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          setOver(index);
        }
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        if (from !== null) {
          event.preventDefault();
          if (from !== index) {
            move(from, index);
          }
        }
        end();
      },
    }),
    /** A line on the side of the row where the dragged one will land. */
    line: (index: number) =>
      from === null || over !== index || from === index
        ? undefined
        : index < from
          ? "shadow-[inset_0_2px_0_var(--primary)]"
          : "shadow-[inset_0_-2px_0_var(--primary)]",
  };
}

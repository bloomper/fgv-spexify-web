"use server";

import { revalidatePath } from "next/cache";
import {
  albumCoverRemove,
  albumBackCoverRemove,
  trackAdd,
  albumCreate,
  albumDelete,
  albumPublish,
  albumsPublish,
  albumRestore,
  albumTrash,
  albumUpdate,
  collectionCreate,
  collectionDelete,
  collectionRestore,
  collectionsMerge,
  collectionSplit,
  collectionTrash,
  collectionUpdate,
  searchMergeCandidates,
  searchSpex,
  spexareSearch,
  trackCreate,
  trackDelete,
  trackPublish,
  tracksPublish,
  trackReplaceAudio,
  trackRestore,
  tracksReorder,
  albumsMerge,
  albumSplit,
  trackTrash,
  trackSetNumber,
  trackUpdate,
} from "@/lib/catalog/catalog.server";
import { trashEmpty } from "@/lib/admin/admin.server";
import { trackLyricsRestore, trackLyricsUpdate } from "@/lib/catalog/sheet-music.server";
import { type ActionResult, toActionResult } from "@/lib/graphql.server";
import type { AlbumInput, CollectionInput, TrackInput } from "@/gql/graphql";
import { withPolicyAction } from "@/utils/route.server";
import { Policies } from "@/utils/policy.server";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UPLOAD = /^[0-9a-f-]{36}$/;

function requireId(id: string) {
  if (!ID.test(id)) {
    throw new Error("Invalid id");
  }
}

function changed(albumId?: string) {
  revalidatePath("/manage/albums");
  revalidatePath("/manage/trash");
  revalidatePath("/albums");
  if (albumId) {
    revalidatePath(`/manage/albums/${albumId}`);
    revalidatePath(`/albums/${albumId}`);
  }
}

type LyricsState = Awaited<ReturnType<typeof trackLyricsUpdate>>;

const editor = <T>(work: () => Promise<T>) =>
  withPolicyAction(Policies.editor.requireEditor, () => toActionResult(work));
const admin = <T>(work: () => Promise<T>) => withPolicyAction(Policies.admin.requireAdmin, () => toActionResult(work));

export async function searchSpexAction(q: string) {
  return editor(async () => searchSpex(q.slice(0, 100)));
}

/** Published spexare in Spexregister matching what is typed, for crediting them on tracks. */
export async function searchSpexareAction(q: string) {
  return editor(async () => (q.trim().length < 2 ? [] : spexareSearch(q.trim().slice(0, 100))));
}

export async function createAlbumAction(input: AlbumInput): Promise<ActionResult<string | undefined>> {
  return editor(async () => {
    const created = await albumCreate(input);

    changed();
    return created?.id;
  });
}

export async function updateAlbumAction(id: string, input: AlbumInput): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await albumUpdate(id, input);
    changed(id);
    return null;
  });
}

export async function publishAlbumAction(id: string, published: boolean): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await albumPublish(id, published);
    changed(id);
    return null;
  });
}

/** Revalidates everything that bulk publishing may change: many albums at once. */
function changedMany() {
  revalidatePath("/manage/publish");
  revalidatePath("/manage/albums", "layout");
  revalidatePath("/albums", "layout");
  revalidatePath("/");
}

/** EDITOR. Publishes the albums given, or with null every unpublished one; how many were published. */
export async function publishAlbumsAction(ids: string[] | null): Promise<ActionResult<number>> {
  (ids ?? []).forEach(requireId);
  return editor(async () => {
    const count = await albumsPublish(ids);

    changedMany();
    return count;
  });
}

/** EDITOR. Publishes the tracks given, or with null every one that waits in a published album; how many were published. */
export async function publishTracksAction(ids: string[] | null): Promise<ActionResult<number>> {
  (ids ?? []).forEach(requireId);
  return editor(async () => {
    const count = await tracksPublish(ids);

    changedMany();
    return count;
  });
}

export async function trashAlbumAction(id: string, trashed: boolean): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await (trashed ? albumTrash(id) : albumRestore(id));
    changed(id);
    return null;
  });
}

export async function deleteAlbumAction(id: string): Promise<ActionResult<null>> {
  requireId(id);
  return admin(async () => {
    await albumDelete(id);
    changed();
    return null;
  });
}

export async function removeCoverAction(id: string): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await albumCoverRemove(id);
    changed(id);
    return null;
  });
}

export async function removeBackCoverAction(id: string): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await albumBackCoverRemove(id);
    changed(id);
    return null;
  });
}

/**
 * A track without audio, for the discography of a record that is not digitised yet; its audio is uploaded later.
 */
export async function addTrackAction(albumId: string, input: TrackInput): Promise<ActionResult<null>> {
  requireId(albumId);
  return editor(async () => {
    await trackAdd(albumId, input);
    changed(albumId);
    return null;
  });
}

export async function reorderAction(albumId: string, trackIds: string[]): Promise<ActionResult<null>> {
  requireId(albumId);
  trackIds.forEach(requireId);
  return editor(async () => {
    await tracksReorder(albumId, trackIds);
    changed(albumId);
    return null;
  });
}

export type MergeResult = { moved: number; folded: number; trashed: number };

/** Albums of any spex, or none, to merge into this one, by part of their title, catalogue number or spex. */
export async function searchMergeCandidatesAction(albumId: string, q: string) {
  requireId(albumId);
  return editor(async () => searchMergeCandidates(albumId, q.trim().slice(0, 100)));
}

/** Merges the other albums into this one: their tracks move here, and they go to the trash. */
export async function mergeAlbumsAction(targetId: string, sourceIds: string[]): Promise<ActionResult<MergeResult | undefined>> {
  requireId(targetId);
  sourceIds.forEach(requireId);
  return editor(async () => {
    const result = await albumsMerge(targetId, sourceIds);

    changed(targetId);
    sourceIds.forEach(changed);
    return result?.albumsMerge;
  });
}

/** Moves the tracks into a new, unpublished album; returns its id. */
export async function splitAlbumAction(
  albumId: string,
  trackIds: string[],
  title: string,
  kindId: string | null
): Promise<ActionResult<string | undefined>> {
  requireId(albumId);
  trackIds.forEach(requireId);
  if (kindId) {
    requireId(kindId);
  }
  return editor(async () => {
    const result = await albumSplit(albumId, trackIds, title.slice(0, 255), kindId);

    changed(albumId);
    changed(result?.albumSplit.id);
    return result?.albumSplit.id;
  });
}

export async function createTrackAction(albumId: string, uploadId: string): Promise<ActionResult<string | undefined>> {
  requireId(albumId);
  if (!UPLOAD.test(uploadId)) {
    throw new Error("Invalid upload");
  }
  return editor(async () => {
    const result = await trackCreate(albumId, uploadId);

    changed(albumId);
    return result?.trackCreate.title;
  });
}

export async function replaceAudioAction(albumId: string, id: string, uploadId: string): Promise<ActionResult<null>> {
  requireId(id);
  if (!UPLOAD.test(uploadId)) {
    throw new Error("Invalid upload");
  }
  return editor(async () => {
    await trackReplaceAudio(id, uploadId);
    changed(albumId);
    return null;
  });
}

export async function updateTrackAction(albumId: string, id: string, input: TrackInput): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await trackUpdate(id, input);
    changed(albumId);
    return null;
  });
}

export async function setTrackNumberAction(
  albumId: string,
  id: string,
  numberId: string | null
): Promise<ActionResult<null>> {
  requireId(id);
  if (numberId !== null) {
    requireId(numberId);
  }
  return editor(async () => {
    await trackSetNumber(id, numberId);
    changed(albumId);
    return null;
  });
}

export async function publishTrackAction(albumId: string, id: string, published: boolean): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await trackPublish(id, published);
    changed(albumId);
    return null;
  });
}

export async function trashTrackAction(albumId: string, id: string, trashed: boolean): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await (trashed ? trackTrash(id) : trackRestore(id));
    changed(albumId);
    return null;
  });
}

export async function deleteTrackAction(id: string): Promise<ActionResult<null>> {
  requireId(id);
  return admin(async () => {
    await trackDelete(id);
    changed();
    return null;
  });
}

export async function emptyTrashAction(): Promise<ActionResult<null>> {
  return admin(async () => {
    await trashEmpty();
    changed();
    collectionsChanged();
    return null;
  });
}

function collectionsChanged(id?: string) {
  revalidatePath("/collections");
  revalidatePath("/manage/collections");
  revalidatePath("/manage/trash");
  if (id) {
    revalidatePath(`/collections/${id}`);
    revalidatePath(`/manage/collections/${id}`);
  }
}

function checkCollection(input: CollectionInput) {
  if (!input.albumIds.every((id) => ID.test(String(id)))) {
    throw new Error("Invalid id");
  }
}

export async function createCollectionAction(input: CollectionInput): Promise<ActionResult<string | undefined>> {
  checkCollection(input);
  return editor(async () => {
    const created = await collectionCreate(input);

    collectionsChanged();
    return created?.id;
  });
}

export async function updateCollectionAction(id: string, input: CollectionInput): Promise<ActionResult<null>> {
  requireId(id);
  checkCollection(input);
  return editor(async () => {
    await collectionUpdate(id, input);
    collectionsChanged(id);
    return null;
  });
}

export type CollectionMergeResult = { added: number; trashed: number };

/** Merges the other collections into this one: their albums are added here, and they go to the trash. */
export async function mergeCollectionsAction(
  targetId: string,
  sourceIds: string[]
): Promise<ActionResult<CollectionMergeResult | undefined>> {
  requireId(targetId);
  sourceIds.forEach(requireId);
  return editor(async () => {
    const result = await collectionsMerge(targetId, sourceIds);

    collectionsChanged(targetId);
    sourceIds.forEach(collectionsChanged);
    // The albums' pages list their collections
    revalidatePath("/albums", "layout");
    return result?.collectionsMerge;
  });
}

/** Moves the albums into a new collection; returns its id. */
export async function splitCollectionAction(
  collectionId: string,
  albumIds: string[],
  title: string
): Promise<ActionResult<string | undefined>> {
  requireId(collectionId);
  albumIds.forEach(requireId);
  return editor(async () => {
    const result = await collectionSplit(collectionId, albumIds, title.slice(0, 255));

    collectionsChanged(collectionId);
    revalidatePath("/albums", "layout");
    return result?.collectionSplit.id;
  });
}

export async function trashCollectionAction(id: string, trashed: boolean): Promise<ActionResult<null>> {
  requireId(id);
  return editor(async () => {
    await (trashed ? collectionTrash(id) : collectionRestore(id));
    collectionsChanged(id);
    revalidatePath("/albums", "layout");
    return null;
  });
}

export async function deleteCollectionAction(id: string): Promise<ActionResult<null>> {
  requireId(id);
  return admin(async () => {
    await collectionDelete(id);
    collectionsChanged(id);
    return null;
  });
}

export async function saveLyricsAction(
  albumId: string,
  trackId: string,
  lyrics: string | null,
  synced: boolean,
  baseRevisionId: string | null
): Promise<ActionResult<LyricsState | undefined>> {
  requireId(albumId);
  requireId(trackId);
  return editor(async () => {
    const saved = await trackLyricsUpdate(trackId, lyrics, synced, baseRevisionId);

    changed(albumId);
    return saved;
  });
}

export async function restoreLyricsAction(
  albumId: string,
  trackId: string,
  revisionId: string
): Promise<ActionResult<LyricsState | undefined>> {
  requireId(albumId);
  requireId(trackId);
  return editor(async () => {
    const restored = await trackLyricsRestore(trackId, revisionId.slice(0, 20));

    changed(albumId);
    return restored;
  });
}

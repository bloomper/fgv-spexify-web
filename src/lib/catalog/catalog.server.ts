import "server-only";

import { graphql } from "@/gql";
import { runMutation, runQuery } from "@/lib/graphql.server";
import type {
  AlbumFilter,
  AlbumInput,
  AlbumKindInput,
  AlbumMediumInput,
  CollectionInput,
  CreditKind,
  TopBy,
  TrackInput,
} from "@/gql/graphql";

export const KindFieldsFragment = graphql(`
    fragment KindFields on AlbumKind { id nameSv nameEn isDefault }
`);

const MeQuery = graphql(`
    query Me {
        me { username displayName roles spexflixUser archiveUser }
        settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes }
    }
`);

const HomeQuery = graphql(`
    query Home {
        recentAlbums(limit: 12) {
            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount
            spex { id title year revival parentId familyId categoryId categoryName }
        }
        topAlbums(by: RATED, limit: 6) {
            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount
            spex { id title year revival parentId familyId categoryId categoryName }
        }
        categories { id name albumCount }
        years
        albums {
            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount
            spex { id title year revival parentId familyId categoryId categoryName }
        }
        albumKinds { ...KindFields albumCount }
        thisDayAlbums {
            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount
            spex { id title year revival parentId familyId categoryId categoryName }
        }
        numberKinds {
            id nameSv nameEn trackCount
            tracks(limit: 16) {
                id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics
                lyricsSynced fileMissing spexipediaUrl numberTitle
                replayGain { trackGain trackPeak albumGain albumPeak }
            }
        }
    }
`);

const TopQuery = graphql(`
    query Top($by: TopBy!, $filter: AlbumFilter, $limit: Int) {
        topAlbums(by: $by, filter: $filter, limit: $limit) {
            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount likeCount totalPlays
            spex { id title year revival parentId familyId categoryId categoryName }
        }
        topTracks(by: $by, filter: $filter, limit: $limit) {
            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics
            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount likeCount totalPlays
            replayGain { trackGain trackPeak albumGain albumPeak }
        }
        categories { id name albumCount }
        years
    }
`);

const AlbumsQuery = graphql(`
    query Albums($filter: AlbumFilter) {
        albums(filter: $filter) {
            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount
            spex { id title year revival parentId familyId categoryId categoryName }
        }
        categories { id name albumCount }
        years
        albumKinds { ...KindFields albumCount }
    }
`);

const SpexAlbumsQuery = graphql(`
    query SpexAlbums($filter: AlbumFilter) {
        albums(filter: $filter) {
            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount
            spex { id title year revival parentId familyId categoryId categoryName }
        }
    }
`);

const EditableAlbumsQuery = graphql(`
    query EditableAlbums($filter: AlbumFilter) {
        albums(filter: $filter) {
            id title year catalogueNumber kind { id nameSv nameEn } published trackCount audioTrackCount
        }
    }
`);

const AlbumQuery = graphql(`
    query Album($id: ID!) {
        album(id: $id) {
            id title year kind { ...KindFields } description hasCover published publishedAt trashedAt navidromeId trackCount durationMs
            averageRating ratingCount likeCount totalPlays
            catalogueNumber medium { id nameSv nameEn } released recorded conductor hasBackCover
            createdAt lastModifiedAt
            spex { id title year revival parentId familyId categoryId categoryName }
            collections { id title }
            tracks {
                id albumId albumTitle discNumber trackNumber side title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics
                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing averageRating ratingCount
                numberId numberTitle spexipediaUrl numberKind { id nameSv nameEn }
                hasAudio creditsFromNumber credits { kindId kindNameSv kindNameEn name }
                replayGain { trackGain trackPeak albumGain albumPeak }
                videoLinks { videoId videoTitle chapterTitle startSeconds }
                sheetMusic { archiveUrl }
            }
        }
    }
`);

const SearchQuery = graphql(`
    query Search($q: String!) {
        search(q: $q) {
            albums {
                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount
                spex { id title year revival parentId familyId categoryId categoryName }
            }
            tracks {
                id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics
                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount
                replayGain { trackGain trackPeak albumGain albumPeak }
            }
        }
    }
`);

const CollectionsQuery = graphql(`
    query Collections {
        collections {
            id title description createdAt lastModifiedAt
            albums {
                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount
                spex { id title year revival parentId familyId categoryId categoryName }
            }
        }
    }
`);

const CollectionQuery = graphql(`
    query Collection($id: ID!) {
        collection(id: $id) {
            id title description createdAt lastModifiedAt
            albums {
                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount
                spex { id title year revival parentId familyId categoryId categoryName }
            }
        }
    }
`);

const CollectionCreateMutation = graphql(
  `mutation CollectionCreate($input: CollectionInput!) { collectionCreate(input: $input) { id } }`
);
const CollectionUpdateMutation = graphql(
  `mutation CollectionUpdate($id: ID!, $input: CollectionInput!) { collectionUpdate(id: $id, input: $input) { id } }`
);
const CollectionsMergeMutation = graphql(`
    mutation CollectionsMerge($targetId: ID!, $sourceIds: [ID!]!) {
        collectionsMerge(targetId: $targetId, sourceIds: $sourceIds) { collection { id } added trashed }
    }
`);
const CollectionSplitMutation = graphql(`
    mutation CollectionSplit($id: ID!, $albumIds: [ID!]!, $title: String!) {
        collectionSplit(id: $id, albumIds: $albumIds, title: $title) { id }
    }
`);
const CollectionTrashMutation = graphql(`mutation CollectionTrash($id: ID!) { collectionTrash(id: $id) { id } }`);
const CollectionRestoreMutation = graphql(`mutation CollectionRestore($id: ID!) { collectionRestore(id: $id) { id } }`);
const CollectionDeleteMutation = graphql(`mutation CollectionDelete($id: ID!) { collectionDelete(id: $id) }`);

const AlbumMediaQuery = graphql(`
    query AlbumMedia {
        albumMedia { id nameSv nameEn position albumCount }
    }
`);
const AlbumMediumCreateMutation = graphql(`
    mutation AlbumMediumCreate($input: AlbumMediumInput!) { albumMediumCreate(input: $input) { id } }
`);
const AlbumMediumUpdateMutation = graphql(`
    mutation AlbumMediumUpdate($id: ID!, $input: AlbumMediumInput!) { albumMediumUpdate(id: $id, input: $input) { id } }
`);
const AlbumMediaReorderMutation = graphql(`
    mutation AlbumMediaReorder($ids: [ID!]!) { albumMediaReorder(ids: $ids) { id } }
`);
const AlbumMediumDeleteMutation = graphql(`
    mutation AlbumMediumDelete($id: ID!) { albumMediumDelete(id: $id) }
`);
const TrackAddMutation = graphql(`
    mutation TrackAdd($albumId: ID!, $input: TrackInput!) { trackAdd(albumId: $albumId, input: $input) { id } }
`);
const AlbumBackCoverRemoveMutation = graphql(`
    mutation AlbumBackCoverRemove($id: ID!) { albumBackCoverRemove(id: $id) { id } }
`);
const AlbumKindsQuery = graphql(`
    query AlbumKinds {
        albumKinds { ...KindFields position albumCount }
    }
`);

const AlbumsByNavidromeIdsQuery = graphql(`
    query AlbumsByNavidromeIds($ids: [String!]!) {
        albumsByNavidromeIds(ids: $ids) {
            id title year kind { ...KindFields } hasCover trackCount durationMs navidromeId averageRating ratingCount
            spex { id title year revival parentId familyId categoryId categoryName }
        }
    }
`);

const SpexSearchQuery = graphql(`
    query SpexSearch($q: String!) {
        spexSearch(q: $q) { id title year revival parentId categoryName }
    }
`);

const SpexNumbersQuery = graphql(`
    query SpexNumbers($spexId: ID!) {
        spexNumbers(spexId: $spexId) { id spexId act position title }
    }
`);

const TrackSetNumberMutation = graphql(`
    mutation TrackSetNumber($id: ID!, $numberId: ID) { trackSetNumber(id: $id, numberId: $numberId) { id } }
`);

const TracksByNavidromeIdsQuery = graphql(`
    query TracksByNavidromeIds($ids: [String!]!) {
        tracksByNavidromeIds(ids: $ids) {
            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics
            lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount
            replayGain { trackGain trackPeak albumGain albumPeak }
        }
    }
`);

const AlbumsMergeMutation = graphql(`
    mutation AlbumsMerge($targetId: ID!, $sourceIds: [ID!]!) {
        albumsMerge(targetId: $targetId, sourceIds: $sourceIds) { album { id } moved folded trashed }
    }
`);

const AlbumSplitMutation = graphql(`
    mutation AlbumSplit($id: ID!, $trackIds: [ID!]!, $title: String!, $kindId: ID) {
        albumSplit(id: $id, trackIds: $trackIds, title: $title, kindId: $kindId) { id }
    }
`);

const AlbumCreateMutation = graphql(`
    mutation AlbumCreate($input: AlbumInput!) { albumCreate(input: $input) { id } }
`);
const AlbumUpdateMutation = graphql(`
    mutation AlbumUpdate($id: ID!, $input: AlbumInput!) { albumUpdate(id: $id, input: $input) { id } }
`);
const AlbumPublishMutation = graphql(`
    mutation AlbumPublish($id: ID!, $published: Boolean!) { albumPublish(id: $id, published: $published) { id published } }
`);
const AlbumTrashMutation = graphql(`
    mutation AlbumTrash($id: ID!) { albumTrash(id: $id) { id } }
`);
const AlbumRestoreMutation = graphql(`
    mutation AlbumRestore($id: ID!) { albumRestore(id: $id) { id } }
`);
const AlbumDeleteMutation = graphql(`
    mutation AlbumDelete($id: ID!) { albumDelete(id: $id) }
`);
const AlbumCoverRemoveMutation = graphql(`
    mutation AlbumCoverRemove($id: ID!) { albumCoverRemove(id: $id) { id hasCover } }
`);
const TracksReorderMutation = graphql(`
    mutation TracksReorder($albumId: ID!, $trackIds: [ID!]!) { tracksReorder(albumId: $albumId, trackIds: $trackIds) { id } }
`);
const TrackCreateMutation = graphql(`
    mutation TrackCreate($albumId: ID!, $uploadId: String!) { trackCreate(albumId: $albumId, uploadId: $uploadId) { id title } }
`);
const TrackUpdateMutation = graphql(`
    mutation TrackUpdate($id: ID!, $input: TrackInput!) { trackUpdate(id: $id, input: $input) { id } }
`);
const TrackReplaceAudioMutation = graphql(`
    mutation TrackReplaceAudio($id: ID!, $uploadId: String!) { trackReplaceAudio(id: $id, uploadId: $uploadId) { id } }
`);
const TrackPublishMutation = graphql(`
    mutation TrackPublish($id: ID!, $published: Boolean!) { trackPublish(id: $id, published: $published) { id published } }
`);
const UnpublishedQuery = graphql(`
    query Unpublished {
        albums(filter: { includeUnpublished: true }) {
            id title year published trackCount kind { ...KindFields } spex { id categoryName } tracks { id hasAudio }
        }
        unpublishedTracks { id albumId albumTitle discNumber trackNumber side title hasAudio }
    }
`);
const AlbumsPublishMutation = graphql(`
    mutation AlbumsPublish($ids: [ID!]) { albumsPublish(ids: $ids) }
`);
const TracksPublishMutation = graphql(`
    mutation TracksPublish($ids: [ID!]) { tracksPublish(ids: $ids) }
`);
const TrackTrashMutation = graphql(`
    mutation TrackTrash($id: ID!) { trackTrash(id: $id) { id } }
`);
const TrackRestoreMutation = graphql(`
    mutation TrackRestore($id: ID!) { trackRestore(id: $id) { id } }
`);
const AlbumKindCreateMutation = graphql(`
    mutation AlbumKindCreate($input: AlbumKindInput!) { albumKindCreate(input: $input) { id } }
`);
const AlbumKindUpdateMutation = graphql(`
    mutation AlbumKindUpdate($id: ID!, $input: AlbumKindInput!) { albumKindUpdate(id: $id, input: $input) { id } }
`);
const AlbumKindsReorderMutation = graphql(`
    mutation AlbumKindsReorder($ids: [ID!]!) { albumKindsReorder(ids: $ids) { id } }
`);
const AlbumKindDeleteMutation = graphql(`
    mutation AlbumKindDelete($id: ID!) { albumKindDelete(id: $id) }
`);
const CreditsQuery = graphql(`
    query Credits($kind: CreditKind!) {
        credits(kind: $kind) { name trackCount spexareId }
    }
`);

const CreditTracksQuery = graphql(`
    query CreditTracks($kind: CreditKind!, $name: String, $spexareId: ID) {
        creditTracks(kind: $kind, name: $name, spexareId: $spexareId) {
            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics
            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount
            replayGain { trackGain trackPeak albumGain albumPeak }
        }
    }
`);

const RadioQuery = graphql(`
    query Radio($trackId: ID, $albumId: ID, $limit: Int) {
        radio(trackId: $trackId, albumId: $albumId, limit: $limit) {
            id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics lyricsSynced
            fileMissing spexipediaUrl numberTitle
            replayGain { trackGain trackPeak albumGain albumPeak }
        }
    }
`);

const TrackDeleteMutation = graphql(`
    mutation TrackDelete($id: ID!) { trackDelete(id: $id) }
`);

export async function getMe() {
  return runQuery(MeQuery, {});
}

export async function getHome() {
  return runQuery(HomeQuery, {});
}

export async function getTop(by: TopBy, filter: AlbumFilter, limit = 50) {
  return runQuery(TopQuery, { by, filter, limit });
}

export async function getAlbums(filter: AlbumFilter) {
  return runQuery(AlbumsQuery, { filter });
}

/**
 * The albums of the spex and, for originals, their revivals, oldest first, each album once.
 */
export async function getAlbumsOfSpex(spexIds: string[]) {
  const lists = await Promise.all(
    [...new Set(spexIds)].map((spexId) => runQuery(SpexAlbumsQuery, { filter: { spexId } }))
  );
  const albums = new Map(lists.flatMap((list) => list?.albums ?? []).map((album) => [album.id, album]));

  return [...albums.values()].sort((a, b) => (a.year ?? 0) - (b.year ?? 0) || a.title.localeCompare(b.title));
}

/**
 * The albums, unpublished ones too, about the spex or its revivals, as candidates for a merge; the album itself is not one.
 */
/** The albums to suggest merging with this one: the others about one of its spex, oldest first. */
export async function getMergeCandidates(albumId: string, spexIds: string[]) {
  const lists = await Promise.all(
    [...new Set(spexIds)].map((spexId) => runQuery(EditableAlbumsQuery, { filter: { spexId, includeUnpublished: true } }))
  );
  const albums = new Map(lists.flatMap((list) => list?.albums ?? []).map((album) => [album.id, album]));

  albums.delete(albumId);
  return [...albums.values()].sort((a, b) => (a.year ?? 0) - (b.year ?? 0) || a.title.localeCompare(b.title));
}

/** Any album but this one, published or not, whose title, catalogue number or spex matches, to merge with it. */
export async function searchMergeCandidates(albumId: string, q: string) {
  const albums = (await runQuery(EditableAlbumsQuery, { filter: { q, includeUnpublished: true } }))?.albums ?? [];

  return albums.filter((album) => album.id !== albumId).slice(0, 50);
}

export async function getAlbum(id: string) {
  return (await runQuery(AlbumQuery, { id }))?.album ?? null;
}

export async function search(q: string) {
  return (await runQuery(SearchQuery, { q }))?.search;
}

export async function getCollections() {
  return (await runQuery(CollectionsQuery, {}))?.collections ?? [];
}

export async function getCollection(id: string) {
  return (await runQuery(CollectionQuery, { id }))?.collection ?? null;
}

export async function collectionCreate(input: CollectionInput) {
  return (await runMutation(CollectionCreateMutation, { input }))?.collectionCreate;
}

export async function collectionUpdate(id: string, input: CollectionInput) {
  return runMutation(CollectionUpdateMutation, { id, input });
}

export const collectionsMerge = (targetId: string, sourceIds: string[]) =>
  runMutation(CollectionsMergeMutation, { targetId, sourceIds });
export const collectionSplit = (id: string, albumIds: string[], title: string) =>
  runMutation(CollectionSplitMutation, { id, albumIds, title });
export const collectionTrash = (id: string) => runMutation(CollectionTrashMutation, { id });
export const collectionRestore = (id: string) => runMutation(CollectionRestoreMutation, { id });

export async function collectionDelete(id: string) {
  return runMutation(CollectionDeleteMutation, { id });
}

export async function getAlbumMedia() {
  return (await runQuery(AlbumMediaQuery, {}))?.albumMedia ?? [];
}

export const albumMediumCreate = (input: AlbumMediumInput) => runMutation(AlbumMediumCreateMutation, { input });
export const albumMediumUpdate = (id: string, input: AlbumMediumInput) =>
  runMutation(AlbumMediumUpdateMutation, { id, input });
export const albumMediaReorder = (ids: string[]) => runMutation(AlbumMediaReorderMutation, { ids });
export const albumMediumDelete = (id: string) => runMutation(AlbumMediumDeleteMutation, { id });
export const trackAdd = (albumId: string, input: TrackInput) => runMutation(TrackAddMutation, { albumId, input });
export const albumBackCoverRemove = (id: string) => runMutation(AlbumBackCoverRemoveMutation, { id });

export async function getAlbumKinds() {
  return (await runQuery(AlbumKindsQuery, {}))?.albumKinds ?? [];
}

export async function getAlbumsByNavidromeIds(ids: string[]) {
  return ids.length === 0 ? [] : ((await runQuery(AlbumsByNavidromeIdsQuery, { ids }))?.albumsByNavidromeIds ?? []);
}

export async function searchSpex(q: string) {
  return (await runQuery(SpexSearchQuery, { q }))?.spexSearch ?? [];
}

export async function getTracksByNavidromeIds(ids: string[]) {
  return ids.length === 0 ? [] : ((await runQuery(TracksByNavidromeIdsQuery, { ids }))?.tracksByNavidromeIds ?? []);
}

export async function getCredits(kind: CreditKind) {
  return (await runQuery(CreditsQuery, { kind }))?.credits ?? [];
}

/** The listed tracks credited with the kind to a name: a melody, an original artist or someone outside FGV. */
export async function getCreditTracks(kind: CreditKind, name: string) {
  return (await runQuery(CreditTracksQuery, { kind, name }))?.creditTracks ?? [];
}

/** The listed tracks credited with the kind to a spexare. */
export async function getSpexareCreditTracks(kind: CreditKind, spexareId: string) {
  return (await runQuery(CreditTracksQuery, { kind, spexareId }))?.creditTracks ?? [];
}

const CreditSpexareQuery = graphql(`
    query CreditSpexare($id: ID!) {
        creditSpexare(id: $id) { id name }
    }
`);
const SpexareSearchQuery = graphql(`
    query SpexareSearch($q: String!) {
        spexareSearch(q: $q) { id name }
    }
`);

/** A published spexare by the name Spexregister has for them; null when it does not name them. */
export async function getCreditSpexare(id: string) {
  return (await runQuery(CreditSpexareQuery, { id }))?.creditSpexare ?? null;
}

/** EDITOR. Published spexare in Spexregister matching a name, for crediting them. */
export async function spexareSearch(q: string) {
  return (await runQuery(SpexareSearchQuery, { q }))?.spexareSearch ?? [];
}

export async function getRadio(seed: { trackId?: string; albumId?: string }, limit = 50) {
  return (
    (
      await runQuery(RadioQuery, {
        trackId: seed.trackId ?? null,
        albumId: seed.albumId ?? null,
        limit,
      })
    )?.radio ?? []
  );
}

export const albumCreate = async (input: AlbumInput) =>
  (await runMutation(AlbumCreateMutation, { input }))?.albumCreate;
export const albumUpdate = (id: string, input: AlbumInput) => runMutation(AlbumUpdateMutation, { id, input });
export const albumPublish = (id: string, published: boolean) => runMutation(AlbumPublishMutation, { id, published });
export const albumTrash = (id: string) => runMutation(AlbumTrashMutation, { id });
export const albumRestore = (id: string) => runMutation(AlbumRestoreMutation, { id });
export const albumDelete = (id: string) => runMutation(AlbumDeleteMutation, { id });
export const albumCoverRemove = (id: string) => runMutation(AlbumCoverRemoveMutation, { id });
export const albumsMerge = (targetId: string, sourceIds: string[]) =>
  runMutation(AlbumsMergeMutation, { targetId, sourceIds });
export const albumSplit = (id: string, trackIds: string[], title: string, kindId: string | null) =>
  runMutation(AlbumSplitMutation, { id, trackIds, title, kindId });
export const tracksReorder = (albumId: string, trackIds: string[]) =>
  runMutation(TracksReorderMutation, {
    albumId,
    trackIds,
  });
export const trackCreate = (albumId: string, uploadId: string) =>
  runMutation(TrackCreateMutation, {
    albumId,
    uploadId,
  });
export const trackUpdate = (id: string, input: TrackInput) => runMutation(TrackUpdateMutation, { id, input });
export const trackSetNumber = (id: string, numberId: string | null) =>
  runMutation(TrackSetNumberMutation, { id, numberId });

/**
 * The numbers in Spexipedia of the spex, for linking tracks; empty when Spexipedia cannot be reached.
 */
export async function getSpexNumbers(spexIds: string[]) {
  const lists = await Promise.all(
    spexIds.map(async (spexId) => {
      try {
        return (await runQuery(SpexNumbersQuery, { spexId }))?.spexNumbers ?? [];
      } catch {
        return [];
      }
    })
  );

  return lists.flat();
}
export const trackReplaceAudio = (id: string, uploadId: string) =>
  runMutation(TrackReplaceAudioMutation, {
    id,
    uploadId,
  });
export const trackPublish = (id: string, published: boolean) => runMutation(TrackPublishMutation, { id, published });

/**
 * What waits to be published, e.g. after a migration: the unpublished albums outside the trash, and the unpublished
 * tracks of published albums (tracks of unpublished albums are published with their album).
 */
export const getUnpublished = async () => {
  const data = await runQuery(UnpublishedQuery, {});

  return data ? { albums: data.albums.filter((album) => !album.published), tracks: data.unpublishedTracks } : null;
};
/** Publishes the albums given, or with null every unpublished one; how many were published. */
export const albumsPublish = async (ids: string[] | null) =>
  (await runMutation(AlbumsPublishMutation, { ids }))?.albumsPublish ?? 0;
/** Publishes the tracks given, or with null every one that waits in a published album; how many were published. */
export const tracksPublish = async (ids: string[] | null) =>
  (await runMutation(TracksPublishMutation, { ids }))?.tracksPublish ?? 0;
export const trackTrash = (id: string) => runMutation(TrackTrashMutation, { id });
export const trackRestore = (id: string) => runMutation(TrackRestoreMutation, { id });
export const trackDelete = (id: string) => runMutation(TrackDeleteMutation, { id });

export const albumKindCreate = (input: AlbumKindInput) => runMutation(AlbumKindCreateMutation, { input });
export const albumKindUpdate = (id: string, input: AlbumKindInput) =>
  runMutation(AlbumKindUpdateMutation, {
    id,
    input,
  });
export const albumKindsReorder = (ids: string[]) => runMutation(AlbumKindsReorderMutation, { ids });
export const albumKindDelete = (id: string) => runMutation(AlbumKindDeleteMutation, { id });

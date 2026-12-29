/* eslint-disable */
import * as types from './graphql';
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n    query Apps {\n        me { username displayName }\n        appLoginLockedUntil\n        appPasswords { id name createdAt lastUsedAt expiresAt expired }\n        apiKeys { id name createdAt lastUsedAt }\n        settings { appPasswordExpiryMonths }\n    }\n": typeof types.AppsDocument,
    "\n    mutation AppPasswordCreate($name: String!) {\n        appPasswordCreate(name: $name) { password username appPassword { id name } }\n    }\n": typeof types.AppPasswordCreateDocument,
    "\n    mutation AppPasswordRevoke($id: ID!) { appPasswordRevoke(id: $id) }\n": typeof types.AppPasswordRevokeDocument,
    "\n    mutation ApiKeyCreate($name: String!) { apiKeyCreate(name: $name) { key apiKey { id name } } }\n": typeof types.ApiKeyCreateDocument,
    "\n    mutation ApiKeyRevoke($id: ID!) { apiKeyRevoke(id: $id) }\n": typeof types.ApiKeyRevokeDocument,
    "\n    query Users {\n        users { id username displayName lastSeenAt appPasswordCount apiKeyCount locked }\n    }\n": typeof types.UsersDocument,
    "\n    query Trash {\n        trash {\n            albums { id title year trashedAt trackCount }\n            tracks { id title albumId albumTitle trashedAt }\n            collections { id title trashedAt albums { id } }\n        }\n    }\n": typeof types.TrashDocument,
    "\n    query LibraryStatus {\n        libraryStatus {\n            navidromeAvailable scanning scanPending lastScanAt lastScanError trackCount listedTrackCount\n            withoutAudioTrackCount unpublishedTrackCount trashedTrackCount\n        }\n    }\n": typeof types.LibraryStatusDocument,
    "\n    query AuditLog($page: Int, $size: Int, $filter: AuditFilter) {\n        auditLog(page: $page, size: $size, filter: $filter) {\n            totalCount page size\n            entries { id at actorId actorName action entityType entityId summary }\n        }\n    }\n": typeof types.AuditLogDocument,
    "\n    query AuditActors { auditActors { id name } }\n": typeof types.AuditActorsDocument,
    "\n    query Settings { settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes } }\n": typeof types.SettingsDocument,
    "mutation UserCredentialsRevoke($userId: ID!) { userCredentialsRevoke(userId: $userId) }": typeof types.UserCredentialsRevokeDocument,
    "mutation UserUnlock($userId: ID!) { userUnlock(userId: $userId) }": typeof types.UserUnlockDocument,
    "mutation TrashEmpty { trashEmpty }": typeof types.TrashEmptyDocument,
    "mutation LibraryRescan { libraryRescan }": typeof types.LibraryRescanDocument,
    "\n    mutation SettingsUpdate($input: SettingsInput!) { settingsUpdate(input: $input) { welcomeSv } }\n": typeof types.SettingsUpdateDocument,
    "\n    query MaintenanceJobs { maintenanceJobs { job schedule running lastStartedAt lastFinishedAt lastSucceeded } }\n": typeof types.MaintenanceJobsDocument,
    "mutation MaintenanceJobRun($job: MaintenanceJob!) { maintenanceJobRun(job: $job) }": typeof types.MaintenanceJobRunDocument,
    "\n    query SpexipediaSync { spexipediaSync { lastPulledAt lastSuccess lastError skipped { sequence kind id change error skippedAt } } }\n": typeof types.SpexipediaSyncDocument,
    "\n    fragment KindFields on AlbumKind { id nameSv nameEn isDefault }\n": typeof types.KindFieldsFragmentDoc,
    "\n    query Me {\n        me { username displayName roles spexflixUser archiveUser }\n        settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes }\n    }\n": typeof types.MeDocument,
    "\n    query Home {\n        recentAlbums(limit: 12) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        topAlbums(by: RATED, limit: 6) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        categories { id name albumCount }\n        years\n        albums {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        albumKinds { ...KindFields albumCount }\n        thisDayAlbums {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        numberKinds {\n            id nameSv nameEn trackCount\n            tracks(limit: 16) {\n                id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics\n                lyricsSynced fileMissing spexipediaUrl numberTitle\n                replayGain { trackGain trackPeak albumGain albumPeak }\n            }\n        }\n    }\n": typeof types.HomeDocument,
    "\n    query Top($by: TopBy!, $filter: AlbumFilter, $limit: Int) {\n        topAlbums(by: $by, filter: $filter, limit: $limit) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount likeCount totalPlays\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        topTracks(by: $by, filter: $filter, limit: $limit) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount likeCount totalPlays\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n        categories { id name albumCount }\n        years\n    }\n": typeof types.TopDocument,
    "\n    query Albums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        categories { id name albumCount }\n        years\n        albumKinds { ...KindFields albumCount }\n    }\n": typeof types.AlbumsDocument,
    "\n    query SpexAlbums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n    }\n": typeof types.SpexAlbumsDocument,
    "\n    query EditableAlbums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year catalogueNumber kind { id nameSv nameEn } published trackCount audioTrackCount\n        }\n    }\n": typeof types.EditableAlbumsDocument,
    "\n    query Album($id: ID!) {\n        album(id: $id) {\n            id title year kind { ...KindFields } description hasCover published publishedAt trashedAt navidromeId trackCount durationMs\n            averageRating ratingCount likeCount totalPlays\n            catalogueNumber medium { id nameSv nameEn } released recorded conductor hasBackCover\n            createdAt lastModifiedAt\n            spex { id title year revival parentId familyId categoryId categoryName }\n            collections { id title }\n            tracks {\n                id albumId albumTitle discNumber trackNumber side title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing averageRating ratingCount\n                numberId numberTitle spexipediaUrl numberKind { id nameSv nameEn }\n                hasAudio creditsFromNumber credits { kindId kindNameSv kindNameEn name }\n                replayGain { trackGain trackPeak albumGain albumPeak }\n                videoLinks { videoId videoTitle chapterTitle startSeconds }\n                sheetMusic { archiveUrl }\n            }\n        }\n    }\n": typeof types.AlbumDocument,
    "\n    query Search($q: String!) {\n        search(q: $q) {\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n            tracks {\n                id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount\n                replayGain { trackGain trackPeak albumGain albumPeak }\n            }\n        }\n    }\n": typeof types.SearchDocument,
    "\n    query Collections {\n        collections {\n            id title description createdAt lastModifiedAt\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n        }\n    }\n": typeof types.CollectionsDocument,
    "\n    query Collection($id: ID!) {\n        collection(id: $id) {\n            id title description createdAt lastModifiedAt\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n        }\n    }\n": typeof types.CollectionDocument,
    "mutation CollectionCreate($input: CollectionInput!) { collectionCreate(input: $input) { id } }": typeof types.CollectionCreateDocument,
    "mutation CollectionUpdate($id: ID!, $input: CollectionInput!) { collectionUpdate(id: $id, input: $input) { id } }": typeof types.CollectionUpdateDocument,
    "\n    mutation CollectionsMerge($targetId: ID!, $sourceIds: [ID!]!) {\n        collectionsMerge(targetId: $targetId, sourceIds: $sourceIds) { collection { id } added trashed }\n    }\n": typeof types.CollectionsMergeDocument,
    "\n    mutation CollectionSplit($id: ID!, $albumIds: [ID!]!, $title: String!) {\n        collectionSplit(id: $id, albumIds: $albumIds, title: $title) { id }\n    }\n": typeof types.CollectionSplitDocument,
    "mutation CollectionTrash($id: ID!) { collectionTrash(id: $id) { id } }": typeof types.CollectionTrashDocument,
    "mutation CollectionRestore($id: ID!) { collectionRestore(id: $id) { id } }": typeof types.CollectionRestoreDocument,
    "mutation CollectionDelete($id: ID!) { collectionDelete(id: $id) }": typeof types.CollectionDeleteDocument,
    "\n    query AlbumMedia {\n        albumMedia { id nameSv nameEn position albumCount }\n    }\n": typeof types.AlbumMediaDocument,
    "\n    mutation AlbumMediumCreate($input: AlbumMediumInput!) { albumMediumCreate(input: $input) { id } }\n": typeof types.AlbumMediumCreateDocument,
    "\n    mutation AlbumMediumUpdate($id: ID!, $input: AlbumMediumInput!) { albumMediumUpdate(id: $id, input: $input) { id } }\n": typeof types.AlbumMediumUpdateDocument,
    "\n    mutation AlbumMediaReorder($ids: [ID!]!) { albumMediaReorder(ids: $ids) { id } }\n": typeof types.AlbumMediaReorderDocument,
    "\n    mutation AlbumMediumDelete($id: ID!) { albumMediumDelete(id: $id) }\n": typeof types.AlbumMediumDeleteDocument,
    "\n    mutation TrackAdd($albumId: ID!, $input: TrackInput!) { trackAdd(albumId: $albumId, input: $input) { id } }\n": typeof types.TrackAddDocument,
    "\n    mutation AlbumBackCoverRemove($id: ID!) { albumBackCoverRemove(id: $id) { id } }\n": typeof types.AlbumBackCoverRemoveDocument,
    "\n    query AlbumKinds {\n        albumKinds { ...KindFields position albumCount }\n    }\n": typeof types.AlbumKindsDocument,
    "\n    query AlbumsByNavidromeIds($ids: [String!]!) {\n        albumsByNavidromeIds(ids: $ids) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs navidromeId averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n    }\n": typeof types.AlbumsByNavidromeIdsDocument,
    "\n    query SpexSearch($q: String!) {\n        spexSearch(q: $q) { id title year revival parentId categoryName }\n    }\n": typeof types.SpexSearchDocument,
    "\n    query SpexNumbers($spexId: ID!) {\n        spexNumbers(spexId: $spexId) { id spexId act position title }\n    }\n": typeof types.SpexNumbersDocument,
    "\n    mutation TrackSetNumber($id: ID!, $numberId: ID) { trackSetNumber(id: $id, numberId: $numberId) { id } }\n": typeof types.TrackSetNumberDocument,
    "\n    query TracksByNavidromeIds($ids: [String!]!) {\n        tracksByNavidromeIds(ids: $ids) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n": typeof types.TracksByNavidromeIdsDocument,
    "\n    mutation AlbumsMerge($targetId: ID!, $sourceIds: [ID!]!) {\n        albumsMerge(targetId: $targetId, sourceIds: $sourceIds) { album { id } moved folded trashed }\n    }\n": typeof types.AlbumsMergeDocument,
    "\n    mutation AlbumSplit($id: ID!, $trackIds: [ID!]!, $title: String!, $kindId: ID) {\n        albumSplit(id: $id, trackIds: $trackIds, title: $title, kindId: $kindId) { id }\n    }\n": typeof types.AlbumSplitDocument,
    "\n    mutation AlbumCreate($input: AlbumInput!) { albumCreate(input: $input) { id } }\n": typeof types.AlbumCreateDocument,
    "\n    mutation AlbumUpdate($id: ID!, $input: AlbumInput!) { albumUpdate(id: $id, input: $input) { id } }\n": typeof types.AlbumUpdateDocument,
    "\n    mutation AlbumPublish($id: ID!, $published: Boolean!) { albumPublish(id: $id, published: $published) { id published } }\n": typeof types.AlbumPublishDocument,
    "\n    mutation AlbumTrash($id: ID!) { albumTrash(id: $id) { id } }\n": typeof types.AlbumTrashDocument,
    "\n    mutation AlbumRestore($id: ID!) { albumRestore(id: $id) { id } }\n": typeof types.AlbumRestoreDocument,
    "\n    mutation AlbumDelete($id: ID!) { albumDelete(id: $id) }\n": typeof types.AlbumDeleteDocument,
    "\n    mutation AlbumCoverRemove($id: ID!) { albumCoverRemove(id: $id) { id hasCover } }\n": typeof types.AlbumCoverRemoveDocument,
    "\n    mutation TracksReorder($albumId: ID!, $trackIds: [ID!]!) { tracksReorder(albumId: $albumId, trackIds: $trackIds) { id } }\n": typeof types.TracksReorderDocument,
    "\n    mutation TrackCreate($albumId: ID!, $uploadId: String!) { trackCreate(albumId: $albumId, uploadId: $uploadId) { id title } }\n": typeof types.TrackCreateDocument,
    "\n    mutation TrackUpdate($id: ID!, $input: TrackInput!) { trackUpdate(id: $id, input: $input) { id } }\n": typeof types.TrackUpdateDocument,
    "\n    mutation TrackReplaceAudio($id: ID!, $uploadId: String!) { trackReplaceAudio(id: $id, uploadId: $uploadId) { id } }\n": typeof types.TrackReplaceAudioDocument,
    "\n    mutation TrackPublish($id: ID!, $published: Boolean!) { trackPublish(id: $id, published: $published) { id published } }\n": typeof types.TrackPublishDocument,
    "\n    query Unpublished {\n        albums(filter: { includeUnpublished: true }) {\n            id title year published trackCount kind { ...KindFields } spex { id categoryName } tracks { id hasAudio }\n        }\n        unpublishedTracks { id albumId albumTitle discNumber trackNumber side title hasAudio }\n    }\n": typeof types.UnpublishedDocument,
    "\n    mutation AlbumsPublish($ids: [ID!]) { albumsPublish(ids: $ids) }\n": typeof types.AlbumsPublishDocument,
    "\n    mutation TracksPublish($ids: [ID!]) { tracksPublish(ids: $ids) }\n": typeof types.TracksPublishDocument,
    "\n    mutation TrackTrash($id: ID!) { trackTrash(id: $id) { id } }\n": typeof types.TrackTrashDocument,
    "\n    mutation TrackRestore($id: ID!) { trackRestore(id: $id) { id } }\n": typeof types.TrackRestoreDocument,
    "\n    mutation AlbumKindCreate($input: AlbumKindInput!) { albumKindCreate(input: $input) { id } }\n": typeof types.AlbumKindCreateDocument,
    "\n    mutation AlbumKindUpdate($id: ID!, $input: AlbumKindInput!) { albumKindUpdate(id: $id, input: $input) { id } }\n": typeof types.AlbumKindUpdateDocument,
    "\n    mutation AlbumKindsReorder($ids: [ID!]!) { albumKindsReorder(ids: $ids) { id } }\n": typeof types.AlbumKindsReorderDocument,
    "\n    mutation AlbumKindDelete($id: ID!) { albumKindDelete(id: $id) }\n": typeof types.AlbumKindDeleteDocument,
    "\n    query Credits($kind: CreditKind!) {\n        credits(kind: $kind) { name trackCount spexareId }\n    }\n": typeof types.CreditsDocument,
    "\n    query CreditTracks($kind: CreditKind!, $name: String, $spexareId: ID) {\n        creditTracks(kind: $kind, name: $name, spexareId: $spexareId) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n": typeof types.CreditTracksDocument,
    "\n    query Radio($trackId: ID, $albumId: ID, $limit: Int) {\n        radio(trackId: $trackId, albumId: $albumId, limit: $limit) {\n            id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics lyricsSynced\n            fileMissing spexipediaUrl numberTitle\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n": typeof types.RadioDocument,
    "\n    mutation TrackDelete($id: ID!) { trackDelete(id: $id) }\n": typeof types.TrackDeleteDocument,
    "\n    query CreditSpexare($id: ID!) {\n        creditSpexare(id: $id) { id name }\n    }\n": typeof types.CreditSpexareDocument,
    "\n    query SpexareSearch($q: String!) {\n        spexareSearch(q: $q) { id name }\n    }\n": typeof types.SpexareSearchDocument,
    "\n    fragment ScoreSyncFields on ScoreSync {\n        fileId method status quality error stale updatedAt version\n        points { seconds measure beat }\n        jumps { after to nth }\n    }\n": typeof types.ScoreSyncFieldsFragmentDoc,
    "\n    query TrackStudio($id: ID!) {\n        track(id: $id) {\n            id\n            sheetMusic {\n                arrangementId archiveUrl\n                versions {\n                    id label arranger recommended key tempo\n                    files { id title name extension contentType size pages roleSv roleEn instrumentsSv instrumentsEn desk kind }\n                }\n            }\n            scoreSyncs { ...ScoreSyncFields }\n            singers { label name }\n        }\n    }\n": typeof types.TrackStudioDocument,
    "\n    query LyricsEditor($id: ID!, $points: Int!) {\n        track(id: $id) {\n            id albumId albumTitle title discNumber trackNumber durationMs lyrics lyricsSynced fileMissing\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n            waveform(points: $points)\n        }\n    }\n": typeof types.LyricsEditorDocument,
    "\n    mutation TrackLyricsUpdate($id: ID!, $lyrics: String, $synced: Boolean!, $baseRevisionId: ID) {\n        trackLyricsUpdate(id: $id, lyrics: $lyrics, synced: $synced, baseRevisionId: $baseRevisionId) {\n            id lyrics lyricsSynced\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n        }\n    }\n": typeof types.TrackLyricsUpdateDocument,
    "\n    mutation TrackLyricsRestore($id: ID!, $revisionId: ID!) {\n        trackLyricsRestore(id: $id, revisionId: $revisionId) {\n            id lyrics lyricsSynced\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n        }\n    }\n": typeof types.TrackLyricsRestoreDocument,
    "\n    mutation ScoreSyncSave($trackId: ID!, $fileId: ID!, $input: ScoreSyncInput!, $version: Float) {\n        scoreSyncSave(trackId: $trackId, fileId: $fileId, input: $input, version: $version) { ...ScoreSyncFields }\n    }\n": typeof types.ScoreSyncSaveDocument,
    "\n    mutation ScoreSyncDelete($trackId: ID!, $fileId: ID!) {\n        scoreSyncDelete(trackId: $trackId, fileId: $fileId)\n    }\n": typeof types.ScoreSyncDeleteDocument,
    "\n    mutation ScoreAlign($trackId: ID!, $fileId: ID!) {\n        scoreAlign(trackId: $trackId, fileId: $fileId) { ...ScoreSyncFields }\n    }\n": typeof types.ScoreAlignDocument,
};
const documents: Documents = {
    "\n    query Apps {\n        me { username displayName }\n        appLoginLockedUntil\n        appPasswords { id name createdAt lastUsedAt expiresAt expired }\n        apiKeys { id name createdAt lastUsedAt }\n        settings { appPasswordExpiryMonths }\n    }\n": types.AppsDocument,
    "\n    mutation AppPasswordCreate($name: String!) {\n        appPasswordCreate(name: $name) { password username appPassword { id name } }\n    }\n": types.AppPasswordCreateDocument,
    "\n    mutation AppPasswordRevoke($id: ID!) { appPasswordRevoke(id: $id) }\n": types.AppPasswordRevokeDocument,
    "\n    mutation ApiKeyCreate($name: String!) { apiKeyCreate(name: $name) { key apiKey { id name } } }\n": types.ApiKeyCreateDocument,
    "\n    mutation ApiKeyRevoke($id: ID!) { apiKeyRevoke(id: $id) }\n": types.ApiKeyRevokeDocument,
    "\n    query Users {\n        users { id username displayName lastSeenAt appPasswordCount apiKeyCount locked }\n    }\n": types.UsersDocument,
    "\n    query Trash {\n        trash {\n            albums { id title year trashedAt trackCount }\n            tracks { id title albumId albumTitle trashedAt }\n            collections { id title trashedAt albums { id } }\n        }\n    }\n": types.TrashDocument,
    "\n    query LibraryStatus {\n        libraryStatus {\n            navidromeAvailable scanning scanPending lastScanAt lastScanError trackCount listedTrackCount\n            withoutAudioTrackCount unpublishedTrackCount trashedTrackCount\n        }\n    }\n": types.LibraryStatusDocument,
    "\n    query AuditLog($page: Int, $size: Int, $filter: AuditFilter) {\n        auditLog(page: $page, size: $size, filter: $filter) {\n            totalCount page size\n            entries { id at actorId actorName action entityType entityId summary }\n        }\n    }\n": types.AuditLogDocument,
    "\n    query AuditActors { auditActors { id name } }\n": types.AuditActorsDocument,
    "\n    query Settings { settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes } }\n": types.SettingsDocument,
    "mutation UserCredentialsRevoke($userId: ID!) { userCredentialsRevoke(userId: $userId) }": types.UserCredentialsRevokeDocument,
    "mutation UserUnlock($userId: ID!) { userUnlock(userId: $userId) }": types.UserUnlockDocument,
    "mutation TrashEmpty { trashEmpty }": types.TrashEmptyDocument,
    "mutation LibraryRescan { libraryRescan }": types.LibraryRescanDocument,
    "\n    mutation SettingsUpdate($input: SettingsInput!) { settingsUpdate(input: $input) { welcomeSv } }\n": types.SettingsUpdateDocument,
    "\n    query MaintenanceJobs { maintenanceJobs { job schedule running lastStartedAt lastFinishedAt lastSucceeded } }\n": types.MaintenanceJobsDocument,
    "mutation MaintenanceJobRun($job: MaintenanceJob!) { maintenanceJobRun(job: $job) }": types.MaintenanceJobRunDocument,
    "\n    query SpexipediaSync { spexipediaSync { lastPulledAt lastSuccess lastError skipped { sequence kind id change error skippedAt } } }\n": types.SpexipediaSyncDocument,
    "\n    fragment KindFields on AlbumKind { id nameSv nameEn isDefault }\n": types.KindFieldsFragmentDoc,
    "\n    query Me {\n        me { username displayName roles spexflixUser archiveUser }\n        settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes }\n    }\n": types.MeDocument,
    "\n    query Home {\n        recentAlbums(limit: 12) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        topAlbums(by: RATED, limit: 6) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        categories { id name albumCount }\n        years\n        albums {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        albumKinds { ...KindFields albumCount }\n        thisDayAlbums {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        numberKinds {\n            id nameSv nameEn trackCount\n            tracks(limit: 16) {\n                id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics\n                lyricsSynced fileMissing spexipediaUrl numberTitle\n                replayGain { trackGain trackPeak albumGain albumPeak }\n            }\n        }\n    }\n": types.HomeDocument,
    "\n    query Top($by: TopBy!, $filter: AlbumFilter, $limit: Int) {\n        topAlbums(by: $by, filter: $filter, limit: $limit) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount likeCount totalPlays\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        topTracks(by: $by, filter: $filter, limit: $limit) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount likeCount totalPlays\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n        categories { id name albumCount }\n        years\n    }\n": types.TopDocument,
    "\n    query Albums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        categories { id name albumCount }\n        years\n        albumKinds { ...KindFields albumCount }\n    }\n": types.AlbumsDocument,
    "\n    query SpexAlbums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n    }\n": types.SpexAlbumsDocument,
    "\n    query EditableAlbums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year catalogueNumber kind { id nameSv nameEn } published trackCount audioTrackCount\n        }\n    }\n": types.EditableAlbumsDocument,
    "\n    query Album($id: ID!) {\n        album(id: $id) {\n            id title year kind { ...KindFields } description hasCover published publishedAt trashedAt navidromeId trackCount durationMs\n            averageRating ratingCount likeCount totalPlays\n            catalogueNumber medium { id nameSv nameEn } released recorded conductor hasBackCover\n            createdAt lastModifiedAt\n            spex { id title year revival parentId familyId categoryId categoryName }\n            collections { id title }\n            tracks {\n                id albumId albumTitle discNumber trackNumber side title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing averageRating ratingCount\n                numberId numberTitle spexipediaUrl numberKind { id nameSv nameEn }\n                hasAudio creditsFromNumber credits { kindId kindNameSv kindNameEn name }\n                replayGain { trackGain trackPeak albumGain albumPeak }\n                videoLinks { videoId videoTitle chapterTitle startSeconds }\n                sheetMusic { archiveUrl }\n            }\n        }\n    }\n": types.AlbumDocument,
    "\n    query Search($q: String!) {\n        search(q: $q) {\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n            tracks {\n                id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount\n                replayGain { trackGain trackPeak albumGain albumPeak }\n            }\n        }\n    }\n": types.SearchDocument,
    "\n    query Collections {\n        collections {\n            id title description createdAt lastModifiedAt\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n        }\n    }\n": types.CollectionsDocument,
    "\n    query Collection($id: ID!) {\n        collection(id: $id) {\n            id title description createdAt lastModifiedAt\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n        }\n    }\n": types.CollectionDocument,
    "mutation CollectionCreate($input: CollectionInput!) { collectionCreate(input: $input) { id } }": types.CollectionCreateDocument,
    "mutation CollectionUpdate($id: ID!, $input: CollectionInput!) { collectionUpdate(id: $id, input: $input) { id } }": types.CollectionUpdateDocument,
    "\n    mutation CollectionsMerge($targetId: ID!, $sourceIds: [ID!]!) {\n        collectionsMerge(targetId: $targetId, sourceIds: $sourceIds) { collection { id } added trashed }\n    }\n": types.CollectionsMergeDocument,
    "\n    mutation CollectionSplit($id: ID!, $albumIds: [ID!]!, $title: String!) {\n        collectionSplit(id: $id, albumIds: $albumIds, title: $title) { id }\n    }\n": types.CollectionSplitDocument,
    "mutation CollectionTrash($id: ID!) { collectionTrash(id: $id) { id } }": types.CollectionTrashDocument,
    "mutation CollectionRestore($id: ID!) { collectionRestore(id: $id) { id } }": types.CollectionRestoreDocument,
    "mutation CollectionDelete($id: ID!) { collectionDelete(id: $id) }": types.CollectionDeleteDocument,
    "\n    query AlbumMedia {\n        albumMedia { id nameSv nameEn position albumCount }\n    }\n": types.AlbumMediaDocument,
    "\n    mutation AlbumMediumCreate($input: AlbumMediumInput!) { albumMediumCreate(input: $input) { id } }\n": types.AlbumMediumCreateDocument,
    "\n    mutation AlbumMediumUpdate($id: ID!, $input: AlbumMediumInput!) { albumMediumUpdate(id: $id, input: $input) { id } }\n": types.AlbumMediumUpdateDocument,
    "\n    mutation AlbumMediaReorder($ids: [ID!]!) { albumMediaReorder(ids: $ids) { id } }\n": types.AlbumMediaReorderDocument,
    "\n    mutation AlbumMediumDelete($id: ID!) { albumMediumDelete(id: $id) }\n": types.AlbumMediumDeleteDocument,
    "\n    mutation TrackAdd($albumId: ID!, $input: TrackInput!) { trackAdd(albumId: $albumId, input: $input) { id } }\n": types.TrackAddDocument,
    "\n    mutation AlbumBackCoverRemove($id: ID!) { albumBackCoverRemove(id: $id) { id } }\n": types.AlbumBackCoverRemoveDocument,
    "\n    query AlbumKinds {\n        albumKinds { ...KindFields position albumCount }\n    }\n": types.AlbumKindsDocument,
    "\n    query AlbumsByNavidromeIds($ids: [String!]!) {\n        albumsByNavidromeIds(ids: $ids) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs navidromeId averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n    }\n": types.AlbumsByNavidromeIdsDocument,
    "\n    query SpexSearch($q: String!) {\n        spexSearch(q: $q) { id title year revival parentId categoryName }\n    }\n": types.SpexSearchDocument,
    "\n    query SpexNumbers($spexId: ID!) {\n        spexNumbers(spexId: $spexId) { id spexId act position title }\n    }\n": types.SpexNumbersDocument,
    "\n    mutation TrackSetNumber($id: ID!, $numberId: ID) { trackSetNumber(id: $id, numberId: $numberId) { id } }\n": types.TrackSetNumberDocument,
    "\n    query TracksByNavidromeIds($ids: [String!]!) {\n        tracksByNavidromeIds(ids: $ids) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n": types.TracksByNavidromeIdsDocument,
    "\n    mutation AlbumsMerge($targetId: ID!, $sourceIds: [ID!]!) {\n        albumsMerge(targetId: $targetId, sourceIds: $sourceIds) { album { id } moved folded trashed }\n    }\n": types.AlbumsMergeDocument,
    "\n    mutation AlbumSplit($id: ID!, $trackIds: [ID!]!, $title: String!, $kindId: ID) {\n        albumSplit(id: $id, trackIds: $trackIds, title: $title, kindId: $kindId) { id }\n    }\n": types.AlbumSplitDocument,
    "\n    mutation AlbumCreate($input: AlbumInput!) { albumCreate(input: $input) { id } }\n": types.AlbumCreateDocument,
    "\n    mutation AlbumUpdate($id: ID!, $input: AlbumInput!) { albumUpdate(id: $id, input: $input) { id } }\n": types.AlbumUpdateDocument,
    "\n    mutation AlbumPublish($id: ID!, $published: Boolean!) { albumPublish(id: $id, published: $published) { id published } }\n": types.AlbumPublishDocument,
    "\n    mutation AlbumTrash($id: ID!) { albumTrash(id: $id) { id } }\n": types.AlbumTrashDocument,
    "\n    mutation AlbumRestore($id: ID!) { albumRestore(id: $id) { id } }\n": types.AlbumRestoreDocument,
    "\n    mutation AlbumDelete($id: ID!) { albumDelete(id: $id) }\n": types.AlbumDeleteDocument,
    "\n    mutation AlbumCoverRemove($id: ID!) { albumCoverRemove(id: $id) { id hasCover } }\n": types.AlbumCoverRemoveDocument,
    "\n    mutation TracksReorder($albumId: ID!, $trackIds: [ID!]!) { tracksReorder(albumId: $albumId, trackIds: $trackIds) { id } }\n": types.TracksReorderDocument,
    "\n    mutation TrackCreate($albumId: ID!, $uploadId: String!) { trackCreate(albumId: $albumId, uploadId: $uploadId) { id title } }\n": types.TrackCreateDocument,
    "\n    mutation TrackUpdate($id: ID!, $input: TrackInput!) { trackUpdate(id: $id, input: $input) { id } }\n": types.TrackUpdateDocument,
    "\n    mutation TrackReplaceAudio($id: ID!, $uploadId: String!) { trackReplaceAudio(id: $id, uploadId: $uploadId) { id } }\n": types.TrackReplaceAudioDocument,
    "\n    mutation TrackPublish($id: ID!, $published: Boolean!) { trackPublish(id: $id, published: $published) { id published } }\n": types.TrackPublishDocument,
    "\n    query Unpublished {\n        albums(filter: { includeUnpublished: true }) {\n            id title year published trackCount kind { ...KindFields } spex { id categoryName } tracks { id hasAudio }\n        }\n        unpublishedTracks { id albumId albumTitle discNumber trackNumber side title hasAudio }\n    }\n": types.UnpublishedDocument,
    "\n    mutation AlbumsPublish($ids: [ID!]) { albumsPublish(ids: $ids) }\n": types.AlbumsPublishDocument,
    "\n    mutation TracksPublish($ids: [ID!]) { tracksPublish(ids: $ids) }\n": types.TracksPublishDocument,
    "\n    mutation TrackTrash($id: ID!) { trackTrash(id: $id) { id } }\n": types.TrackTrashDocument,
    "\n    mutation TrackRestore($id: ID!) { trackRestore(id: $id) { id } }\n": types.TrackRestoreDocument,
    "\n    mutation AlbumKindCreate($input: AlbumKindInput!) { albumKindCreate(input: $input) { id } }\n": types.AlbumKindCreateDocument,
    "\n    mutation AlbumKindUpdate($id: ID!, $input: AlbumKindInput!) { albumKindUpdate(id: $id, input: $input) { id } }\n": types.AlbumKindUpdateDocument,
    "\n    mutation AlbumKindsReorder($ids: [ID!]!) { albumKindsReorder(ids: $ids) { id } }\n": types.AlbumKindsReorderDocument,
    "\n    mutation AlbumKindDelete($id: ID!) { albumKindDelete(id: $id) }\n": types.AlbumKindDeleteDocument,
    "\n    query Credits($kind: CreditKind!) {\n        credits(kind: $kind) { name trackCount spexareId }\n    }\n": types.CreditsDocument,
    "\n    query CreditTracks($kind: CreditKind!, $name: String, $spexareId: ID) {\n        creditTracks(kind: $kind, name: $name, spexareId: $spexareId) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n": types.CreditTracksDocument,
    "\n    query Radio($trackId: ID, $albumId: ID, $limit: Int) {\n        radio(trackId: $trackId, albumId: $albumId, limit: $limit) {\n            id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics lyricsSynced\n            fileMissing spexipediaUrl numberTitle\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n": types.RadioDocument,
    "\n    mutation TrackDelete($id: ID!) { trackDelete(id: $id) }\n": types.TrackDeleteDocument,
    "\n    query CreditSpexare($id: ID!) {\n        creditSpexare(id: $id) { id name }\n    }\n": types.CreditSpexareDocument,
    "\n    query SpexareSearch($q: String!) {\n        spexareSearch(q: $q) { id name }\n    }\n": types.SpexareSearchDocument,
    "\n    fragment ScoreSyncFields on ScoreSync {\n        fileId method status quality error stale updatedAt version\n        points { seconds measure beat }\n        jumps { after to nth }\n    }\n": types.ScoreSyncFieldsFragmentDoc,
    "\n    query TrackStudio($id: ID!) {\n        track(id: $id) {\n            id\n            sheetMusic {\n                arrangementId archiveUrl\n                versions {\n                    id label arranger recommended key tempo\n                    files { id title name extension contentType size pages roleSv roleEn instrumentsSv instrumentsEn desk kind }\n                }\n            }\n            scoreSyncs { ...ScoreSyncFields }\n            singers { label name }\n        }\n    }\n": types.TrackStudioDocument,
    "\n    query LyricsEditor($id: ID!, $points: Int!) {\n        track(id: $id) {\n            id albumId albumTitle title discNumber trackNumber durationMs lyrics lyricsSynced fileMissing\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n            waveform(points: $points)\n        }\n    }\n": types.LyricsEditorDocument,
    "\n    mutation TrackLyricsUpdate($id: ID!, $lyrics: String, $synced: Boolean!, $baseRevisionId: ID) {\n        trackLyricsUpdate(id: $id, lyrics: $lyrics, synced: $synced, baseRevisionId: $baseRevisionId) {\n            id lyrics lyricsSynced\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n        }\n    }\n": types.TrackLyricsUpdateDocument,
    "\n    mutation TrackLyricsRestore($id: ID!, $revisionId: ID!) {\n        trackLyricsRestore(id: $id, revisionId: $revisionId) {\n            id lyrics lyricsSynced\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n        }\n    }\n": types.TrackLyricsRestoreDocument,
    "\n    mutation ScoreSyncSave($trackId: ID!, $fileId: ID!, $input: ScoreSyncInput!, $version: Float) {\n        scoreSyncSave(trackId: $trackId, fileId: $fileId, input: $input, version: $version) { ...ScoreSyncFields }\n    }\n": types.ScoreSyncSaveDocument,
    "\n    mutation ScoreSyncDelete($trackId: ID!, $fileId: ID!) {\n        scoreSyncDelete(trackId: $trackId, fileId: $fileId)\n    }\n": types.ScoreSyncDeleteDocument,
    "\n    mutation ScoreAlign($trackId: ID!, $fileId: ID!) {\n        scoreAlign(trackId: $trackId, fileId: $fileId) { ...ScoreSyncFields }\n    }\n": types.ScoreAlignDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Apps {\n        me { username displayName }\n        appLoginLockedUntil\n        appPasswords { id name createdAt lastUsedAt expiresAt expired }\n        apiKeys { id name createdAt lastUsedAt }\n        settings { appPasswordExpiryMonths }\n    }\n"): (typeof documents)["\n    query Apps {\n        me { username displayName }\n        appLoginLockedUntil\n        appPasswords { id name createdAt lastUsedAt expiresAt expired }\n        apiKeys { id name createdAt lastUsedAt }\n        settings { appPasswordExpiryMonths }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AppPasswordCreate($name: String!) {\n        appPasswordCreate(name: $name) { password username appPassword { id name } }\n    }\n"): (typeof documents)["\n    mutation AppPasswordCreate($name: String!) {\n        appPasswordCreate(name: $name) { password username appPassword { id name } }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AppPasswordRevoke($id: ID!) { appPasswordRevoke(id: $id) }\n"): (typeof documents)["\n    mutation AppPasswordRevoke($id: ID!) { appPasswordRevoke(id: $id) }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation ApiKeyCreate($name: String!) { apiKeyCreate(name: $name) { key apiKey { id name } } }\n"): (typeof documents)["\n    mutation ApiKeyCreate($name: String!) { apiKeyCreate(name: $name) { key apiKey { id name } } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation ApiKeyRevoke($id: ID!) { apiKeyRevoke(id: $id) }\n"): (typeof documents)["\n    mutation ApiKeyRevoke($id: ID!) { apiKeyRevoke(id: $id) }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Users {\n        users { id username displayName lastSeenAt appPasswordCount apiKeyCount locked }\n    }\n"): (typeof documents)["\n    query Users {\n        users { id username displayName lastSeenAt appPasswordCount apiKeyCount locked }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Trash {\n        trash {\n            albums { id title year trashedAt trackCount }\n            tracks { id title albumId albumTitle trashedAt }\n            collections { id title trashedAt albums { id } }\n        }\n    }\n"): (typeof documents)["\n    query Trash {\n        trash {\n            albums { id title year trashedAt trackCount }\n            tracks { id title albumId albumTitle trashedAt }\n            collections { id title trashedAt albums { id } }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query LibraryStatus {\n        libraryStatus {\n            navidromeAvailable scanning scanPending lastScanAt lastScanError trackCount listedTrackCount\n            withoutAudioTrackCount unpublishedTrackCount trashedTrackCount\n        }\n    }\n"): (typeof documents)["\n    query LibraryStatus {\n        libraryStatus {\n            navidromeAvailable scanning scanPending lastScanAt lastScanError trackCount listedTrackCount\n            withoutAudioTrackCount unpublishedTrackCount trashedTrackCount\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query AuditLog($page: Int, $size: Int, $filter: AuditFilter) {\n        auditLog(page: $page, size: $size, filter: $filter) {\n            totalCount page size\n            entries { id at actorId actorName action entityType entityId summary }\n        }\n    }\n"): (typeof documents)["\n    query AuditLog($page: Int, $size: Int, $filter: AuditFilter) {\n        auditLog(page: $page, size: $size, filter: $filter) {\n            totalCount page size\n            entries { id at actorId actorName action entityType entityId summary }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query AuditActors { auditActors { id name } }\n"): (typeof documents)["\n    query AuditActors { auditActors { id name } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Settings { settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes } }\n"): (typeof documents)["\n    query Settings { settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation UserCredentialsRevoke($userId: ID!) { userCredentialsRevoke(userId: $userId) }"): (typeof documents)["mutation UserCredentialsRevoke($userId: ID!) { userCredentialsRevoke(userId: $userId) }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation UserUnlock($userId: ID!) { userUnlock(userId: $userId) }"): (typeof documents)["mutation UserUnlock($userId: ID!) { userUnlock(userId: $userId) }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation TrashEmpty { trashEmpty }"): (typeof documents)["mutation TrashEmpty { trashEmpty }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation LibraryRescan { libraryRescan }"): (typeof documents)["mutation LibraryRescan { libraryRescan }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation SettingsUpdate($input: SettingsInput!) { settingsUpdate(input: $input) { welcomeSv } }\n"): (typeof documents)["\n    mutation SettingsUpdate($input: SettingsInput!) { settingsUpdate(input: $input) { welcomeSv } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query MaintenanceJobs { maintenanceJobs { job schedule running lastStartedAt lastFinishedAt lastSucceeded } }\n"): (typeof documents)["\n    query MaintenanceJobs { maintenanceJobs { job schedule running lastStartedAt lastFinishedAt lastSucceeded } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation MaintenanceJobRun($job: MaintenanceJob!) { maintenanceJobRun(job: $job) }"): (typeof documents)["mutation MaintenanceJobRun($job: MaintenanceJob!) { maintenanceJobRun(job: $job) }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query SpexipediaSync { spexipediaSync { lastPulledAt lastSuccess lastError skipped { sequence kind id change error skippedAt } } }\n"): (typeof documents)["\n    query SpexipediaSync { spexipediaSync { lastPulledAt lastSuccess lastError skipped { sequence kind id change error skippedAt } } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment KindFields on AlbumKind { id nameSv nameEn isDefault }\n"): (typeof documents)["\n    fragment KindFields on AlbumKind { id nameSv nameEn isDefault }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Me {\n        me { username displayName roles spexflixUser archiveUser }\n        settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes }\n    }\n"): (typeof documents)["\n    query Me {\n        me { username displayName roles spexflixUser archiveUser }\n        settings { welcomeSv welcomeEn appPasswordExpiryMonths lockoutAttempts lockoutMinutes }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Home {\n        recentAlbums(limit: 12) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        topAlbums(by: RATED, limit: 6) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        categories { id name albumCount }\n        years\n        albums {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        albumKinds { ...KindFields albumCount }\n        thisDayAlbums {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        numberKinds {\n            id nameSv nameEn trackCount\n            tracks(limit: 16) {\n                id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics\n                lyricsSynced fileMissing spexipediaUrl numberTitle\n                replayGain { trackGain trackPeak albumGain albumPeak }\n            }\n        }\n    }\n"): (typeof documents)["\n    query Home {\n        recentAlbums(limit: 12) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        topAlbums(by: RATED, limit: 6) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        categories { id name albumCount }\n        years\n        albums {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        albumKinds { ...KindFields albumCount }\n        thisDayAlbums {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        numberKinds {\n            id nameSv nameEn trackCount\n            tracks(limit: 16) {\n                id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics\n                lyricsSynced fileMissing spexipediaUrl numberTitle\n                replayGain { trackGain trackPeak albumGain albumPeak }\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Top($by: TopBy!, $filter: AlbumFilter, $limit: Int) {\n        topAlbums(by: $by, filter: $filter, limit: $limit) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount likeCount totalPlays\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        topTracks(by: $by, filter: $filter, limit: $limit) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount likeCount totalPlays\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n        categories { id name albumCount }\n        years\n    }\n"): (typeof documents)["\n    query Top($by: TopBy!, $filter: AlbumFilter, $limit: Int) {\n        topAlbums(by: $by, filter: $filter, limit: $limit) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs averageRating ratingCount likeCount totalPlays\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        topTracks(by: $by, filter: $filter, limit: $limit) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount likeCount totalPlays\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n        categories { id name albumCount }\n        years\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Albums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        categories { id name albumCount }\n        years\n        albumKinds { ...KindFields albumCount }\n    }\n"): (typeof documents)["\n    query Albums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n        categories { id name albumCount }\n        years\n        albumKinds { ...KindFields albumCount }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query SpexAlbums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n    }\n"): (typeof documents)["\n    query SpexAlbums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query EditableAlbums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year catalogueNumber kind { id nameSv nameEn } published trackCount audioTrackCount\n        }\n    }\n"): (typeof documents)["\n    query EditableAlbums($filter: AlbumFilter) {\n        albums(filter: $filter) {\n            id title year catalogueNumber kind { id nameSv nameEn } published trackCount audioTrackCount\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Album($id: ID!) {\n        album(id: $id) {\n            id title year kind { ...KindFields } description hasCover published publishedAt trashedAt navidromeId trackCount durationMs\n            averageRating ratingCount likeCount totalPlays\n            catalogueNumber medium { id nameSv nameEn } released recorded conductor hasBackCover\n            createdAt lastModifiedAt\n            spex { id title year revival parentId familyId categoryId categoryName }\n            collections { id title }\n            tracks {\n                id albumId albumTitle discNumber trackNumber side title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing averageRating ratingCount\n                numberId numberTitle spexipediaUrl numberKind { id nameSv nameEn }\n                hasAudio creditsFromNumber credits { kindId kindNameSv kindNameEn name }\n                replayGain { trackGain trackPeak albumGain albumPeak }\n                videoLinks { videoId videoTitle chapterTitle startSeconds }\n                sheetMusic { archiveUrl }\n            }\n        }\n    }\n"): (typeof documents)["\n    query Album($id: ID!) {\n        album(id: $id) {\n            id title year kind { ...KindFields } description hasCover published publishedAt trashedAt navidromeId trackCount durationMs\n            averageRating ratingCount likeCount totalPlays\n            catalogueNumber medium { id nameSv nameEn } released recorded conductor hasBackCover\n            createdAt lastModifiedAt\n            spex { id title year revival parentId familyId categoryId categoryName }\n            collections { id title }\n            tracks {\n                id albumId albumTitle discNumber trackNumber side title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing averageRating ratingCount\n                numberId numberTitle spexipediaUrl numberKind { id nameSv nameEn }\n                hasAudio creditsFromNumber credits { kindId kindNameSv kindNameEn name }\n                replayGain { trackGain trackPeak albumGain albumPeak }\n                videoLinks { videoId videoTitle chapterTitle startSeconds }\n                sheetMusic { archiveUrl }\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Search($q: String!) {\n        search(q: $q) {\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n            tracks {\n                id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount\n                replayGain { trackGain trackPeak albumGain albumPeak }\n            }\n        }\n    }\n"): (typeof documents)["\n    query Search($q: String!) {\n        search(q: $q) {\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n            tracks {\n                id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n                lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount\n                replayGain { trackGain trackPeak albumGain albumPeak }\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Collections {\n        collections {\n            id title description createdAt lastModifiedAt\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n        }\n    }\n"): (typeof documents)["\n    query Collections {\n        collections {\n            id title description createdAt lastModifiedAt\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Collection($id: ID!) {\n        collection(id: $id) {\n            id title description createdAt lastModifiedAt\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n        }\n    }\n"): (typeof documents)["\n    query Collection($id: ID!) {\n        collection(id: $id) {\n            id title description createdAt lastModifiedAt\n            albums {\n                id title year kind { ...KindFields } hasCover published trackCount durationMs averageRating ratingCount\n                spex { id title year revival parentId familyId categoryId categoryName }\n            }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CollectionCreate($input: CollectionInput!) { collectionCreate(input: $input) { id } }"): (typeof documents)["mutation CollectionCreate($input: CollectionInput!) { collectionCreate(input: $input) { id } }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CollectionUpdate($id: ID!, $input: CollectionInput!) { collectionUpdate(id: $id, input: $input) { id } }"): (typeof documents)["mutation CollectionUpdate($id: ID!, $input: CollectionInput!) { collectionUpdate(id: $id, input: $input) { id } }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation CollectionsMerge($targetId: ID!, $sourceIds: [ID!]!) {\n        collectionsMerge(targetId: $targetId, sourceIds: $sourceIds) { collection { id } added trashed }\n    }\n"): (typeof documents)["\n    mutation CollectionsMerge($targetId: ID!, $sourceIds: [ID!]!) {\n        collectionsMerge(targetId: $targetId, sourceIds: $sourceIds) { collection { id } added trashed }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation CollectionSplit($id: ID!, $albumIds: [ID!]!, $title: String!) {\n        collectionSplit(id: $id, albumIds: $albumIds, title: $title) { id }\n    }\n"): (typeof documents)["\n    mutation CollectionSplit($id: ID!, $albumIds: [ID!]!, $title: String!) {\n        collectionSplit(id: $id, albumIds: $albumIds, title: $title) { id }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CollectionTrash($id: ID!) { collectionTrash(id: $id) { id } }"): (typeof documents)["mutation CollectionTrash($id: ID!) { collectionTrash(id: $id) { id } }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CollectionRestore($id: ID!) { collectionRestore(id: $id) { id } }"): (typeof documents)["mutation CollectionRestore($id: ID!) { collectionRestore(id: $id) { id } }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CollectionDelete($id: ID!) { collectionDelete(id: $id) }"): (typeof documents)["mutation CollectionDelete($id: ID!) { collectionDelete(id: $id) }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query AlbumMedia {\n        albumMedia { id nameSv nameEn position albumCount }\n    }\n"): (typeof documents)["\n    query AlbumMedia {\n        albumMedia { id nameSv nameEn position albumCount }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumMediumCreate($input: AlbumMediumInput!) { albumMediumCreate(input: $input) { id } }\n"): (typeof documents)["\n    mutation AlbumMediumCreate($input: AlbumMediumInput!) { albumMediumCreate(input: $input) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumMediumUpdate($id: ID!, $input: AlbumMediumInput!) { albumMediumUpdate(id: $id, input: $input) { id } }\n"): (typeof documents)["\n    mutation AlbumMediumUpdate($id: ID!, $input: AlbumMediumInput!) { albumMediumUpdate(id: $id, input: $input) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumMediaReorder($ids: [ID!]!) { albumMediaReorder(ids: $ids) { id } }\n"): (typeof documents)["\n    mutation AlbumMediaReorder($ids: [ID!]!) { albumMediaReorder(ids: $ids) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumMediumDelete($id: ID!) { albumMediumDelete(id: $id) }\n"): (typeof documents)["\n    mutation AlbumMediumDelete($id: ID!) { albumMediumDelete(id: $id) }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackAdd($albumId: ID!, $input: TrackInput!) { trackAdd(albumId: $albumId, input: $input) { id } }\n"): (typeof documents)["\n    mutation TrackAdd($albumId: ID!, $input: TrackInput!) { trackAdd(albumId: $albumId, input: $input) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumBackCoverRemove($id: ID!) { albumBackCoverRemove(id: $id) { id } }\n"): (typeof documents)["\n    mutation AlbumBackCoverRemove($id: ID!) { albumBackCoverRemove(id: $id) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query AlbumKinds {\n        albumKinds { ...KindFields position albumCount }\n    }\n"): (typeof documents)["\n    query AlbumKinds {\n        albumKinds { ...KindFields position albumCount }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query AlbumsByNavidromeIds($ids: [String!]!) {\n        albumsByNavidromeIds(ids: $ids) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs navidromeId averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n    }\n"): (typeof documents)["\n    query AlbumsByNavidromeIds($ids: [String!]!) {\n        albumsByNavidromeIds(ids: $ids) {\n            id title year kind { ...KindFields } hasCover trackCount durationMs navidromeId averageRating ratingCount\n            spex { id title year revival parentId familyId categoryId categoryName }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query SpexSearch($q: String!) {\n        spexSearch(q: $q) { id title year revival parentId categoryName }\n    }\n"): (typeof documents)["\n    query SpexSearch($q: String!) {\n        spexSearch(q: $q) { id title year revival parentId categoryName }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query SpexNumbers($spexId: ID!) {\n        spexNumbers(spexId: $spexId) { id spexId act position title }\n    }\n"): (typeof documents)["\n    query SpexNumbers($spexId: ID!) {\n        spexNumbers(spexId: $spexId) { id spexId act position title }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackSetNumber($id: ID!, $numberId: ID) { trackSetNumber(id: $id, numberId: $numberId) { id } }\n"): (typeof documents)["\n    mutation TrackSetNumber($id: ID!, $numberId: ID) { trackSetNumber(id: $id, numberId: $numberId) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query TracksByNavidromeIds($ids: [String!]!) {\n        tracksByNavidromeIds(ids: $ids) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n"): (typeof documents)["\n    query TracksByNavidromeIds($ids: [String!]!) {\n        tracksByNavidromeIds(ids: $ids) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced format fileSize durationMs bitrate published listed trashedAt navidromeId fileMissing hasAudio averageRating ratingCount\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumsMerge($targetId: ID!, $sourceIds: [ID!]!) {\n        albumsMerge(targetId: $targetId, sourceIds: $sourceIds) { album { id } moved folded trashed }\n    }\n"): (typeof documents)["\n    mutation AlbumsMerge($targetId: ID!, $sourceIds: [ID!]!) {\n        albumsMerge(targetId: $targetId, sourceIds: $sourceIds) { album { id } moved folded trashed }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumSplit($id: ID!, $trackIds: [ID!]!, $title: String!, $kindId: ID) {\n        albumSplit(id: $id, trackIds: $trackIds, title: $title, kindId: $kindId) { id }\n    }\n"): (typeof documents)["\n    mutation AlbumSplit($id: ID!, $trackIds: [ID!]!, $title: String!, $kindId: ID) {\n        albumSplit(id: $id, trackIds: $trackIds, title: $title, kindId: $kindId) { id }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumCreate($input: AlbumInput!) { albumCreate(input: $input) { id } }\n"): (typeof documents)["\n    mutation AlbumCreate($input: AlbumInput!) { albumCreate(input: $input) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumUpdate($id: ID!, $input: AlbumInput!) { albumUpdate(id: $id, input: $input) { id } }\n"): (typeof documents)["\n    mutation AlbumUpdate($id: ID!, $input: AlbumInput!) { albumUpdate(id: $id, input: $input) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumPublish($id: ID!, $published: Boolean!) { albumPublish(id: $id, published: $published) { id published } }\n"): (typeof documents)["\n    mutation AlbumPublish($id: ID!, $published: Boolean!) { albumPublish(id: $id, published: $published) { id published } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumTrash($id: ID!) { albumTrash(id: $id) { id } }\n"): (typeof documents)["\n    mutation AlbumTrash($id: ID!) { albumTrash(id: $id) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumRestore($id: ID!) { albumRestore(id: $id) { id } }\n"): (typeof documents)["\n    mutation AlbumRestore($id: ID!) { albumRestore(id: $id) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumDelete($id: ID!) { albumDelete(id: $id) }\n"): (typeof documents)["\n    mutation AlbumDelete($id: ID!) { albumDelete(id: $id) }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumCoverRemove($id: ID!) { albumCoverRemove(id: $id) { id hasCover } }\n"): (typeof documents)["\n    mutation AlbumCoverRemove($id: ID!) { albumCoverRemove(id: $id) { id hasCover } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TracksReorder($albumId: ID!, $trackIds: [ID!]!) { tracksReorder(albumId: $albumId, trackIds: $trackIds) { id } }\n"): (typeof documents)["\n    mutation TracksReorder($albumId: ID!, $trackIds: [ID!]!) { tracksReorder(albumId: $albumId, trackIds: $trackIds) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackCreate($albumId: ID!, $uploadId: String!) { trackCreate(albumId: $albumId, uploadId: $uploadId) { id title } }\n"): (typeof documents)["\n    mutation TrackCreate($albumId: ID!, $uploadId: String!) { trackCreate(albumId: $albumId, uploadId: $uploadId) { id title } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackUpdate($id: ID!, $input: TrackInput!) { trackUpdate(id: $id, input: $input) { id } }\n"): (typeof documents)["\n    mutation TrackUpdate($id: ID!, $input: TrackInput!) { trackUpdate(id: $id, input: $input) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackReplaceAudio($id: ID!, $uploadId: String!) { trackReplaceAudio(id: $id, uploadId: $uploadId) { id } }\n"): (typeof documents)["\n    mutation TrackReplaceAudio($id: ID!, $uploadId: String!) { trackReplaceAudio(id: $id, uploadId: $uploadId) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackPublish($id: ID!, $published: Boolean!) { trackPublish(id: $id, published: $published) { id published } }\n"): (typeof documents)["\n    mutation TrackPublish($id: ID!, $published: Boolean!) { trackPublish(id: $id, published: $published) { id published } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Unpublished {\n        albums(filter: { includeUnpublished: true }) {\n            id title year published trackCount kind { ...KindFields } spex { id categoryName } tracks { id hasAudio }\n        }\n        unpublishedTracks { id albumId albumTitle discNumber trackNumber side title hasAudio }\n    }\n"): (typeof documents)["\n    query Unpublished {\n        albums(filter: { includeUnpublished: true }) {\n            id title year published trackCount kind { ...KindFields } spex { id categoryName } tracks { id hasAudio }\n        }\n        unpublishedTracks { id albumId albumTitle discNumber trackNumber side title hasAudio }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumsPublish($ids: [ID!]) { albumsPublish(ids: $ids) }\n"): (typeof documents)["\n    mutation AlbumsPublish($ids: [ID!]) { albumsPublish(ids: $ids) }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TracksPublish($ids: [ID!]) { tracksPublish(ids: $ids) }\n"): (typeof documents)["\n    mutation TracksPublish($ids: [ID!]) { tracksPublish(ids: $ids) }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackTrash($id: ID!) { trackTrash(id: $id) { id } }\n"): (typeof documents)["\n    mutation TrackTrash($id: ID!) { trackTrash(id: $id) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackRestore($id: ID!) { trackRestore(id: $id) { id } }\n"): (typeof documents)["\n    mutation TrackRestore($id: ID!) { trackRestore(id: $id) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumKindCreate($input: AlbumKindInput!) { albumKindCreate(input: $input) { id } }\n"): (typeof documents)["\n    mutation AlbumKindCreate($input: AlbumKindInput!) { albumKindCreate(input: $input) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumKindUpdate($id: ID!, $input: AlbumKindInput!) { albumKindUpdate(id: $id, input: $input) { id } }\n"): (typeof documents)["\n    mutation AlbumKindUpdate($id: ID!, $input: AlbumKindInput!) { albumKindUpdate(id: $id, input: $input) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumKindsReorder($ids: [ID!]!) { albumKindsReorder(ids: $ids) { id } }\n"): (typeof documents)["\n    mutation AlbumKindsReorder($ids: [ID!]!) { albumKindsReorder(ids: $ids) { id } }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation AlbumKindDelete($id: ID!) { albumKindDelete(id: $id) }\n"): (typeof documents)["\n    mutation AlbumKindDelete($id: ID!) { albumKindDelete(id: $id) }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Credits($kind: CreditKind!) {\n        credits(kind: $kind) { name trackCount spexareId }\n    }\n"): (typeof documents)["\n    query Credits($kind: CreditKind!) {\n        credits(kind: $kind) { name trackCount spexareId }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query CreditTracks($kind: CreditKind!, $name: String, $spexareId: ID) {\n        creditTracks(kind: $kind, name: $name, spexareId: $spexareId) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n"): (typeof documents)["\n    query CreditTracks($kind: CreditKind!, $name: String, $spexareId: ID) {\n        creditTracks(kind: $kind, name: $name, spexareId: $spexareId) {\n            id albumId albumTitle discNumber trackNumber title performers melody lyricsAuthor arranger people { kind name spexareId } lyrics\n            lyricsSynced durationMs listed navidromeId fileMissing hasAudio averageRating ratingCount\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query Radio($trackId: ID, $albumId: ID, $limit: Int) {\n        radio(trackId: $trackId, albumId: $albumId, limit: $limit) {\n            id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics lyricsSynced\n            fileMissing spexipediaUrl numberTitle\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n"): (typeof documents)["\n    query Radio($trackId: ID, $albumId: ID, $limit: Int) {\n        radio(trackId: $trackId, albumId: $albumId, limit: $limit) {\n            id albumId albumTitle title performers melody lyricsAuthor arranger people { kind name spexareId } durationMs navidromeId lyrics lyricsSynced\n            fileMissing spexipediaUrl numberTitle\n            replayGain { trackGain trackPeak albumGain albumPeak }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackDelete($id: ID!) { trackDelete(id: $id) }\n"): (typeof documents)["\n    mutation TrackDelete($id: ID!) { trackDelete(id: $id) }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query CreditSpexare($id: ID!) {\n        creditSpexare(id: $id) { id name }\n    }\n"): (typeof documents)["\n    query CreditSpexare($id: ID!) {\n        creditSpexare(id: $id) { id name }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query SpexareSearch($q: String!) {\n        spexareSearch(q: $q) { id name }\n    }\n"): (typeof documents)["\n    query SpexareSearch($q: String!) {\n        spexareSearch(q: $q) { id name }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment ScoreSyncFields on ScoreSync {\n        fileId method status quality error stale updatedAt version\n        points { seconds measure beat }\n        jumps { after to nth }\n    }\n"): (typeof documents)["\n    fragment ScoreSyncFields on ScoreSync {\n        fileId method status quality error stale updatedAt version\n        points { seconds measure beat }\n        jumps { after to nth }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query TrackStudio($id: ID!) {\n        track(id: $id) {\n            id\n            sheetMusic {\n                arrangementId archiveUrl\n                versions {\n                    id label arranger recommended key tempo\n                    files { id title name extension contentType size pages roleSv roleEn instrumentsSv instrumentsEn desk kind }\n                }\n            }\n            scoreSyncs { ...ScoreSyncFields }\n            singers { label name }\n        }\n    }\n"): (typeof documents)["\n    query TrackStudio($id: ID!) {\n        track(id: $id) {\n            id\n            sheetMusic {\n                arrangementId archiveUrl\n                versions {\n                    id label arranger recommended key tempo\n                    files { id title name extension contentType size pages roleSv roleEn instrumentsSv instrumentsEn desk kind }\n                }\n            }\n            scoreSyncs { ...ScoreSyncFields }\n            singers { label name }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query LyricsEditor($id: ID!, $points: Int!) {\n        track(id: $id) {\n            id albumId albumTitle title discNumber trackNumber durationMs lyrics lyricsSynced fileMissing\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n            waveform(points: $points)\n        }\n    }\n"): (typeof documents)["\n    query LyricsEditor($id: ID!, $points: Int!) {\n        track(id: $id) {\n            id albumId albumTitle title discNumber trackNumber durationMs lyrics lyricsSynced fileMissing\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n            waveform(points: $points)\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackLyricsUpdate($id: ID!, $lyrics: String, $synced: Boolean!, $baseRevisionId: ID) {\n        trackLyricsUpdate(id: $id, lyrics: $lyrics, synced: $synced, baseRevisionId: $baseRevisionId) {\n            id lyrics lyricsSynced\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n        }\n    }\n"): (typeof documents)["\n    mutation TrackLyricsUpdate($id: ID!, $lyrics: String, $synced: Boolean!, $baseRevisionId: ID) {\n        trackLyricsUpdate(id: $id, lyrics: $lyrics, synced: $synced, baseRevisionId: $baseRevisionId) {\n            id lyrics lyricsSynced\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation TrackLyricsRestore($id: ID!, $revisionId: ID!) {\n        trackLyricsRestore(id: $id, revisionId: $revisionId) {\n            id lyrics lyricsSynced\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n        }\n    }\n"): (typeof documents)["\n    mutation TrackLyricsRestore($id: ID!, $revisionId: ID!) {\n        trackLyricsRestore(id: $id, revisionId: $revisionId) {\n            id lyrics lyricsSynced\n            lyricsRevisions { id lyrics synced createdAt createdBy }\n        }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation ScoreSyncSave($trackId: ID!, $fileId: ID!, $input: ScoreSyncInput!, $version: Float) {\n        scoreSyncSave(trackId: $trackId, fileId: $fileId, input: $input, version: $version) { ...ScoreSyncFields }\n    }\n"): (typeof documents)["\n    mutation ScoreSyncSave($trackId: ID!, $fileId: ID!, $input: ScoreSyncInput!, $version: Float) {\n        scoreSyncSave(trackId: $trackId, fileId: $fileId, input: $input, version: $version) { ...ScoreSyncFields }\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation ScoreSyncDelete($trackId: ID!, $fileId: ID!) {\n        scoreSyncDelete(trackId: $trackId, fileId: $fileId)\n    }\n"): (typeof documents)["\n    mutation ScoreSyncDelete($trackId: ID!, $fileId: ID!) {\n        scoreSyncDelete(trackId: $trackId, fileId: $fileId)\n    }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation ScoreAlign($trackId: ID!, $fileId: ID!) {\n        scoreAlign(trackId: $trackId, fileId: $fileId) { ...ScoreSyncFields }\n    }\n"): (typeof documents)["\n    mutation ScoreAlign($trackId: ID!, $fileId: ID!) {\n        scoreAlign(trackId: $trackId, fileId: $fileId) { ...ScoreSyncFields }\n    }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;
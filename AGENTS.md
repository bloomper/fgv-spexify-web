<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Spexify Web — project notes

Next.js 16 App Router + React 19 frontend for Spexify, FGV's music service. It is backed by `fgv-spexify-server`'s
GraphQL API, its plain HTTP endpoints for audio, downloads, covers and tus uploads, and its Subsonic gateway for what
lives in Navidrome per user (stars, playlists, play counts). Stack and setup: `README.md`. Product spec:
`fgv-spexify-spec`. The scaffolding (auth, layout, i18n, shadcn, CI) comes from `fgv-revival-web`; keep the two alike.

## Commands

- `npm run dev` (port 3002) / `build` / `start`
- `npm run lint`, `npm run typecheck` (covers `src/**` only)
- `npm run test` (Vitest), `npm run test:e2e` (Playwright on ports 3102/4102, `e2e/mock-backend.mjs` stands in for the server and Keycloak)
- `npm run gql-codegen` — regenerate `src/gql/` from a sibling `fgv-spexify-server` checkout. Commit the result.

**Don't run `npm run format`**: `.prettierrc` uses 2 spaces and the code base 4.

## Conventions

- `"use client"` ⇔ `*.client.ts(x)`; `import "server-only"` and `"use server"` ⇔ `*.server.ts`. Exceptions:
  `src/auth.ts` and Next.js reserved file names.
- Cache Components is on. A page that fetches at the top needs a `loading.tsx`, and `(app)/layout.tsx` keeps
  `export const instant = false`. The root layout's metadata stays static.
- Cache Components keeps visited pages alive, so a client component that copies a server prop into state (an
  optimistic toggle or rating) uses `useServerState` (`@bloomper/fgv-web-ui/hooks/use-server-state`), never `useState(prop)`,
  which would show the old value when the page is shown again.
- Locale is a cookie (`sv` default); messages in `messages/{sv,en}.json`.
- Auth: Better Auth + Keycloak, stateless. `getSessionContext()` in `src/utils/auth.server.ts` is the single entry
  point; roles come from `resource_access["fgv-spexify"].roles`: `USER` (access), `EDITOR`, `ADMIN`. Gate pages with
  `withPolicyPage(Policies.<area>.require…)`; `Policies` are `app.requireAccess`, `editor.requireEditor`,
  `admin.requireAdmin`. The server enforces every rule anyway.
- No `NEXT_PUBLIC_*` variables: read config on the server at request time and pass it as props.

## Shared FGV UI

The theme, the shadcn components and the application shell come from `@bloomper/fgv-web-ui` (repo
`bloomper/fgv-web-ui`, published to GitHub Packages), shared by all eight FGV web applications:

- `@bloomper/fgv-web-ui/ui/<name>` for every shadcn component (`button`, `sidebar`, `dialog`, …). Don't add a local
  copy with `shadcn add`: the shell and the application must share one `SidebarProvider`, and a change that belongs in
  every application goes into the package.
- `shell/*`: `SiteHeader` (wrapped in `src/components/site-header.client.tsx` with Spexify's own controls),
  `AppSwitcher`, `resolveApplications`, `SidebarBrand`, `NavMain`, `NavSecondary`, the toggles, `DataEmpty`, the
  status pages and the logos.
- **Pages** are a `Page` (`variant="content"` for articles and records, the default for lists and forms) with a
  `PageHeader` first (`title`, `description`, `actions`, `eyebrow`, `badges`), both from `shell/page-header`; a page's
  `loading.tsx` uses the same `Page`.
- **Confirmations** always ask in an alert dialog: `ConfirmButton` (`shell/confirm-button`), or
  `useDialogs().confirm` / `prompt` / `choose` (`shell/dialogs`, `DialogsProvider` in the `(app)` layout) inside a
  handler. Never `window.confirm` or `window.prompt`.
- `src/app/globals.css` imports `tailwindcss` and the package's `styles.css`, then only what is Spexify's own. The brand
  colour on the page background (links, labels, active icons) is `text-link`; `primary` is for fills.
- The favicons in `src/app/` (`icon.svg`, `favicon.ico`, `apple-icon.png`) are Spexify's switcher icon on the brand
  blue, generated in the package (`scripts/app-icons.mjs`).
- The shell's texts live in the package under `FgvUi`; `withFgvMessages` adds them wherever messages are loaded
  (`src/i18n/request.ts`, `src/app/layout.tsx`, `changeLocale` in `src/app/provider.client.tsx`), and
  `FgvShellProvider` there hands the shell `changeLocale` and Umami's `track`.
- What every application does alike is the package's too, never a local copy: `AppProvider` (wrapped in
  `src/app/provider.client.tsx`), `NavUser`, `LogoutButton`, the About, Support and error pages, `FormValidation`,
  `DatePicker`, `FileInput`, `SubmitButton`, `PeriodFilter`, `ChangeLog` (bound to this application's log in
  `src/components/audit/change-log.tsx`), `RunJobButton`, and in `server/` Umami, Gravatar and the login-error
  route. The package's README lists them. Roles, sessions and the GraphQL client are the application's own.
- Installing needs a token, even locally: `.npmrc` reads `NODE_AUTH_TOKEN` (a token with `read:packages`). CI uses
  `GITHUB_TOKEN`, and the image build gets it as the `npm_token` build secret.
- Vitest inlines the package (`server.deps.inline`) so the mocks in the setup file reach it.

## How Spexify works in the web

- **Audio** plays through one `<audio>` element in `PlayerProvider` (`src/components/player/`), which lives in the
  `(app)` layout so playing continues across pages. Its source is `/api/audio/[id]`, a route handler that asks the
  server for a signed, expiring link (`/api/tracks/{id}/audio/link`) with the user's token and redirects to it; the
  downloads do the same. The link is on the API's public address (`MEDIA_ORIGIN`, allowed in the per-request CSP in
  `proxy.ts`), so audio never passes through the web or the CDN in front of it. Never give the browser the token, and
  never stream audio or downloads through the web again. There are two such elements: one plays while the other loads the next track, three seconds into the current
  one, so the next starts at once (nearly gapless; HTML audio leaves a few milliseconds between files). Volume, mute and
  the ReplayGain mode (off, track, album; `gainFactor` only turns down) are kept in `localStorage` (`spexify.player`).
  The queue can be reordered, pruned and cleared. The Media Session API gives lock screen controls. Plays are reported
  to Navidrome (`scrobbleAction`), and counted at once in the track lists (`player.plays`) until Navidrome's own numbers
  include them (`playedSince`).
- **Keyboard shortcuts** (`src/components/player/shortcuts.client.tsx`) work anywhere except where the focused element
  uses the key; `?` lists them.
- **Radio** (`useRadio`, `radioAction`) plays `radio(trackId | albumId)`: tracks that share the melody, original artist,
  performers, authors or spex, or random tracks without a seed (the start page's button, top right). The album page
  calls it "Spela liknande", since it plays other albums too.
- **The two audio elements** are both listened to all the time and only the playing one counts (`listen` in
  `PlayerProvider`): the next track starts in the other element before React renders again, so a listener attached
  only to the active element misses its `play` event and its `durationchange`.
- **Collections** (`/collections`, edited under `/manage/collections`) hold albums in an order of their own, like
  Spexflix's collections of videos; the album page links to the ones it is in. Their page merges others into one and
  splits one (`RestructureCollection`, as in Spexflix). One that was merged away or removed goes to the trash, where
  editors restore it and ADMIN deletes it. The form starts over when the server sends other albums, or saving it would
  undo a merge.
- **Song lists from many albums** (`TrackList` with `showAlbum`: liked, playlists, search, credits, the top list) show
  the album's cover instead of the track number, which only means something on the album page; `ranked` numbers the
  rows and `stats` (by track id) shows what a top list ranks by. A track's "…" menu lists five playlists, most
  recently changed first, and offers the rest through `useDialogs().choose`, which can be searched.
- **Context menu and dragging**: `TrackList` puts the same items in the "…" menu and in `ContextMenu`
  (`src/components/context-menu.client.tsx`, Base UI's, since the shared package has none), which opens on right click
  or a long press. Dragging is native HTML drag and drop, in `src/components/player/drag.client.ts`, and off on touch
  screens (`useCanDrag`): a row dragged from a list shows the `DropTray` (the queue and the user's own playlists; not on
  one's own playlist, whose rows it would cover), the player takes it too (`BottomDock`), and `useDragReorder` moves
  rows in the queue and in one's own playlist. Everything dragging does is also in a menu or a button; keep it so.
- **Credits** (`/credits/[kind]/[name]`) list the tracks of a performer, melody, original artist (the parentheses after
  the melody), lyricist or arranger. A track's `people` are its performers, lyrics authors and arrangers: spexare by
  id, shown by Spexregister's name (`CreditName`), others by name; `personHref` leads to
  `/credits/[kind]/spexare/[id]` or `/credits/[kind]/[name]`. A spexare's page links to them in Spexregister for users
  the switcher offers Spexregister (`spexregisterSpexareUrl`). Editors pick people with `PeoplePicker`
  (`searchSpexareAction`); a name typed and left is added as written. `splitCredits` remains for the joined names of a
  track that comes without people. In the mock backend Spexregister has Bertil ”Basen” Basson and Cecilia Ceder.
- **Covers** come from `/api/cover/[id]` (the album's cover, else the spex poster, else 404 and `CoverImage`'s
  placeholder). Never `next/image`, whose optimizer has no session.
- **Downloads**: `/api/download/track/[id]` and `/api/download/album/[id]` (a zip streamed by the server).
- **Uploads** use tus through `/api/uploads/[[...path]]`, which forwards to the server with the token; `uploadFile` in
  `src/components/upload/tus.client.ts` resolves with the upload id, which `trackCreate` or `trackReplaceAudio` turns
  into a track. Chunks are 50 MB, below Cloudflare's request limit, and `proxyClientMaxBodySize` is 55 MB.
- **Likes (stars), ratings, playlists, plays and the play queue** live in Navidrome per user and are reached through the server's Subsonic gateway
  (`src/lib/subsonic.server.ts`) with the user's token. They work only for published tracks, which have a
  `navidromeId`; `tracksByNavidromeIds` and `albumsByNavidromeIds` map Navidrome's songs and albums back. Play counts
  and when last played come from `getAlbum`, `getStarred2` and `getPlaylist` (`toRows(tracks, plays)`); the start
  page's "recently played", "most played" and "highest rated" rows from `getAlbumList2` (`getPlayedAlbums`). Songs and
  albums are starred and rated (`setRating`, 1–5, 0 removes) with their Navidrome ids. The UI calls a star a like
  ("Gilla", a heart, the page "Gillat" at `/starred`) so that stars only mean ratings. Playlists are renamed, described,
  made public (`updatePlaylist`) and reordered (`createPlaylist` with the playlist's id); others' public playlists are
  `readonly` and only played. All of it falls back to nothing when Navidrome is unavailable.
- **Everyone's ratings, likes and plays**: Navidrome keeps them per user, so the server mirrors what passes through its
  gateway (and copies Navidrome's state nightly, `LISTENING_SYNC`). `Track`/`Album` carry `averageRating`,
  `ratingCount`, `likeCount` and `totalPlays`; `AverageRating` (`src/components/rating.client.tsx`) shows them as a
  star and the average. A track row has the user's own stars (`RatingInput`) beside everyone's average; the "…" menu
  rates only on phones. Show ratings as stars, never as text. `/top` (Topplistan) lists `topTracks`/`topAlbums` by
  `RATED` (weighted average), `LIKED` or `PLAYED`, per category and decade; rows whose own rating is not known
  (`rating: undefined`) show the average alone. What it ranks by is underlined tabs (`LinkTabs`), songs or albums a
  switch (`LinkSegments`, `src/components/link-tabs.tsx`, the same file as Spexflix's), and categories and decades
  chips. `/albums` takes `category`, `decade` (e.g. 1970) or `year`, `liked=1`
  and `sort` (`SortSelect`).
- **The start page** is shelves that scroll sideways (`Shelf`, `ShelfItem` in `src/components/shelf.tsx`, `AlbumCard`
  with a play button on the cover): greeting and categories, then recently played (all of it on `/recent`), most
  played, recently published, _this day_ (`thisDayAlbums`: albums of spex that premiered on today's date), one shelf
  per decade and per album kind that is not the default (from `albums` and `albumKinds`, grouped by `byDecade` and
  `byKind`), one per number kind (`numberKinds` with their tracks, `TrackShelfItems`), radio (`RadioShelfItems`:
  random, then from albums the user played), liked, highest rated and the top list. Kinds are data from the API,
  never lists in the web: a new kind gives a new shelf. Texts that can be long wrap with `text-pretty` up to
  `max-w-4xl`, not `max-w-prose`.
- **The album page** has a header with the cover over the spex poster, blurred (`AlbumBackdrop`, `/api/poster/[id]`,
  the cover when there is no poster), the kind, title, year, category, length and round play, shuffle and radio
  buttons. A track shows its number kind (`NumberKindIcon`: the kind's initial in a colour from its id, since
  Spexipedia's kinds have no icons); its menu plays it next (`player.playNext`) or last and goes to its melody,
  performers, Spexipedia and Spexflix.
- **The play queue** is shared with the user's apps through `savePlayQueue`/`getPlayQueue`: `PlayerProvider` saves it
  when it changes, on pause and every 30 s while playing, and an empty player takes it up again, paused, on the first
  page load. It saves nothing before the saved queue was read.
- **Spex**: an album is about a list of spex, the main one first (poster, category, default title and year), or none,
  which the editor marks explicitly (`SpexPicker` in `src/components/spex/`). Each spex has a `familyId`, its original's
  id for a revival; `/albums?spex=<familyId>` and the album page's "more from the same spex" list an original with its
  revivals, and `spexSearch` returns revivals right after their original, which the picker indents.
- **Album kinds** are configured by admins (`/admin/kinds`) and come from `albumKinds`; show them with
  `kindName(kind, locale)`. The first kind is the default and is not shown as a badge (`kind.isDefault`).
- **The bottom of the page** is `BottomDock` (`src/components/bottom-dock.client.tsx`): the player and, on phones,
  `MobileTabBar` (home, search, albums, liked, playlists; the rest is in the header's menu). It sets `--player-height`
  on `<html>` to its height; the page and the sidebar (with the account menu and logout at its bottom) end above it.
  The player (`PlayerBar`) is a bar with the controls in the middle on larger screens and a mini player on phones
  (`useIsMobile`); both open `NowPlaying`, the full-screen player with the cover, synchronised lyrics that follow the
  line and seek when tapped (`LyricsView`), the queue (`QueueList`) and a panel about the number.
- **Dialogs**: never `window.confirm`, `window.prompt` or `window.alert`. Ask with `useDialogs()` (`confirm` and
  `prompt`, from `DialogsProvider` in `@bloomper/fgv-web-ui/shell/dialogs`, which the `(app)` layout mounts). The e2e
  fixture `noNativeDialogs` fails any test that opens a native dialog; answer the app's own with
  `answerDialog`, which finds both the alert dialog of a confirmation and the plain one of a prompt.
- **App passwords and API keys** (`/apps`) are shown once, right after they are created. A user locked out of the apps
  by failed logins is told so there, and until when (`appLoginLockedUntil`).
- **The change log** (`ChangeLog` in `src/components/audit/change-log.tsx`) filters by kind, event, person (ADMIN),
  period and text through the address, links each change to its record, and `RecordHistory` shows an album's latest
  changes on its edit page. Record kinds and their pages are in `src/app/(app)/manage/audit/links.ts`.
- **Editors** work under `/manage` (albums, publishing, the trash, the change log), **admins** under `/admin` (the music
  server, users, settings). New albums start unpublished; publishing an album or a track puts it into Navidrome.
  `/manage/publish` (`BulkPublish`) publishes many at once after a migration: the unpublished albums and the tracks that
  wait in published albums (`unpublishedTracks`), through `albumsPublish`/`tracksPublish` (null ids: all of them).
  The album editor splits an album and merges others into it (`RestructureAlbum`): the merge dialog suggests the
  albums about the same spex and searches any other by title, catalogue number or spex (`albums(filter: {q})`), with
  each album's catalogue number and how many of its tracks have audio (`audioTrackCount`).
- **Links to Spexflix** (`Track.videoLinks`) are shown only when `me.spexflixUser` and `SPEXFLIX_WEB_URL` are set.
- **Sheet music** comes from Spexarkivet through the server (`Track.sheetMusic`, files at `/api/sheet-music/[trackId]/[fileId]`,
  which streams them from the server, as they are small and pdf.js and the score reader fetch them same-origin). Now
  playing's _Notes_ tab (`src/components/sheet/`) loads it lazily per track with `useTrackStudio` (sheet music, score
  sync maps, singers). PDFs are drawn by pdf.js (`PdfReader`), MusicXML by OpenSheetMusicDisplay (`ScoreView`), both
  loaded on demand. The cursor follows the recording through a sync map (`Track.scoreSyncs`, points of seconds,
  measure and beat; `src/lib/score/timeline.ts` maps recording time to score time) or the notes played by
  `ScoreSynth` (Web Audio oscillators, no sound font). `player.position()` reads the audio element every frame.
  Editors with access to Spexarkivet tap the measures in or ask for an automatic alignment there.
- **Lyrics** are timed on `/manage/tracks/[id]/lyrics` (linked from the album editor's track menu): tap once per line
  while the page's own `<audio>` plays, nudge, see the waveform (`Track.waveform`), save as LRC; every saved version is
  kept (`Track.lyricsRevisions`) and can be restored. `LyricsView` shows singer labels (`Ph:`) as the characters' names
  from `Track.singers` (`singerOf`); lines whose label the server did not resolve keep their text.

## Look

The look is FGV's, the same as Spexregister's and Nyuppsättning's, dark by default: `Logo`, `LogoText` and `LogoHome` from
`@bloomper/fgv-web-ui/shell/`, and the colours in `@bloomper/fgv-web-ui/styles.css`. Don't give the application a logo or colours of its own; its
favicons (`src/app/icon.svg`, `favicon.ico`, `apple-icon.png`) are its switcher icon on the brand blue, from the package.

## Consent and visitor statistics

The cookie banner is c15t (`@bloomper/fgv-web-ui/shell/consent-manager`) in offline mode with only the `necessary`
category, as in `fgv-revival-web`: the application sets only strictly necessary cookies, and Umami sets none.

Umami, self-hosted in `fgv-infra-deploy`, is reached server-side at `UMAMI_URL`. Browsers never talk to it:
`src/app/stats/` serves the tracker as `/stats/script.js` and forwards `/stats/api/send` with the browser's IP and
user agent. `@bloomper/fgv-web-ui/server/umami` renders nothing unless `UMAMI_URL` and `UMAMI_WEBSITE_ID` are both set, and
drops query strings.

Custom events go through `track()` (`@bloomper/fgv-web-ui/shell/track`; import it as `trackEvent` where `track` is a variable), a
no-op when the tracker isn't loaded. Event data is enum values, counts and booleans only — never names, emails, ids or
typed text. Events: `album-create` (`defaultKind`), `track-upload`, `album-publish` (`published`), `track-star` (`starred`), `track-rate` (`rating`), `album-star` (`starred`), `album-rate` (`rating`), `playlist-add`
(`created`), `radio-start` (`seed`), `collection-create` (`albums`), `app-password-create`, `api-key-create`, `language-change` and `theme-change`, and through
`data-umami-event` on the links `track-download` and `album-download`.

## Application switcher

The title in the header (`AppSwitcher` from `@bloomper/fgv-web-ui/shell/app-switcher`) opens a menu of the FGV
applications, in the same order in every application: Medlemskap, Spexipedia, Spexregister, Nyuppsättning, Spexflix,
Spexify, Spexgram and Spexarkiv. `getApplications()` (`src/utils/applications.server.ts`) lists the current one and
each other one whose `USER` role is in the access token and whose address is set (`SPEXREGISTER_WEB_URL`,
`REVIVAL_WEB_URL`, `SPEXFLIX_WEB_URL`, `SPEXIFY_WEB_URL`, `SPEXGRAM_WEB_URL`, `SPEXIPEDIA_WEB_URL`,
`ARCHIVE_WEB_URL`). The role is there because fgv-keycloak maps every web
client to the other web clients' `USER` role; a realm imported before that needs fgv-infra-deploy's
`bin/configure-keycloak.sh`. With no other application to offer, the title is plain text. The list, the
component and their tests live in the package; each application only passes its own id in `applications.server.ts`.

## Testing

- E2E specs per area (listening/watching, editing, uploads, trash and change log, admin, errors, language). The mock
  backend keeps state per test (reset automatically) and implements tus; the `mock` fixture switches it: `spexregister(up)`, `navidrome(up)`, `plays({navidromeId: {playCount, played}})`, `playQueue(queue)`, `appLock(until)`, `failNext(operation, classification)` and `state()`.
  `state()` lets a spec check what the web sent.
- Call `hydrated(page, selector)` before `setInputFiles`: a file chosen before React hydrates the input is lost.
- Unit tests in `__tests__/` beside the code. E2E specs in `e2e/`, one per area, with personas `admin`, `editor`,
  `listener` and `noaccess` in the mock backend. All test data is fictitious.
- Cache Components keeps visited routes mounted but hidden, so prefer role queries, and use `{exact: true}` for labels
  that are part of others (e.g. "Namn" in "Användarnamn").

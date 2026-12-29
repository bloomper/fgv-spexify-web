import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TrackList, type TrackRow } from "@/components/album/track-list.client";
import { DialogsProvider } from "@bloomper/fgv-web-ui/shell/dialogs";

const player = vi.hoisted(() => ({
  current: null as null | { id: string },
  playing: false,
  playQueue: vi.fn(),
  toggle: vi.fn(),
  enqueue: vi.fn(),
  playNext: vi.fn(),
  plays: {} as Record<string, { count: number; at: string }>,
}));
const radio = vi.hoisted(() => ({ start: vi.fn(), pending: false }));
const actions = vi.hoisted(() => ({
  starAction: vi.fn(),
  addToPlaylistAction: vi.fn(),
  removeFromPlaylistAction: vi.fn(),
  rateAction: vi.fn(),
  reorderPlaylistAction: vi.fn(),
}));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));

vi.mock("@/components/player/player-provider.client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/player/player-provider.client")>()),
  usePlayer: () => player,
}));
vi.mock("@/components/player/radio.client", () => ({ useRadio: () => radio }));
vi.mock("@/app/(app)/actions.server", () => actions);
vi.mock("sonner", () => ({ toast }));
vi.mock("next/link", () => ({
  default: ({ children, href }: { children?: ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

const row = (id: string, extra: Partial<TrackRow> = {}): TrackRow => ({
  id,
  title: `Låt ${id}`,
  albumId: "1",
  albumTitle: "Nobel",
  durationMs: 61_000,
  navidromeId: `nd-${id}`,
  discNumber: 1,
  trackNumber: Number(id),
  listed: true,
  hasAudio: true,
  fileMissing: false,
  ...extra,
});

const show = (tracks: TrackRow[], props: Partial<Parameters<typeof TrackList>[0]> = {}) =>
  render(
    <DialogsProvider>
      <TrackList
        tracks={tracks}
        starred={[]}
        playlists={[{ id: "pl-1", name: "Favoriter" }]}
        spexflixUrl={null}
        {...props}
      />
    </DialogsProvider>
  );

describe("TrackList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    player.current = null;
    player.playing = false;
    player.plays = {};
    actions.reorderPlaylistAction.mockResolvedValue({ ok: true });
    actions.starAction.mockResolvedValue({ ok: true });
    actions.addToPlaylistAction.mockResolvedValue({ ok: true });
    actions.removeFromPlaylistAction.mockResolvedValue({ ok: true });
    actions.rateAction.mockResolvedValue({ ok: true });
  });

  it("plays from the chosen track, skipping tracks whose file is missing", async () => {
    show([row("1"), row("2", { fileMissing: true }), row("3")]);

    await userEvent.click(screen.getByRole("button", { name: /play:.*Låt 3/ }));

    expect(player.playQueue).toHaveBeenCalledWith(
      [expect.objectContaining({ id: "1" }), expect.objectContaining({ id: "3" })],
      1
    );
    expect(screen.getByText("fileMissing")).toBeInTheDocument();
  });

  it("brings the track a link points to into view and focuses its play button, without playing it", () => {
    const scrollIntoView = vi.fn();

    Element.prototype.scrollIntoView = scrollIntoView;
    show([row("1"), row("2"), row("3")], { focusTrackId: "2" });

    const rows = screen.getAllByRole("listitem");

    expect(rows[1]).toHaveAttribute("data-focused", "true");
    expect(rows[0]).not.toHaveAttribute("data-focused");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /play:.*Låt 2/ })).toHaveFocus();
    expect(player.playQueue).not.toHaveBeenCalled();
  });

  it("ignores a linked track that is not on the album", () => {
    const scrollIntoView = vi.fn();

    Element.prototype.scrollIntoView = scrollIntoView;
    show([row("1"), row("2")], { focusTrackId: "9" });

    expect(screen.getAllByRole("listitem").some((item) => item.hasAttribute("data-focused"))).toBe(false);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("pauses the track that is playing", async () => {
    player.current = { id: "1" };
    player.playing = true;
    show([row("1")]);

    await userEvent.click(screen.getByRole("button", { name: /pause/ }));

    expect(player.toggle).toHaveBeenCalled();
  });

  it("stars a track at once and takes the star back when it cannot be saved", async () => {
    actions.starAction.mockResolvedValue({ ok: false });
    show([row("1")]);

    await userEvent.click(screen.getByRole("button", { name: /star:/ }));

    expect(actions.starAction).toHaveBeenCalledWith("nd-1", true);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("starFailed"));
  });

  it("offers no star for a track Navidrome does not know", () => {
    show([row("1", { navidromeId: null, listed: false })]);

    expect(screen.getByText("unpublished")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /star:/ })).toBeNull();
  });

  it("shows a published track without audio as without audio, not unpublished, and does not play it", async () => {
    show([row("1", { navidromeId: null, listed: false, hasAudio: false, published: true }), row("2")]);

    expect(screen.queryByText("unpublished")).toBeNull();
    expect(screen.getByText("noAudio")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /play:.*Låt 1/ })).toBeDisabled();
  });

  it("marks a track without audio unpublished only when it is not published itself", () => {
    show([row("1", { navidromeId: null, listed: false, hasAudio: false, published: false })]);

    expect(screen.getByText("unpublished")).toBeInTheDocument();
    expect(screen.getByText("noAudio")).toBeInTheDocument();
  });

  it("adds a track to a playlist or a new one from its menu", async () => {
    const prompt = vi.spyOn(window, "prompt");

    show([row("1")]);

    await userEvent.click(screen.getByRole("button", { name: /more/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: /addToPlaylist/ }));
    await waitFor(() => expect(actions.addToPlaylistAction).toHaveBeenCalledWith("pl-1", null, ["nd-1"]));

    await userEvent.click(screen.getByRole("button", { name: /more/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "newPlaylist" }));
    // An in-app dialog, never the browser's prompt
    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByRole("button", { name: "createPlaylist" })).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText("playlistName"), " Duetter ");
    await userEvent.click(within(dialog).getByRole("button", { name: "createPlaylist" }));
    expect(prompt).not.toHaveBeenCalled();
    await waitFor(() => expect(actions.addToPlaylistAction).toHaveBeenCalledWith(null, "Duetter", ["nd-1"]));
    expect(toast.success).toHaveBeenCalledWith("addedToPlaylist");
  });

  it("plays a track next or last, shows its number kind and links its credits from its menu", async () => {
    show([
      row("1", {
        performers: "Anna, Bo",
        melody: "Yesterday (The Beatles)",
        spexipediaUrl: "https://spexipedia.test/n",
        numberKind: { id: "k1", nameSv: "Final", nameEn: "Finale" },
      }),
    ]);

    expect(screen.getByRole("img", { name: "Final" })).toHaveTextContent("F");
    await userEvent.click(screen.getByRole("button", { name: /more/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "playNext" }));
    expect(player.playNext).toHaveBeenCalledWith([expect.objectContaining({ id: "1" })]);

    // Until the menu has closed, the page behind it takes no clicks
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await userEvent.click(screen.getByRole("button", { name: /more/ }));
    expect((await screen.findByText("goToMelody")).closest("a")).toHaveAttribute(
      "href",
      expect.stringContaining("/credits/")
    );
    expect(screen.getAllByText(/goToCredit/)).toHaveLength(2);
    await userEvent.click(screen.getByRole("menuitem", { name: "addToQueue" }));
    expect(player.enqueue).toHaveBeenCalled();
  });

  it("on a playlist removes a track by its position", async () => {
    show([row("1"), row("2")], { playlistId: "pl-1", showAlbum: true });

    await userEvent.click(screen.getAllByRole("button", { name: /more/ })[1]);
    await userEvent.click(await screen.findByRole("menuitem", { name: "removeFromPlaylist" }));

    await waitFor(() => expect(actions.removeFromPlaylistAction).toHaveBeenCalledWith("pl-1", 1));
  });

  it("on a playlist moves a track by saving the new order", async () => {
    show([row("1"), row("2"), row("3")], { playlistId: "pl-1" });

    await userEvent.click(screen.getAllByRole("button", { name: /more/ })[2]);
    await userEvent.click(await screen.findByRole("menuitem", { name: "moveUp" }));

    await waitFor(() => expect(actions.reorderPlaylistAction).toHaveBeenCalledWith("pl-1", ["nd-1", "nd-3", "nd-2"]));
  });

  it("splits discs and links to Spexflix when there are links", () => {
    show(
      [
        row("1"),
        row("2", {
          discNumber: 2,
          videoLinks: [{ videoId: "7", videoTitle: "Nobel", chapterTitle: "Ouvertyr", startSeconds: 42 }],
        }),
      ],
      { spexflixUrl: "https://spexflix.test" }
    );

    expect(screen.getByText(/disc:.*"number":2/)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /watchInSpexflix/ });

    expect(link).toHaveAttribute("href", expect.stringContaining("https://spexflix.test/videos/7"));
    expect(link.getAttribute("href")).toContain("t=42");
    expect(within(document.body).queryAllByText(/goToAlbum/)).toHaveLength(0);
  });

  it("links a track that records a number to the number in Spexipedia, for everyone", () => {
    show([row("1", { spexipediaUrl: "https://spexipedia.test/spex/s1#number-n1" }), row("2")]);

    expect(screen.getAllByRole("link", { name: /inSpexipedia/ })).toHaveLength(1);
    expect(screen.getByRole("link", { name: /inSpexipedia/ })).toHaveAttribute(
      "href",
      "https://spexipedia.test/spex/s1#number-n1"
    );
  });

  it("shows a play button in place of the number when a row is hovered", () => {
    show([row("1"), row("2", { fileMissing: true })]);

    const [first, missing] = screen.getAllByRole("listitem");

    expect(first).toHaveClass("group/track");
    expect(within(first).getByTestId("hover-play")).toHaveClass("hidden", "group-hover/track:block");
    expect(within(first).getByText("1")).toHaveClass("group-hover/track:hidden");
    expect(within(missing).queryByTestId("hover-play")).toBeNull();
  });

  it("cancelling the new playlist dialog adds nothing", async () => {
    show([row("1")]);

    await userEvent.click(screen.getByRole("button", { name: /more/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "newPlaylist" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "cancel" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(actions.addToPlaylistAction).not.toHaveBeenCalled();
  });

  it("shows how often and when the user played a track", () => {
    show([row("1", { playCount: 3, played: "2026-10-31T18:00:00Z" }), row("2", { playCount: 0, played: null })]);

    expect(screen.getByText(/plays:.*"count":3/)).toBeInTheDocument();
    expect(screen.getByText("2026-10-31")).toBeInTheDocument();
    // On a line of its own, above the stars
    expect(screen.getByText("neverPlayed").tagName).toBe("SPAN");
    expect(screen.getByText("neverPlayed")).toHaveClass("block");
  });

  it("counts a play this session at once, until Navidrome's numbers include it", () => {
    player.plays = {
      "nd-1": { count: 1, at: "2026-11-02T10:00:00Z" },
      "nd-2": { count: 1, at: "2026-11-02T10:00:00Z" },
    };
    show([row("1", { playCount: 0, played: null }), row("2", { playCount: 5, played: "2026-11-02T10:00:03Z" })]);

    expect(screen.getByText(/plays:.*"count":1/)).toBeInTheDocument();
    expect(screen.getByText(/plays:.*"count":5/)).toBeInTheDocument();
    expect(screen.queryByText("neverPlayed")).not.toBeInTheDocument();
  });

  it("links performers and melodies to their pages and starts radio from a track", async () => {
    show([row("1", { performers: "Kungen, Drottningen", melody: "Dancing Queen (ABBA)" })]);

    expect(screen.getByRole("link", { name: "Drottningen" })).toHaveAttribute(
      "href",
      "/credits/performers/Drottningen"
    );
    expect(screen.getByRole("link", { name: "Dancing Queen (ABBA)" })).toHaveAttribute(
      "href",
      "/credits/melodies/Dancing%20Queen%20(ABBA)"
    );

    await userEvent.click(screen.getByRole("button", { name: /more/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "startRadio" }));
    expect(radio.start).toHaveBeenCalledWith({ trackId: "1" });
  });

  it("rates a track with the stars in its row and shows everyone's average", async () => {
    show([row("1", { rating: 0, averageRating: 4.5, ratingCount: 2 })]);

    const groups = screen.getAllByRole("radiogroup", { name: /rate:/ });

    await userEvent.click(within(groups[0]).getAllByRole("radio")[2]);
    await waitFor(() => expect(actions.rateAction).toHaveBeenCalledWith("nd-1", 3));
    expect(screen.getAllByRole("img", { name: /average:.*"count":2/ }).length).toBeGreaterThan(0);
  });

  it("leaves out the stars when the user's own rating is not known", () => {
    show([row("1", { averageRating: 4, ratingCount: 1 })]);

    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: /average:/ }).length).toBeGreaterThan(0);
  });

  it("rates a track from its menu, shows the rating, and takes it back when it cannot be saved", async () => {
    show([row("1", { playCount: 1, played: null, rating: 0 })]);

    await userEvent.click(screen.getByRole("button", { name: /more/ }));
    // In the menu: the row has stars of its own
    const group = within(await screen.findByRole("menu")).getByRole("radiogroup", { name: /rate:/ });

    await userEvent.click(within(group).getByRole("radio", { name: /"count":4/ }));
    await waitFor(() => expect(actions.rateAction).toHaveBeenCalledWith("nd-1", 4));
    expect(screen.getByRole("img", { name: /rated:.*"count":4/ })).toBeInTheDocument();

    actions.rateAction.mockResolvedValue({ ok: false });
    await userEvent.click(within(group).getByRole("radio", { name: /"count":4/ }));
    await waitFor(() => expect(actions.rateAction).toHaveBeenLastCalledWith("nd-1", 0));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("rateFailed"));
    expect(screen.getByRole("img", { name: /rated:.*"count":4/ })).toBeInTheDocument();
  });

  it("opens the same menu on right click as from the button", async () => {
    show([row("1"), row("2")]);

    await userEvent.click(screen.getAllByRole("button", { name: /more/ })[1]);
    const items = (await screen.findAllByRole("menuitem")).map((item) => item.textContent);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

    fireEvent.contextMenu(screen.getByText("Låt 2"));
    expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(items);
    await userEvent.click(screen.getByRole("menuitem", { name: "playNext" }));
    expect(player.playNext).toHaveBeenCalledWith([expect.objectContaining({ id: "2" })]);
  });

  /** jsdom has no DataTransfer; what is dragged is kept by the application, so an object that takes the calls will do. */
  const dataTransfer = () => ({ setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: "", dropEffect: "" });

  it("shows where a dragged track can be dropped, and puts it in the queue or a playlist there", async () => {
    show([row("1"), row("2", { fileMissing: true })]);

    const [first, missing] = screen.getAllByRole("listitem");

    expect(screen.queryByTestId("drop-tray")).toBeNull();
    fireEvent.dragStart(first, { dataTransfer: dataTransfer() });
    fireEvent.drop(within(await screen.findByTestId("drop-tray")).getByText("addToQueue"), {
      dataTransfer: dataTransfer(),
    });
    expect(player.enqueue).toHaveBeenCalledWith([expect.objectContaining({ id: "1" })]);
    fireEvent.dragEnd(first, { dataTransfer: dataTransfer() });
    await waitFor(() => expect(screen.queryByTestId("drop-tray")).toBeNull());

    // One that cannot be played is offered to the playlists only
    fireEvent.dragStart(missing, { dataTransfer: dataTransfer() });
    const tray = within(await screen.findByTestId("drop-tray"));

    expect(tray.queryByText("addToQueue")).toBeNull();
    fireEvent.drop(tray.getByText("Favoriter"), { dataTransfer: dataTransfer() });
    await waitFor(() => expect(actions.addToPlaylistAction).toHaveBeenCalledWith("pl-1", null, ["nd-2"]));
  });

  it("on a playlist moves a track to where it is dropped, and elsewhere nowhere", async () => {
    const { unmount } = show([row("1"), row("2"), row("3")], { playlistId: "pl-1" });
    const rows = screen.getAllByRole("listitem");

    fireEvent.dragStart(rows[2], { dataTransfer: dataTransfer() });
    // The line above the first one says where it lands; the tray stays away from the rows
    await waitFor(() => {
      fireEvent.dragOver(rows[0], { dataTransfer: dataTransfer() });
      expect(rows[0].className).toContain("shadow-[inset_0_2px");
    });
    expect(screen.queryByTestId("drop-tray")).toBeNull();
    fireEvent.drop(rows[0], { dataTransfer: dataTransfer() });
    await waitFor(() => expect(actions.reorderPlaylistAction).toHaveBeenCalledWith("pl-1", ["nd-3", "nd-1", "nd-2"]));
    fireEvent.dragEnd(rows[2], { dataTransfer: dataTransfer() });
    unmount();

    show([row("1"), row("2")]);
    fireEvent.dragStart(screen.getAllByRole("listitem")[1], { dataTransfer: dataTransfer() });
    await screen.findByTestId("drop-tray");
    fireEvent.drop(screen.getAllByRole("listitem")[0], { dataTransfer: dataTransfer() });
    expect(actions.reorderPlaylistAction).toHaveBeenCalledTimes(1);
  });
});

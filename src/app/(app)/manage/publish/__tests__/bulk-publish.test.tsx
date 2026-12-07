import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DialogsProvider } from "@bloomper/fgv-web-ui/shell/dialogs";
import { BATCH_SIZE, BulkPublish, type PublishItem } from "../bulk-publish.client";

const actions = vi.hoisted(() => ({ publishAlbumsAction: vi.fn(), publishTracksAction: vi.fn() }));
const router = vi.hoisted(() => ({ refresh: vi.fn() }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));

vi.mock("@/app/(app)/manage/actions.server", () => actions);
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("sonner", () => ({ toast }));
vi.mock("next/link", () => ({
  default: ({ children, href }: { children?: ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

const albums: PublishItem[] = [
  { id: "a1", href: "/manage/albums/a1", label: "Nobel", detail: "1975 · Chalmersspexet · 12 låtar" },
  {
    id: "a2",
    href: "/manage/albums/a2",
    label: "Cleopatra",
    detail: "2024",
    badge: "Studio",
    missingAudio: { missing: 2, total: 5 },
  },
  { id: "a3", href: "/manage/albums/a3", label: "Napoleon", detail: "1985", missingAudio: { missing: 3, total: 3 } },
];
const tracks: PublishItem[] = [
  {
    id: "t1",
    href: "/manage/albums/a9",
    label: "3. Finalen",
    detail: "Gustav Vasa",
    missingAudio: { missing: 1, total: 1 },
  },
];

const show = (withAlbums = albums, withTracks = tracks) =>
  render(
    <DialogsProvider>
      <BulkPublish
        albums={withAlbums}
        tracks={withTracks}
      />
    </DialogsProvider>
  );
const list = (name: string) => screen.getByRole("heading", { name: new RegExp(`^${name}`) }).closest("section")!;
const answer = async (button: RegExp | string) =>
  userEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: button }));

describe("BulkPublish", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    actions.publishAlbumsAction.mockResolvedValue({ ok: true, data: 2 });
    actions.publishTracksAction.mockResolvedValue({ ok: true, data: 1 });
  });

  it("publishes the selected albums after a confirmation", async () => {
    show();

    const section = within(list("albums"));

    expect(section.getByRole("button", { name: /^publishSelected/ })).toBeDisabled();
    await userEvent.click(section.getByRole("checkbox", { name: 'select:{"label":"Nobel"}' }));
    await userEvent.click(section.getByRole("checkbox", { name: 'select:{"label":"Cleopatra"}' }));
    await userEvent.click(section.getByRole("button", { name: 'publishSelected:{"count":2}' }));
    await answer("publish");

    await waitFor(() => expect(actions.publishAlbumsAction).toHaveBeenCalledWith(["a1", "a2"]));
    expect(toast.success).toHaveBeenCalledWith('published:{"count":2}');
    expect(router.refresh).toHaveBeenCalled();
    expect(actions.publishTracksAction).not.toHaveBeenCalled();
  });

  it("tells which albums wait for some or all of their audio", () => {
    show();

    const rows = within(list("albums")).getAllByRole("listitem");

    expect(within(rows[1]).queryByText(/noAudio/i)).not.toBeInTheDocument();
    expect(within(rows[2]).getByText('someNoAudio:{"missing":2,"total":5}')).toBeInTheDocument();
    expect(within(rows[3]).getByText("noAudio")).toBeInTheDocument();
  });

  it("selects every album at once", async () => {
    show();

    const section = within(list("albums"));

    await userEvent.click(section.getByRole("checkbox", { name: "selectAll" }));
    expect(section.getByRole("button", { name: 'publishSelected:{"count":3}' })).toBeEnabled();
    await userEvent.click(section.getByRole("checkbox", { name: "selectAll" }));
    expect(section.getByRole("button", { name: 'publishSelected:{"count":0}' })).toBeDisabled();
  });

  it("publishes every waiting track, and asks first", async () => {
    show();

    const section = within(list("tracks"));

    expect(section.getByText("noAudio")).toBeInTheDocument();
    await userEvent.click(section.getByRole("button", { name: 'publishAll:{"count":1}' }));
    await answer(/cancel/i);
    expect(actions.publishTracksAction).not.toHaveBeenCalled();

    await userEvent.click(section.getByRole("button", { name: 'publishAll:{"count":1}' }));
    await answer("publish");
    await waitFor(() => expect(actions.publishTracksAction).toHaveBeenCalledWith(["t1"]));
  });

  it("publishes a long list in parts and counts them all", async () => {
    const many = Array.from({ length: BATCH_SIZE.albums + 2 }, (_, index) => ({
      id: `m${index}`,
      href: `/manage/albums/m${index}`,
      label: `Album ${index}`,
    }));

    actions.publishAlbumsAction.mockImplementation(async (ids: string[]) => ({ ok: true, data: ids.length }));
    show(many, []);
    await userEvent.click(screen.getByRole("button", { name: `publishAll:{"count":${many.length}}` }));
    await answer("publish");

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(`published:{"count":${many.length}}`));
    expect(actions.publishAlbumsAction).toHaveBeenCalledTimes(2);
    expect(actions.publishAlbumsAction).toHaveBeenNthCalledWith(1, many.slice(0, BATCH_SIZE.albums).map((album) => album.id));
    expect(actions.publishAlbumsAction).toHaveBeenNthCalledWith(2, ["m5", "m6"]);
  });

  it("shows why publishing failed, and what was published before", async () => {
    const many = albums.concat(
      Array.from({ length: BATCH_SIZE.albums }, (_, index) => ({ id: `m${index}`, href: "/", label: `Album ${index}` }))
    );

    actions.publishAlbumsAction
      .mockResolvedValueOnce({ ok: true, data: BATCH_SIZE.albums })
      .mockResolvedValueOnce({ ok: false, code: "FORBIDDEN", message: "Nej." });
    show(many);

    await userEvent.click(within(list("albums")).getByRole("button", { name: `publishAll:{"count":${many.length}}` }));
    await answer("publish");
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Nej."));
    expect(toast.success).toHaveBeenCalledWith(`published:{"count":${BATCH_SIZE.albums}}`);
    // The list then shows what is still unpublished
    expect(router.refresh).toHaveBeenCalled();
  });

  it("says when nothing waits, and leaves out an empty list", () => {
    const { unmount } = show([], []);

    expect(screen.getByText("none")).toBeInTheDocument();
    unmount();
    show(albums, []);
    expect(screen.queryByRole("heading", { name: /^tracks/ })).not.toBeInTheDocument();
  });
});

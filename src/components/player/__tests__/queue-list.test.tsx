import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueueList } from "@/components/player/queue-list.client";

const player = vi.hoisted(() => ({
  queue: ["1", "2", "3"].map((id) => ({
    id,
    title: `Låt ${id}`,
    albumId: "7",
    albumTitle: "Nobel",
    durationMs: 61_000,
  })),
  index: 0,
  jump: vi.fn(),
  move: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/components/player/player-provider.client", () => ({ usePlayer: () => player }));

const dataTransfer = () => ({ setData: vi.fn(), effectAllowed: "", dropEffect: "" });

describe("QueueList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("moves a track to the place of the one it is dropped on", () => {
    render(<QueueList />);

    const rows = screen.getAllByRole("listitem");

    fireEvent.dragStart(rows[2], { dataTransfer: dataTransfer() });
    fireEvent.dragOver(rows[0], { dataTransfer: dataTransfer() });
    // The line says it lands above the first one
    expect(rows[0].className).toContain("shadow-[inset_0_2px");
    fireEvent.drop(rows[0], { dataTransfer: dataTransfer() });

    expect(player.move).toHaveBeenCalledWith(2, 0);
    expect(rows[0].className).not.toContain("shadow-[inset");
  });

  it("does nothing when a track is dropped where it was, or a drag comes from elsewhere", () => {
    render(<QueueList />);

    const rows = screen.getAllByRole("listitem");

    fireEvent.drop(rows[1], { dataTransfer: dataTransfer() });
    fireEvent.dragStart(rows[1], { dataTransfer: dataTransfer() });
    fireEvent.drop(rows[1], { dataTransfer: dataTransfer() });

    expect(player.move).not.toHaveBeenCalled();
  });

  it("is not draggable on a touch screen, where the buttons move tracks", () => {
    const matchMedia = window.matchMedia;

    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    try {
      act(() => {
        render(<QueueList />);
      });
      expect(screen.getAllByRole("listitem")[0]).toHaveAttribute("draggable", "false");
      fireEvent.click(screen.getByRole("button", { name: /moveDown:.*Låt 1/ }));
      expect(player.move).toHaveBeenCalledWith(0, 1);
    } finally {
      window.matchMedia = matchMedia;
    }
  });
});

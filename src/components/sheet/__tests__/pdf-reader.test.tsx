import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { outputRatio, PdfReader } from "@/components/sheet/pdf-reader.client";

const pdf = vi.hoisted(() => ({
  render: vi.fn(() => ({ promise: Promise.resolve(), cancel: vi.fn() })),
  destroy: vi.fn(async () => undefined),
  cleanup: vi.fn(() => true),
}));

vi.mock("pdfjs-dist", () => ({
  GlobalWorkerOptions: {},
  getDocument: () => ({
    destroy: pdf.destroy,
    promise: Promise.resolve({
      numPages: 3,
      getPage: async () => ({
        getViewport: ({ scale }: { scale: number }) => ({ width: 600 * scale, height: 800 * scale }),
        render: pdf.render,
        cleanup: pdf.cleanup,
      }),
    }),
  }),
}));

describe("the PDF reader", () => {
  beforeEach(() => {
    pdf.render.mockClear();
    pdf.cleanup.mockClear();
    globalThis.fetch = vi.fn(async () => new Response("%PDF"));
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ({})) as unknown as HTMLCanvasElement["getContext"];
    Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => 600 });
  });

  const realFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it("draws the pages one at a time, with zoom", async () => {
    render(
      <PdfReader
        url="/api/sheet-music/t/f"
        title="Partitur"
      />
    );
    expect(await screen.findByText('page:{"page":1,"pages":3}')).toBeInTheDocument();
    await waitFor(() => expect(pdf.render).toHaveBeenCalled());
    expect(screen.getByRole("button", { name: "previousPage" })).toBeDisabled();
    expect(pdf.cleanup).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "nextPage" }));
    await waitFor(() => expect(pdf.render).toHaveBeenCalledTimes(2));
    fireEvent.click(screen.getByRole("button", { name: "nextPage" }));
    await waitFor(() => expect(pdf.render).toHaveBeenCalledTimes(3));
    // The pages left give their operators and decoded images back
    expect(pdf.cleanup).toHaveBeenCalledTimes(2);
    expect(screen.getByText('page:{"page":3,"pages":3}')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "nextPage" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "zoomIn" }));
    fireEvent.click(screen.getByRole("button", { name: "zoomOut" }));
    await waitFor(() => expect(screen.getByRole("img", { name: /pageOf/ })).toBeInTheDocument());
  });

  it("says when the file cannot be read", async () => {
    globalThis.fetch = vi.fn(async () => new Response("", { status: 403 }));
    render(
      <PdfReader
        url="/api/sheet-music/t/f"
        title="Partitur"
      />
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("couldNotLoad");
  });

  it("draws at the screen's density, but never on a canvas past the pixel or side limit", () => {
    vi.stubGlobal("devicePixelRatio", 2);
    try {
      expect(outputRatio(600, 800, 2 ** 24)).toBe(2);
      // An iPad's width at three times the zoom would need 53 million pixels; it gets 5.2 million
      const ratio = outputRatio(3072, 4344, 5_242_880);

      expect(3072 * ratio * 4344 * ratio).toBeCloseTo(5_242_880, -2);
      expect(10_000 * outputRatio(100, 10_000, 2 ** 30)).toBeLessThanOrEqual(16_384);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

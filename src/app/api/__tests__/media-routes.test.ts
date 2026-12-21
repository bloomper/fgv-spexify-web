import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as audio } from "@/app/api/audio/[id]/route";
import { GET as trackDownload } from "@/app/api/download/track/[id]/route";
import { GET as albumDownload } from "@/app/api/download/album/[id]/route";
import { GET as cover } from "@/app/api/cover/[id]/route";
import { GET as poster } from "@/app/api/poster/[id]/route";
import { POST as coverUpload } from "@/app/api/cover-upload/[id]/route";

const apiFetch = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api.server", () => ({ apiFetch }));

const params = (id: string) => ({ params: Promise.resolve({ id }) });
const get = () => new NextRequest("http://spexify.test/api/x");

describe("the media routes", () => {
  beforeEach(() => {
    apiFetch.mockReset();
    apiFetch.mockResolvedValue(
      new Response("x", {
        status: 200,
        headers: { "content-type": "application/octet-stream" },
      })
    );
  });

  it.each([
    ["audio", audio, "/api/tracks/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/audio/link"],
    ["a track download", trackDownload, "/api/tracks/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/download/link"],
    ["an album download", albumDownload, "/api/albums/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/download/link"],
  ])("redirects %s to a signed link from the server", async (_, route, path) => {
    apiFetch.mockResolvedValue(
      Response.json({
        url: "https://api.spexify.test/media/1/sig/x",
        expiresAt: "2026-11-04T18:00:00Z",
      })
    );

    const response = await route(get(), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));

    expect(apiFetch).toHaveBeenCalledWith(path);
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://api.spexify.test/media/1/sig/x");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("passes on the server's refusal of a link, and refuses a link that is not one", async () => {
    apiFetch.mockResolvedValue(new Response(null, { status: 404 }));
    expect((await audio(get(), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"))).status).toBe(404);

    apiFetch.mockResolvedValue(Response.json({ url: "javascript:alert(1)" }));
    expect((await audio(get(), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"))).status).toBe(502);
  });

  it("streams a cover from the server", async () => {
    const response = await cover(get(), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));

    expect(apiFetch).toHaveBeenCalledWith("/api/albums/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/cover", expect.anything());
    expect(response.status).toBe(200);
  });

  it("asks for a raster cover only when the caller does", async () => {
    await cover(
      new NextRequest("http://spexify.test/api/x?raster=true"),
      params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e")
    );
    expect(apiFetch).toHaveBeenCalledWith(
      "/api/albums/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/cover?raster=true",
      expect.anything()
    );

    apiFetch.mockClear();
    await cover(new NextRequest("http://spexify.test/api/x?raster=1"), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));
    expect(apiFetch).toHaveBeenCalledWith("/api/albums/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/cover", expect.anything());
  });

  it("streams a spex poster from the server, sandboxed", async () => {
    const response = await poster(get(), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));

    expect(apiFetch).toHaveBeenCalledWith("/api/albums/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/poster", expect.anything());
    expect(response.headers.get("content-security-policy")).toContain("sandbox");
  });

  it.each([audio, trackDownload, albumDownload, cover, poster])("refuses an id that is not a number", async (route) => {
    const response = await route(get(), params("../01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));

    expect(response.status).toBe(400);
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("sandboxes a cover", async () => {
    const response = await cover(get(), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));

    expect(response.headers.get("content-security-policy")).toContain("sandbox");
  });
});

describe("POST /api/cover-upload/[id]", () => {
  const upload = (headers: Record<string, string> = {}, query = "") => {
    const form = new FormData();

    form.append("file", new Blob([new Uint8Array([0x89, 0x50])], { type: "image/png" }), "cover.png");
    return new NextRequest(`http://spexify.test/api/cover-upload/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e${query}`, {
      method: "POST",
      body: form,
      headers: { host: "spexify.test", ...headers },
    });
  };

  beforeEach(() => {
    apiFetch.mockReset();
  });

  it("forwards the form to the server", async () => {
    apiFetch.mockResolvedValue(new Response("{}", { status: 200 }));

    const response = await coverUpload(
      upload({ origin: "http://spexify.test" }),
      params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e")
    );

    expect(apiFetch).toHaveBeenCalledWith(
      "/api/albums/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/cover",
      expect.objectContaining({ method: "POST" })
    );
    expect(await response.json()).toEqual({ ok: true });
  });

  it("sends the form on as it came, file included", async () => {
    apiFetch.mockResolvedValue(new Response("{}", { status: 200 }));

    await coverUpload(upload(), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));

    const file = (apiFetch.mock.calls[0][1].body as FormData).get("file") as File;

    expect(file.name).toBe("cover.png");
    expect(file.type).toBe("image/png");
    expect(new Uint8Array(await file.arrayBuffer())).toEqual(new Uint8Array([0x89, 0x50]));
  });

  it("sets the back of the sleeve with ?side=back", async () => {
    apiFetch.mockResolvedValue(new Response("{}", { status: 200 }));

    await coverUpload(upload({}, "?side=back"), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));

    expect(apiFetch).toHaveBeenCalledWith(
      "/api/albums/01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e/back-cover",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("passes the server's refusal on with its code and message", async () => {
    apiFetch.mockResolvedValue(
      new Response(
        JSON.stringify({
          code: "BAD_REQUEST",
          message: "Inte en bild",
        }),
        { status: 400 }
      )
    );

    const response = await coverUpload(upload(), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ code: "BAD_REQUEST", message: "Inte en bild" });
  });

  it("refuses another site and a bad id", async () => {
    expect(
      (await coverUpload(upload({ origin: "https://evil.test" }), params("01933f2a-7c3e-7b1a-9d2e-4f5a6b7c8d9e")))
        .status
    ).toBe(403);
    expect((await coverUpload(upload(), params("x"))).status).toBe(400);
    expect(apiFetch).not.toHaveBeenCalled();
  });
});

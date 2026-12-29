import { uuidOf } from "./constants";
import { type Page } from "@playwright/test";
import { answerDialog, expect, hydrated, test } from "./fixtures";

const FLAC = Buffer.concat([Buffer.from("fLaC"), Buffer.alloc(2048)]);

const TRACK_FILES = "input[type=file][multiple]";

async function chooseFile(page: Page, selector: string, name: string, mimeType: string, buffer: Buffer) {
  await hydrated(page, selector);
  await page.locator(selector).setInputFiles({ name, mimeType, buffer });
}

test.describe("Editing an album", () => {
  test.beforeEach(async ({ loginAs }) => {
    await loginAs("editor");
  });

  test("uploads tracks with tus, and they join the album", async ({ page, mock }) => {
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await chooseFile(page, TRACK_FILES, "03 Finalen.flac", "audio/flac", FLAC);

    await expect(page.getByText("03 Finalen.flac")).toBeVisible();
    await expect(page.getByText("Klar", { exact: true })).toBeVisible();
    await expect(page.getByText("Finalen", { exact: true })).toBeVisible();
    expect(
      (await mock.state()).tracks.filter((track) => track.albumId === uuidOf(1)).map((track) => track.title)
    ).toEqual(["Ouvertyr", "Kärleksduetten", "Finalen"]);
  });

  test("shows why an upload that is not audio fails", async ({ page }) => {
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await chooseFile(page, TRACK_FILES, "affisch.pdf", "application/pdf", Buffer.from("%PDF"));

    await expect(page.getByText("Filen är inte ljud i ett format som stöds.")).toBeVisible();
  });

  test("edits a track's details", async ({ page, mock }) => {
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Mer för Ouvertyr" }).click();
    await page.getByRole("menuitem", { name: "Redigera" }).click();

    const dialog = page.getByRole("dialog", { name: "Redigera låten" });

    await dialog.getByLabel("Titel").fill("Uvertyr");
    await dialog.getByRole("button", { name: "Ta bort Drottningen" }).click();
    // A name typed and left is someone outside FGV, as written
    await dialog.getByLabel("Medverkande").fill("Hela ensemblen");
    await dialog.getByRole("button", { name: "Spara" }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByText("Uvertyr", { exact: true })).toBeVisible();

    const saved = (await mock.state()).tracks.find((track) => track.id === uuidOf(11));

    expect(saved?.title).toBe("Uvertyr");
    expect(saved?.performers).toBe("Kungen, Hela ensemblen");
  });

  test("credits a spexare from Spexregister, whom listeners find by the one name there", async ({
    page,
    mock,
    loginAs,
  }) => {
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Mer för Ouvertyr" }).click();
    await page.getByRole("menuitem", { name: "Redigera" }).click();

    const dialog = page.getByRole("dialog", { name: "Redigera låten" });

    await dialog.getByLabel("Medverkande").fill("basen");
    await dialog.getByRole("button", { name: "Bertil ”Basen” Basson" }).click();
    await expect(dialog.getByLabel("Medverkande")).toHaveValue("");
    await dialog.getByRole("button", { name: "Spara" }).click();
    await expect(dialog).toBeHidden();
    expect((await mock.state()).tracks.find((track) => track.id === uuidOf(11))?.people).toContainEqual({
      kind: "PERFORMER",
      spexareId: "0190a3c4-0000-7000-8000-0000000000a1",
      name: "Bertil ”Basen” Basson",
    });

    await loginAs("listener");
    await page.goto("/credits/performers");
    await page.getByRole("link", { name: /Bertil.*Basen.*Basson/ }).click();
    await expect(page).toHaveURL(/\/credits\/performers\/spexare\/0190a3c4-0000-7000-8000-0000000000a1$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Basen");
    await expect(page.getByText("Ouvertyr").first()).toBeVisible();
    // Spexregister's address is not configured in the e2e run, so nobody is offered a link there
    await expect(page.getByRole("link", { name: "Visa i Spexregistret" })).toHaveCount(0);
  });

  test("reorders tracks", async ({ page, mock }) => {
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Flytta ner Ouvertyr" }).click();

    await expect(page.getByRole("button", { name: "Flytta upp Ouvertyr" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Flytta ner Ouvertyr" })).toBeDisabled();
    expect(
      (await mock.state()).tracks
        .filter((track) => track.albumId === uuidOf(1))
        .sort((a, b) => a.trackNumber - b.trackNumber)
        .map((track) => track.title)
    ).toEqual(["Kärleksduetten", "Ouvertyr"]);
  });

  test("unpublishes one track, which listeners then no longer see", async ({ page, mock, loginAs }) => {
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await page.getByRole("switch", { name: "Publicera Kärleksduetten" }).click();
    await expect(page.getByRole("switch", { name: "Publicera Kärleksduetten" })).not.toBeChecked();
    expect((await mock.state()).tracks.find((track) => track.id === uuidOf(12))?.listed).toBe(false);

    await loginAs("listener");
    await page.goto(`/albums/${uuidOf(1)}`);
    await expect(page.getByText("Ouvertyr").filter({ visible: true })).toBeVisible();
    await expect(page.getByText("Kärleksduetten").filter({ visible: true })).toHaveCount(0);
  });

  test("publishes an album, which listeners then see", async ({ page, loginAs }) => {
    await page.goto(`/manage/albums/${uuidOf(2)}`);
    await page.getByRole("switch").first().click();
    await expect(page.getByText("Publicerat", { exact: true })).toBeVisible();

    await loginAs("listener");
    await page.goto("/albums");
    await expect(page.getByRole("link", { name: /Opublicerat album/ })).toBeVisible();
  });

  test("publishes many albums and waiting tracks at once", async ({ page, mock }) => {
    // A track that waits in a published album
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await page.getByRole("switch", { name: "Publicera Kärleksduetten" }).click();
    await expect(page.getByRole("switch", { name: "Publicera Kärleksduetten" })).not.toBeChecked();

    await page.goto("/manage/albums");
    await page.getByRole("button", { name: "Publicera opublicerade (1)" }).click();
    await expect(page.getByRole("heading", { name: "Publicera", level: 1 })).toBeVisible();

    const albums = page.locator("section").filter({ has: page.getByRole("heading", { name: /^Album/ }) });

    await expect(albums.getByText("1 av 2 utan ljud")).toBeVisible();
    await albums.getByRole("checkbox", { name: "Markera Opublicerat album" }).click();
    await albums.getByRole("button", { name: "Publicera markerade (1)" }).click();
    await answerDialog(page, "Publicera");
    await expect(page.getByText("1 publicerad")).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "Markera Opublicerat album" })).toHaveCount(0);

    // Kärleksduetten, and the album's own unpublished track, which now waits in a published album
    await page.getByRole("button", { name: "Publicera alla opublicerade (2)" }).click();
    await answerDialog(page, "Publicera");
    await expect(page.getByText("Inget att publicera.")).toBeVisible();

    const state = await mock.state();

    expect(state.albums.find((album) => album.id === uuidOf(2))?.published).toBe(true);
    expect(state.tracks.find((track) => track.id === uuidOf(12))?.listed).toBe(true);
    expect(state.tracks.find((track) => track.id === uuidOf(21))?.listed).toBe(true);
  });

  test("finds an album of another spex to merge by its title, and tells which have audio", async ({ page }) => {
    // The unpublished album is about no spex, so no album is suggested, but any can be found
    await page.goto(`/manage/albums/${uuidOf(2)}`);
    await page.getByRole("button", { name: "Slå ihop med andra album…" }).click();

    let dialog = page.getByRole("dialog");

    await expect(dialog.getByText("Inga andra album handlar om samma spex.", { exact: false })).toBeVisible();
    await dialog.getByLabel("Sök album").fill("nob");
    await dialog.getByRole("checkbox", { name: /Nobel/ }).click();
    await expect(dialog.getByRole("button", { name: "Slå ihop med ett album" })).toBeEnabled();
    // A chosen album stays in the list when the search changes
    await dialog.getByLabel("Sök album").fill("ingenting");
    await expect(dialog.getByText("Inga album matchar.")).toBeVisible();
    await expect(dialog.getByRole("checkbox", { name: /Nobel/ })).toBeChecked();

    // An album with an entry not digitised yet says how many of its tracks have audio
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Slå ihop med andra album…" }).click();
    dialog = page.getByRole("dialog");
    await dialog.getByLabel("Sök album").fill("opublicerat");
    await expect(dialog.getByText("1 av 2 med ljud", { exact: false })).toBeVisible();
    await expect(dialog.getByText("Opublicerat", { exact: true })).toBeVisible();
  });

  test("saves the album's details", async ({ page }) => {
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await page.getByLabel("Titel", { exact: true }).fill("Nobel – jubileumsinspelning");
    await page.getByLabel("Beskrivning").fill("Inspelat igen till jubileet.");
    await page.getByRole("button", { name: "Spara" }).click();

    await expect(page.getByText("Sparat")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Titel", { exact: true })).toHaveValue("Nobel – jubileumsinspelning");
  });

  test("uploads a cover, which replaces the spex poster", async ({ page, mock }) => {
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await expect(page.getByText("Utan omslag visas spexets affisch.")).toBeVisible();
    await chooseFile(
      page,
      "input[type=file][name=cover]",
      "omslag.png",
      "image/png",
      Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64"
      )
    );

    await expect(page.getByRole("button", { name: "Byt omslag" })).toBeVisible();
    expect((await mock.state()).albums.find((album) => album.id === uuidOf(1))?.hasCover).toBe(true);

    await page.getByRole("button", { name: "Ta bort omslaget" }).click();
    await expect(page.getByRole("button", { name: "Ladda upp omslag" })).toBeVisible();
  });

  test("tells the editor when someone else changed the album", async ({ page, mock }) => {
    await mock.failNext("AlbumUpdate", "CONFLICT");
    await page.goto(`/manage/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Spara" }).click();

    await expect(page.getByText("Någon annan har ändrat detta. Ladda om sidan och försök igen.")).toBeVisible();
  });
});

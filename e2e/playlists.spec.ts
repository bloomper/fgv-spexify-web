import { uuidOf } from "./constants";
import { answerDialog, expect, test } from "./fixtures";

test.describe("Playlists", () => {
  test.beforeEach(async ({ loginAs }) => {
    await loginAs("listener");
  });

  test("lists the playlists and plays one", async ({ page }) => {
    await page.goto("/playlists");
    await expect(page.getByText("1 låt")).toBeVisible();
    await page.getByRole("link", { name: /Favoriter/ }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Favoriter" })).toBeVisible();
    await expect(page.getByText("Ouvertyr")).toBeVisible();
  });

  test("adds a track to a playlist and to a new one, and removes it again", async ({ page }) => {
    await page.goto(`/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Mer för Kärleksduetten" }).click();
    await page.getByRole("menuitem", { name: "Lägg till i Favoriter" }).click();
    await expect(page.getByText("Tillagd i spellistan")).toBeVisible();

    await page.getByRole("button", { name: "Mer för Kärleksduetten" }).click();
    await page.getByRole("menuitem", { name: "Ny spellista…" }).click();
    await expect(page.getByRole("dialog", { name: "Ny spellista" })).toBeVisible();
    await answerDialog(page, "Skapa", "Duetter");
    await expect(page.getByText("Tillagd i spellistan")).toHaveCount(2);

    await page.goto("/playlists");
    await expect(page.getByRole("link", { name: /Duetter/ })).toBeVisible();
    await page.getByRole("link", { name: /Favoriter/ }).click();
    await expect(page.getByText("Kärleksduetten")).toBeVisible();
    await page.getByRole("button", { name: "Mer för Kärleksduetten" }).click();
    await page.getByRole("menuitem", { name: "Ta bort ur spellistan" }).click();
    await expect(page.getByText("Kärleksduetten")).toHaveCount(0);
  });

  test("deletes a playlist", async ({ page }) => {
    await page.goto("/playlists");
    await page.getByRole("link", { name: /Favoriter/ }).click();
    await page.getByRole("button", { name: "Radera spellistan" }).click();
    await answerDialog(page, "Radera spellistan");

    await expect(page).toHaveURL(/\/playlists$/);
    await expect(page.getByText("Du har inga spellistor ännu.")).toBeVisible();
  });

  test("says so when the music server does not answer, and the albums still play", async ({ page, mock }) => {
    await mock.navidrome(false);
    await page.goto("/playlists");
    await expect(page.getByText("Musikservern svarar inte just nu.")).toBeVisible();

    await page.goto(`/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Spela allt" }).click();
    await expect(page.getByRole("region", { name: "Spelare" })).toContainText("Ouvertyr");
  });

  test("renames a playlist, makes it public and moves its tracks", async ({ page, mock }) => {
    await page.goto(`/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Mer för Kärleksduetten" }).click();
    await page.getByRole("menuitem", { name: "Lägg till i Favoriter" }).click();
    await expect(page.getByText("Tillagd i spellistan")).toBeVisible();

    await page.goto("/playlists/pl-1");
    await page.getByRole("button", { name: "Byt namn" }).click();
    await answerDialog(page, "Spara", "Bästa låtarna");
    await expect(page.getByRole("heading", { level: 1, name: "Bästa låtarna" })).toBeVisible();

    await page.getByRole("button", { name: "Gör offentlig" }).click();
    await expect(page.getByText("Offentlig", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Mer för Kärleksduetten" }).click();
    await page.getByRole("menuitem", { name: "Flytta upp" }).click();
    await expect
      .poll(async () => (await mock.state()).playlists[0].entries)
      .toEqual([`nd-${uuidOf(12)}`, `nd-${uuidOf(11)}`]);
  });

  test("a track is dragged to a playlist and to the queue, and reordered in both", async ({ page, mock }) => {
    await page.goto(`/albums/${uuidOf(1)}`);

    const row = (title: string) => page.getByRole("listitem").filter({ hasText: title });
    const tray = page.getByTestId("drop-tray");
    // Dragged step by step: the tray shows only while a track is being dragged
    const drag = async (title: string, target: string) => {
      await row(title).getByText(title, { exact: true }).hover();
      await page.mouse.down();
      await page.mouse.move(400, 400, { steps: 3 });
      await tray.getByText(target, { exact: true }).hover();
      await page.mouse.up();
      await expect(tray).toHaveCount(0);
    };

    await drag("Kärleksduetten", "Favoriter");
    await expect(page.getByText("Tillagd i spellistan")).toBeVisible();
    expect((await mock.state()).playlists[0].entries).toEqual([`nd-${uuidOf(11)}`, `nd-${uuidOf(12)}`]);

    await drag("Ouvertyr", "Lägg i kön");
    await expect(page.getByRole("region", { name: "Spelare" })).toContainText("Ouvertyr");
    // Now that there is a player, it takes tracks too
    await row("Kärleksduetten")
      .getByText("Kärleksduetten", { exact: true })
      .dragTo(page.getByRole("region", { name: "Spelare" }));
    await page.getByRole("button", { name: "Kö", exact: true }).click();

    const queue = page.getByRole("dialog").getByRole("listitem");

    await expect(queue).toHaveCount(2);
    await queue.filter({ hasText: "Kärleksduetten" }).dragTo(queue.first());
    await expect(queue.first()).toContainText("Kärleksduetten");

    await page.goto("/playlists/pl-1");
    await row("Kärleksduetten").getByText("Kärleksduetten", { exact: true }).dragTo(row("Ouvertyr").first());
    await expect
      .poll(async () => (await mock.state()).playlists[0].entries)
      .toEqual([`nd-${uuidOf(12)}`, `nd-${uuidOf(11)}`]);
  });

  test("the menu of a track also opens on right click", async ({ page, mock }) => {
    await page.goto(`/albums/${uuidOf(1)}`);
    await page.getByText("Kärleksduetten", { exact: true }).click({ button: "right" });
    await expect(page.getByRole("menuitem", { name: "Lägg i kön" })).toBeVisible();
    await page.getByRole("menuitem", { name: "Lägg till i Favoriter" }).click();
    await expect(page.getByText("Tillagd i spellistan")).toBeVisible();
    expect((await mock.state()).playlists[0].entries).toContain(`nd-${uuidOf(12)}`);
  });
});

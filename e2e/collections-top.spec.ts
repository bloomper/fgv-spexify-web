import { uuidOf } from "./constants";
import { answerDialog, expect, test } from "./fixtures";

test.describe("Collections and the top list", () => {
  test("an editor gathers albums in a collection that listeners find from the album", async ({ page, loginAs }) => {
    await loginAs("editor");
    await page.goto("/manage/collections/new");
    await page.getByLabel("Titel").fill("Nobel genom åren");
    await page.getByLabel("Lägg till album").selectOption({ label: "Nobel, 1975" });
    await page.getByRole("button", { name: "Lägg till", exact: true }).click();
    await page.getByRole("button", { name: "Skapa" }).click();
    await expect(page).toHaveURL(/\/manage\/collections\/[0-9a-f-]{36}$/);

    await loginAs("listener");
    await page.goto(`/albums/${uuidOf(1)}`);
    await page.getByRole("link", { name: "Nobel genom åren" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Nobel genom åren" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Nobel/ }).last()).toBeVisible();
    await page.goto("/collections");
    await expect(page.getByText("1 album")).toBeVisible();
  });

  test("an editor merges two collections, splits one, and restores the one in the trash", async ({ page, loginAs }) => {
    const create = async (title: string, album: string) => {
      await page.goto("/manage/collections/new");
      await page.getByLabel("Titel").fill(title);
      await page.getByLabel("Lägg till album").selectOption({ label: album });
      await page.getByRole("button", { name: "Lägg till", exact: true }).click();
      await page.getByRole("button", { name: "Skapa" }).click();
      await expect(page).toHaveURL(/\/manage\/collections\/[0-9a-f-]{36}$/);
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    };

    await loginAs("editor");
    await create("Åttiotalet", "Opublicerat album, 2026");
    await create("Sjuttiotalet", "Nobel, 1975");

    await page.getByRole("button", { name: "Slå ihop med andra samlingar…" }).click();
    await page
      .getByRole("dialog")
      .getByRole("checkbox", { name: /Åttiotalet/ })
      .click();
    await page.getByRole("button", { name: "Slå ihop med en samling" }).click();
    await expect(page.getByText("1 album lades till, 1 samling lades i papperskorgen")).toBeVisible();
    // The form has the new album too, so that saving does not undo the merge
    await expect(page.getByRole("button", { name: /^Ta bort Opublicerat album/ })).toBeVisible();

    await page.getByRole("button", { name: "Dela upp samlingen…" }).click();
    await page.getByLabel("Titel på den nya samlingen").fill("De första åren");
    await page.getByRole("dialog").getByRole("checkbox", { name: /Nobel/ }).click();
    await page.getByRole("button", { name: "Flytta 1 album" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "De första åren" })).toBeVisible();

    await page.goto("/manage/collections");
    await expect(page.getByRole("link", { name: "Åttiotalet" })).toHaveCount(0);
    await page.goto("/manage/trash");
    await expect(page.getByRole("listitem").filter({ hasText: "Åttiotalet" })).toContainText("1 album");
    await expect(page.getByRole("button", { name: "Radera" })).toHaveCount(0);
    await page.getByRole("button", { name: "Återställ" }).click();
    await expect(page.getByText("Papperskorgen är tom.")).toBeVisible();
    await page.goto("/manage/collections");
    await expect(page.getByRole("link", { name: "Åttiotalet" })).toBeVisible();
  });

  test("a collection goes to the trash, where only an admin deletes it", async ({ page, loginAs }) => {
    await loginAs("admin");
    await page.goto("/manage/collections/new");
    await page.getByLabel("Titel").fill("Nobel genom åren");
    await page.getByRole("button", { name: "Skapa" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Nobel genom åren" })).toBeVisible();
    await page.getByRole("button", { name: "Lägg i papperskorgen" }).click();
    await answerDialog(page, "Lägg i papperskorgen");
    await expect(page).toHaveURL(/\/manage\/collections$/);
    await expect(page.getByText("Det finns inga samlingar ännu.")).toBeVisible();

    await page.goto("/manage/trash");
    await page
      .getByRole("listitem")
      .filter({ hasText: "Nobel genom åren" })
      .getByRole("button", { name: "Radera" })
      .click();
    await answerDialog(page, "Radera");
    await expect(page.getByText("Papperskorgen är tom.")).toBeVisible();
  });

  test("the top list ranks by tabs, switches between songs and albums and says each number", async ({
    page,
    loginAs,
    mock,
  }) => {
    await loginAs("listener");
    // Something liked, as the mock starts with nobody having done anything
    await page.goto(`/albums/${uuidOf(1)}`);
    await page.getByRole("button", { name: "Gilla Ouvertyr" }).click();
    await expect(page.getByRole("button", { name: "Sluta gilla Ouvertyr" })).toBeVisible();
    // The heart changes before it is saved; leaving the page sooner could lose it
    await expect.poll(async () => (await mock.state()).starred).toHaveLength(1);
    await page.goto("/top");

    const ranking = page.getByRole("navigation", { name: "Rangordna efter" });

    await expect(ranking.getByRole("link", { name: "Högst betyg" })).toHaveAttribute("aria-current", "page");
    await ranking.getByRole("link", { name: "Mest gillat" }).click();
    await expect(page).toHaveURL(/by=LIKED/);
    await expect(page.getByRole("listitem").filter({ hasText: "Ouvertyr" })).toContainText("1 gillar");
    // Songs from many albums show the album's cover and title, not a track number
    await expect(
      page.getByRole("listitem").filter({ hasText: "Ouvertyr" }).getByRole("link", { name: "Nobel" })
    ).toBeVisible();

    await page.getByRole("navigation", { name: "Visa" }).getByRole("link", { name: "Album" }).click();
    await expect(page).toHaveURL(/what=albums/);
    await expect(page).toHaveURL(/by=LIKED/);
  });
});

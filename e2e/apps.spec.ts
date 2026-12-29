import { answerDialog, expect, test } from "./fixtures";

test.describe("My apps", () => {
  test("creates an app password, shows it once and revokes it", async ({ page, loginAs }) => {
    await loginAs("listener");
    await page.goto("/apps");

    await expect(page.getByLabel("Användarnamn", { exact: true })).toHaveValue("lisa@example.org");
    await page.getByLabel("Namn", { exact: true }).first().fill("Telefon, Symfonium");
    await page.getByRole("button", { name: "Skapa applösenord" }).click();
    await expect(page.getByText("Applösenordet är skapat")).toBeVisible();
    await expect(page.getByLabel("Lösenord", { exact: true })).toHaveValue("abcd-efgh-ijkm-npqr-stuv-wxyz");
    await page.getByRole("button", { name: "Klar" }).click();
    await expect(page.getByText("Telefon, Symfonium")).toBeVisible();

    await page.getByRole("button", { name: "Återkalla" }).click();
    await answerDialog(page, "Bekräfta");
    await expect(page.getByText("Telefon, Symfonium")).toHaveCount(0);
  });

  test("creates an API key, shows it once and revokes it", async ({ page, loginAs }) => {
    await loginAs("listener");
    await page.goto("/apps");

    await page.getByLabel("Namn", { exact: true }).last().fill("Feishin");
    await page.getByRole("button", { name: "Skapa API-nyckel" }).click();
    await expect(page.getByText("API-nyckeln är skapad")).toBeVisible();
    await expect(page.getByLabel("API-nyckel", { exact: true })).toHaveValue("e2e-api-key-0123456789abcdef");
    await page.getByRole("button", { name: "Klar" }).click();
    await expect(page.getByText("Feishin")).toBeVisible();

    await page.getByRole("button", { name: "Återkalla" }).click();
    await answerDialog(page, "Bekräfta");
    await expect(page.getByText("Feishin")).toHaveCount(0);
  });

  test("tells a user locked out of the apps so, and until when", async ({ page, loginAs, mock }) => {
    await loginAs("listener");
    await page.goto("/apps");
    await expect(page.getByRole("heading", { name: "Ansluta en app" })).toBeVisible();
    await expect(page.getByText("Du är utelåst från apparna")).toHaveCount(0);

    await mock.appLock("2026-11-01T10:15:00Z");
    await page.reload();
    await expect(page.getByRole("alert").filter({ hasText: "Du är utelåst från apparna" })).toContainText(
      "Spärren upphör 2026-11-01 11:15"
    );
  });
});

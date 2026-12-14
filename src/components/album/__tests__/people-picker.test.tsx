import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PeoplePicker, type PersonValue, toPersonInput, toPersonValue } from "@/components/album/people-picker.client";

const searchSpexareAction = vi.hoisted(() => vi.fn());

vi.mock("@/app/(app)/manage/actions.server", () => ({ searchSpexareAction }));

const BERTIL = { id: "0190a3c4-0000-7000-8000-00000000c0de", name: "Bertil ”Basen” Basson" };

/** The picker with its value kept, as the track editor keeps it; the value is shown for the test to read. */
function Harness({ initial = [] }: { initial?: PersonValue[] }) {
  const [value, setValue] = useState<PersonValue[]>(initial);

  return (
    <>
      <PeoplePicker
        label="Medverkande"
        value={value}
        onChange={setValue}
      />
      <output data-testid="value">{JSON.stringify(value.map(toPersonInput))}</output>
      <button type="button">Elsewhere</button>
    </>
  );
}

const value = () => JSON.parse(screen.getByTestId("value").textContent ?? "[]");

describe("PeoplePicker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    searchSpexareAction.mockResolvedValue({ ok: true, data: [BERTIL] });
  });

  it("credits a spexare picked from Spexregister by id", async () => {
    render(<Harness />);

    await userEvent.type(screen.getByLabelText("Medverkande"), "basen");
    await waitFor(() => expect(searchSpexareAction).toHaveBeenLastCalledWith("basen"));
    await userEvent.click(await screen.findByRole("button", { name: /Bertil.*Basen.*Basson/ }));

    expect(value()).toEqual([{ spexareId: BERTIL.id }]);
    expect(screen.getByLabelText("Medverkande")).toHaveValue("");
  });

  it("adds a name typed and left, or entered, as written, so that nothing typed is lost", async () => {
    render(<Harness initial={[toPersonValue({ name: null, spexareId: "0190a3c4-0000-7000-8000-000000000001" })]} />);

    // A spexare Spexregister does not name is kept as it is
    expect(screen.getByText("unnamedSpexare")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Medverkande"), "Hela ensemblen");
    await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    await userEvent.type(screen.getByLabelText("Medverkande"), "Kören{Enter}");

    expect(value()).toEqual([
      { spexareId: "0190a3c4-0000-7000-8000-000000000001" },
      { name: "Hela ensemblen" },
      { name: "Kören" },
    ]);
  });
});

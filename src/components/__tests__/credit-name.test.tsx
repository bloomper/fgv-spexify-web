import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CreditName } from "@/components/credit-name";

describe("CreditName", () => {
  it("sets off each nickname between the given names and the surname", () => {
    const { container } = render(<CreditName name="Bertil ”Basen” ”Bassen” Basson" />);

    expect(container.textContent).toBe("Bertil ”Basen” ”Bassen” Basson");
    expect([...container.querySelectorAll("[data-nickname]")].map((el) => el.textContent)).toEqual([
      "”Basen”",
      "”Bassen”",
    ]);
  });

  it("shows a name without nicknames as it is", () => {
    const { container } = render(<CreditName name="Gästarrangören" />);

    expect(container.textContent).toBe("Gästarrangören");
    expect(container.querySelector("[data-nickname]")).toBeNull();
  });
});

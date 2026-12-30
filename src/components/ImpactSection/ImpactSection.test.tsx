import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ImpactSection } from "./ImpactSection";

it("names the portfolio owner in the only main heading on mobile", () => {
  render(<ImpactSection isMobile />);

  expect(screen.getAllByRole("heading", { level: 1 })).toEqual([
    screen.getByRole("heading", {
      level: 1,
      name: "Amir Mohammad Moradi, Frontend Tech Lead",
    }),
  ]);
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
});

import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";
import { ImpactProvider } from "../ImpactProvider/ImpactProvider";
import { ImpactSlide } from "./ImpactSlide";

it("switches the accessible story without rendering its content again", () => {
  const hero = createRef<HTMLElement>();
  const Story = vi.fn(({ title }: { title: string }) => <h1>{title}</h1>);
  vi.stubGlobal("scrollY", 0);

  render(
    <section ref={hero}>
      <ImpactProvider heroRef={hero} navigationRef={{ current: 0 }} count={2}>
        <ImpactSlide index={0}>
          <Story title="Bluefors" />
        </ImpactSlide>
        <ImpactSlide index={1}>
          <Story title="AlphaSense" />
        </ImpactSlide>
      </ImpactProvider>
    </section>,
  );

  const first = screen.getByRole("heading", { name: "Bluefors" });
  expect(first).toHaveAttribute("id", "hero-title");
  Story.mockClear();
  Object.defineProperty(hero.current, "offsetHeight", { value: window.innerHeight + 1000 });
  vi.stubGlobal("scrollY", 600);
  fireEvent.scroll(window);

  expect(screen.getByRole("heading")).toHaveTextContent("AlphaSense");
  expect(screen.getByRole("heading")).toHaveAttribute("id", "hero-title");
  expect(first).not.toHaveAttribute("id");
  expect(first.closest("article")).toHaveAttribute("inert");
  expect(Story).not.toHaveBeenCalled();
});

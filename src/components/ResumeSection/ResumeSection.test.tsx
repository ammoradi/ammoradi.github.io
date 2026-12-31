import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ResumeSection } from "./ResumeSection";

describe("résumé views", () => {
  it("defaults to the cylinder and supports keyboard tab selection", () => {
    render(<ResumeSection />);
    const cylinder = screen.getByRole("tab", { name: "Cyrus Cylinder" });
    expect(cylinder).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Cyrus Cylinder" })).toBeVisible();
    fireEvent.keyDown(cylinder, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "PDF preview" })).toHaveFocus();
    expect(screen.getByRole("img", { name: /Preview of Amir/ })).toBeVisible();
    fireEvent.keyDown(screen.getByRole("tab", { name: "PDF preview" }), { key: "Home" });
    expect(cylinder).toHaveFocus();
    expect(screen.getByRole("tabpanel", { name: "Cyrus Cylinder" })).toBeVisible();
  });

  it("rolls with keys, buttons, and the position control; preserves position across tabs", () => {
    render(<ResumeSection />);
    const surface = screen.getByRole("slider", { name: "Roll the résumé cylinder" });
    expect(surface).toHaveAttribute("aria-valuenow", "13");
    fireEvent.keyDown(surface, { key: "ArrowDown" });
    expect(surface).toHaveAttribute("aria-valuenow", "19");
    fireEvent.click(screen.getByRole("button", { name: "Roll toward résumé end" }));
    expect(surface).toHaveAttribute("aria-valuenow", "31");
    fireEvent.change(screen.getByRole("slider", { name: "Résumé position" }), { target: { value: "63" } });
    fireEvent.click(screen.getByRole("tab", { name: "PDF preview" }));
    fireEvent.click(screen.getByRole("tab", { name: "Cyrus Cylinder" }));
    expect(surface).toHaveAttribute("aria-valuenow", "63");
    fireEvent.keyDown(surface, { key: "End" });
    expect(screen.getByRole("button", { name: "Roll toward résumé end" })).toBeDisabled();
    fireEvent.keyDown(surface, { key: "ArrowDown" });
    expect(surface).toHaveAttribute("aria-valuenow", "100");
    fireEvent.click(screen.getByRole("button", { name: "Reset cylinder" }));
    expect(surface).toHaveAttribute("aria-valuenow", "0");
  });

  it("rolls on wheel input and releases page scrolling at the ends", () => {
    render(<ResumeSection />);
    const surface = screen.getByRole("slider", { name: "Roll the résumé cylinder" });
    fireEvent.keyDown(surface, { key: "Home" });
    expect(fireEvent.wheel(surface, { deltaY: -100, cancelable: true })).toBe(true);
    expect(fireEvent.wheel(surface, { deltaY: 180, cancelable: true })).toBe(false);
    expect(surface).toHaveAttribute("aria-valuenow", "10");
    fireEvent.keyDown(surface, { key: "End" });
    expect(fireEvent.wheel(surface, { deltaY: 100, cancelable: true })).toBe(true);
    fireEvent.wheel(surface, { deltaY: -100, ctrlKey: true });
    expect(surface).toHaveAttribute("aria-valuenow", "100");
  });
});

describe("résumé cylinder loading", () => {
  let images: { onload?: () => void }[];

  function scrollTo(position: number) {
    vi.stubGlobal("scrollY", position);
    fireEvent.scroll(window);
  }

  beforeEach(() => {
    images = [];
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(6000);
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockReturnValue(3000);
    vi.stubGlobal("scrollY", 0);
    vi.stubGlobal("Image", class {
      onload?: () => void;
      set src(_: string) { images.push(this); }
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it("waits until the visitor leaves Impact, then loads only once", () => {
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage() {}, getImageData: () => ({ data: [] }), putImageData() {},
    } as never);
    render(<ResumeSection />);
    scrollTo(2000);
    expect(images).toHaveLength(0);
    scrollTo(3000);
    expect(images).toHaveLength(1);
    act(() => images[0].onload?.());
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    scrollTo(0);
    scrollTo(3000);
    fireEvent.click(screen.getByRole("tab", { name: "PDF preview" }));
    fireEvent.click(screen.getByRole("tab", { name: "Cyrus Cylinder" }));
    expect(images).toHaveLength(1);
  });

  it("loads when the page opens at a later section", () => {
    vi.stubGlobal("scrollY", 3000);
    render(<ResumeSection />);
    expect(images).toHaveLength(1);
  });

  it("on mobile, loads only when the cylinder tab is opened", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(<ResumeSection />);
    scrollTo(3000);
    expect(images).toHaveLength(0);
    fireEvent.click(screen.getByRole("tab", { name: "Cyrus Cylinder" }));
    expect(images).toHaveLength(1);
  });
});

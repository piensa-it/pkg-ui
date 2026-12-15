import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Marquee } from "@/components/ui/marquee";

const items = ["Deliver", "AdapterDian", "CoreLink"];

function renderMarquee(props: Partial<React.ComponentProps<typeof Marquee>> = {}) {
  return render(
    <Marquee label="Productos" {...props}>
      {items.map((name) => (
        <a key={name} href={`#${name}`}>
          {name}
        </a>
      ))}
    </Marquee>,
  );
}

function mockReducedMotion(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: matches && query.includes("prefers-reduced-motion"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("Marquee", () => {
  it("muestra los elementos dentro de una región con nombre accesible", () => {
    renderMarquee();
    const region = screen.getByRole("region", { name: "Productos" });
    expect(within(region).getAllByText("Deliver").length).toBeGreaterThanOrEqual(1);
    expect(within(region).getAllByRole("link", { name: "CoreLink" })).toHaveLength(1);
  });

  it("el botón de pausa alterna data-paused y su etiqueta", () => {
    renderMarquee();
    const region = screen.getByRole("region", { name: "Productos" });
    expect(region).not.toHaveAttribute("data-paused");

    fireEvent.click(screen.getByRole("button", { name: "Pausar cinta" }));
    expect(region).toHaveAttribute("data-paused");
    const play = screen.getByRole("button", { name: "Reanudar cinta" });

    fireEvent.click(play);
    expect(region).not.toHaveAttribute("data-paused");
    expect(screen.getByRole("button", { name: "Pausar cinta" })).toBeInTheDocument();
  });

  it("acepta textos de pausa traducidos", () => {
    renderMarquee({ pauseLabel: "Pause ribbon", playLabel: "Resume ribbon" });
    fireEvent.click(screen.getByRole("button", { name: "Pause ribbon" }));
    expect(screen.getByRole("button", { name: "Resume ribbon" })).toBeInTheDocument();
  });

  it("se pausa con el cursor y al recibir foco dentro, y retoma al salir", () => {
    renderMarquee();
    const region = screen.getByRole("region", { name: "Productos" });

    fireEvent.mouseEnter(region);
    expect(region).toHaveAttribute("data-paused");
    fireEvent.mouseLeave(region);
    expect(region).not.toHaveAttribute("data-paused");

    const link = screen.getAllByRole("link", { name: "Deliver" })[0];
    fireEvent.focus(link);
    expect(region).toHaveAttribute("data-paused");
    fireEvent.blur(link, { relatedTarget: document.body });
    expect(region).not.toHaveAttribute("data-paused");
  });

  it("pauseOnHover={false} ignora el cursor", () => {
    renderMarquee({ pauseOnHover: false });
    const region = screen.getByRole("region", { name: "Productos" });
    fireEvent.mouseEnter(region);
    expect(region).not.toHaveAttribute("data-paused");
  });

  it("mantiene la pausa manual al sacar el cursor", () => {
    renderMarquee();
    const region = screen.getByRole("region", { name: "Productos" });
    fireEvent.click(screen.getByRole("button", { name: "Pausar cinta" }));
    fireEvent.mouseEnter(region);
    fireEvent.mouseLeave(region);
    expect(region).toHaveAttribute("data-paused");
  });

  it("las copias van aria-hidden e inert", () => {
    const { container } = renderMarquee();
    const clones = container.querySelectorAll("[data-part='content'][data-clone]");
    expect(clones.length).toBeGreaterThanOrEqual(1);
    clones.forEach((clone) => {
      expect(clone).toHaveAttribute("aria-hidden", "true");
      expect(clone.hasAttribute("inert")).toBe(true);
    });
    const original = container.querySelector("[data-part='content']:not([data-clone])");
    expect(original?.hasAttribute("inert")).toBe(false);
  });

  it("con prefers-reduced-motion no hay copias ni botón y el contenido se recorre con scroll", () => {
    mockReducedMotion(true);
    const { container } = renderMarquee();
    const region = screen.getByRole("region", { name: "Productos" });
    expect(container.querySelector("[data-clone]")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(region).toHaveClass("overflow-x-auto");
    expect(screen.getAllByRole("link")).toHaveLength(items.length);
  });

  it.each([false, true])("className y ref van al mismo elemento más externo (reducedMotion=%s)", (reduced) => {
    mockReducedMotion(reduced);
    const ref = { current: null as HTMLDivElement | null };
    const { container } = renderMarquee({ className: "mi-clase", ref });
    const outermost = container.firstElementChild as HTMLElement;
    expect(outermost).toHaveClass("mi-clase");
    expect(ref.current).toBe(outermost);
  });
});

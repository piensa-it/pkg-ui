import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Reveal } from "@/components/ui/reveal";

type Entry = { target: Element; isIntersecting: boolean };

let lastCallback: ((entries: Entry[]) => void) | null = null;
const disconnect = vi.fn();
const unobserve = vi.fn();

class MockIntersectionObserver {
  constructor(callback: (entries: Entry[]) => void) {
    lastCallback = callback;
  }
  observe() {}
  unobserve = unobserve;
  disconnect = disconnect;
}

describe("Reveal", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    lastCallback = null;
    disconnect.mockClear();
    unobserve.mockClear();
    document.documentElement.removeAttribute("data-reveal-ready");
  });

  // Adaptada (#242): antes verificaba `data-ui-reveal`/`data-ui-motion`, detalles
  // internos; ahora Reveal comparte con el script los atributos `data-reveal`.
  it("queda pendiente hasta entrar al viewport y entonces se marca revelado", () => {
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    render(<Reveal data-testid="bloque">Contenido</Reveal>);

    const el = screen.getByTestId("bloque");
    expect(el).toHaveAttribute("data-reveal");
    expect(el).not.toHaveAttribute("data-revealed");

    act(() => lastCallback?.([{ target: el, isIntersecting: true }]));
    expect(el).toHaveAttribute("data-revealed", "true");
    // once=true por defecto: al revelarse deja de observar.
    expect(unobserve).toHaveBeenCalledWith(el);
  });

  it("con once=false vuelve a ocultarse al salir", () => {
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    render(<Reveal once={false} data-testid="bloque">Contenido</Reveal>);
    const el = screen.getByTestId("bloque");
    act(() => lastCallback?.([{ target: el, isIntersecting: true }]));
    expect(el).toHaveAttribute("data-revealed", "true");
    expect(unobserve).not.toHaveBeenCalled();
    act(() => lastCallback?.([{ target: el, isIntersecting: false }]));
    expect(el).not.toHaveAttribute("data-revealed");
  });

  it("sin IntersectionObserver el contenido queda visible", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<Reveal data-testid="bloque">Contenido</Reveal>);
    // Sin el marcador en <html> el CSS no oculta nada: el contenido se ve.
    expect(screen.getByTestId("bloque")).toBeVisible();
    expect(document.documentElement).not.toHaveAttribute("data-reveal-ready");
  });
});

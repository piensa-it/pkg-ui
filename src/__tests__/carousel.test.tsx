import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Carousel } from "@/components/ui/carousel";

// jsdom no tiene layout: se simula el de Ark (una tarjeta de 300 px por posición
// de snap en una pista de 300 px) para que mida páginas como en un navegador.
// Con `fits`, la pista no desborda y todas las posiciones se recortan a 0.
const layout = { fits: false };
const isPart = (el: Element, part: string) => el.getAttribute("data-part") === part;

function mockLayout() {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const index = isPart(this, "item") ? Number(this.getAttribute("data-index")) : 0;
    const left = index * 300;
    return { left, right: left + 300, top: 0, bottom: 100, width: 300, height: 100, x: left, y: 0, toJSON() {} } as DOMRect;
  });
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get: () => 300 });
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    configurable: true,
    get(this: HTMLElement) {
      return isPart(this, "item-group") && !layout.fits ? 1500 : 300;
    },
  });
  const original = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((el: Element, pseudo?: string | null) => {
    const style = original(el, pseudo);
    return new Proxy(style, {
      get(target, prop) {
        if (prop === "getPropertyValue") {
          return (name: string) =>
            name === "scroll-snap-align" && isPart(el, "item") ? "start" : target.getPropertyValue(name);
        }
        const value = Reflect.get(target, prop);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
  });
}

const observers: Array<{ callback: IntersectionObserverCallback; targets: Element[] }> = [];

class IntersectionObserverMock {
  targets: Element[] = [];
  constructor(public callback: IntersectionObserverCallback) {
    observers.push(this);
  }
  observe(target: Element) {
    this.targets.push(target);
  }
  unobserve() {}
  disconnect() {
    this.targets = [];
  }
  takeRecords() {
    return [];
  }
}

function setOnScreen(isIntersecting: boolean) {
  act(() => {
    for (const observer of observers) {
      const root = observer.targets.find((el) => el.hasAttribute("data-ui-carousel"));
      if (root) observer.callback([{ isIntersecting, target: root } as IntersectionObserverEntry], observer as never);
    }
  });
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

async function renderCarousel(props: Partial<React.ComponentProps<typeof Carousel>> = {}) {
  const view = render(
    <Carousel label="Testimonios" {...props}>
      {[1, 2, 3, 4, 5].map((n) => (
        <p key={n}>Tarjeta {n}</p>
      ))}
    </Carousel>,
  );
  // Ark mide las páginas dentro de requestAnimationFrame: se deja correr antes de mirar.
  await tick(50);
  return view;
}

const tick = (ms = 0) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

const dot = (n: number) => screen.getByRole("button", { name: `Ir a la tarjeta ${n} de 5` });
const isCurrent = (n: number) => dot(n).hasAttribute("data-current");
const group = () => screen.getByRole("region", { name: "Testimonios" }).querySelector("[data-part='item-group']") as HTMLElement;

beforeEach(() => {
  layout.fits = false;
  mockLayout();
  observers.length = 0;
  vi.stubGlobal("IntersectionObserver", IntersectionObserverMock);
  vi.useFakeTimers();
  // rAF sobre el reloj falso, para que `advanceTimersByTime` también mueva a Ark.
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => setTimeout(() => cb(Date.now()), 16));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => clearTimeout(id));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Carousel", () => {
  it("es una región de carrusel con nombre y tarjetas con rol de diapositiva", async () => {
    await renderCarousel();
    const region = screen.getByRole("region", { name: "Testimonios" });
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    const slides = region.querySelectorAll("[data-part='item']");
    expect(slides).toHaveLength(5);
    expect(slides[0]).toHaveAttribute("role", "group");
    expect(slides[0]).toHaveAttribute("aria-roledescription", "slide");
    expect(slides[0]).toHaveAttribute("aria-label", "1 de 5");
  });

  it("navega con flechas y puntos, y los controles reflejan la posición", async () => {
    await renderCarousel();
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
    expect(isCurrent(1)).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));

    await tick();
    expect(isCurrent(2)).toBe(true);
    expect(screen.getByRole("button", { name: "Anterior" })).toBeEnabled();

    fireEvent.click(dot(5));

    await tick();
    expect(isCurrent(5)).toBe(true);
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));

    await tick();
    expect(isCurrent(4)).toBe(true);
  });

  it("con loop las flechas no se apagan en los extremos", async () => {
    await renderCarousel({ loop: true });
    expect(screen.getByRole("button", { name: "Anterior" })).toBeEnabled();
  });

  it("si todo cabe no hay flechas, puntos ni botón de pausa", async () => {
    layout.fits = true;
    await renderCarousel({ autoplay: true });
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("acepta etiquetas traducidas", async () => {
    await renderCarousel({
      autoplay: true,
      labels: { next: "Next", pause: "Pause", goTo: (n, total) => `Go to ${n}/${total}`, slide: (n, t) => `${n} of ${t}` },
    });
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go to 2/5" })).toBeInTheDocument();
    expect(group().querySelector("[data-part='item']")).toHaveAttribute("aria-label", "1 of 5");
  });

  describe("avance automático", () => {
    it("sin autoplay no avanza ni muestra botón de pausa", async () => {
      await renderCarousel();
      setOnScreen(true);
      await tick(30000);
      expect(isCurrent(1)).toBe(true);
      expect(screen.queryByRole("button", { name: /avance automático/ })).toBeNull();
    });

    it("avanza una tarjeta cada 7 s, y al final vuelve al inicio", async () => {
      await renderCarousel({ autoplay: true });
      setOnScreen(true);
      await tick(6999);
      expect(isCurrent(1)).toBe(true);
      await tick(1);
      expect(isCurrent(2)).toBe(true);
      await tick(7000);
      await tick(7000);
      await tick(7000);
      expect(isCurrent(5)).toBe(true);
      await tick(7000);
      expect(isCurrent(1)).toBe(true);
    });

    it("respeta un intervalo propio", async () => {
      await renderCarousel({ autoplay: { interval: 2000 } });
      setOnScreen(true);
      await tick(2000);
      expect(isCurrent(2)).toBe(true);
    });

    it("no avanza fuera de pantalla ni con la pestaña oculta", async () => {
      await renderCarousel({ autoplay: true });
      await tick(14000);
      expect(isCurrent(1)).toBe(true);

      setOnScreen(true);
      Object.defineProperty(document, "hidden", { configurable: true, value: true });
      await act(async () => void document.dispatchEvent(new Event("visibilitychange")));
      await tick(14000);
      expect(isCurrent(1)).toBe(true);

      Object.defineProperty(document, "hidden", { configurable: true, value: false });
      await act(async () => void document.dispatchEvent(new Event("visibilitychange")));
      await tick(7000);
      expect(isCurrent(2)).toBe(true);
    });

    it("se pausa con el cursor encima y con el foco dentro, y sigue al salir", async () => {
      await renderCarousel({ autoplay: true });
      setOnScreen(true);

      fireEvent.mouseEnter(group());

      await tick();
      await tick(14000);
      expect(isCurrent(1)).toBe(true);
      fireEvent.mouseLeave(group());
      await tick();

      await act(async () => void group().focus());
      await tick(14000);
      expect(isCurrent(1)).toBe(true);
      await act(async () => void group().blur());

      await tick(7000);
      expect(isCurrent(2)).toBe(true);
    });

    it("se detiene del todo tras usar flechas o puntos", async () => {
      await renderCarousel({ autoplay: true });
      setOnScreen(true);
      fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
      await tick();
      expect(isCurrent(2)).toBe(true);
      await tick(30000);
      expect(isCurrent(2)).toBe(true);
      expect(screen.getByRole("button", { name: "Reanudar avance automático" })).toBeInTheDocument();
    });

    it("se detiene del todo tras usar el teclado", async () => {
      await renderCarousel({ autoplay: true });
      setOnScreen(true);
      fireEvent.keyDown(group(), { key: "ArrowRight" });
      await tick();
      await tick(30000);
      expect(isCurrent(2)).toBe(false);
      expect(isCurrent(1)).toBe(true);
    });

    it("los manejadores del consumidor se suman a los internos", async () => {
      const onKeyDown = vi.fn();
      const onFocus = vi.fn();
      const onBlur = vi.fn();
      await renderCarousel({ autoplay: true, onKeyDown, onFocus, onBlur });
      setOnScreen(true);

      await act(async () => void group().focus());
      expect(onFocus).toHaveBeenCalled();
      await tick(14000);
      expect(isCurrent(1)).toBe(true); // el foco interno sigue pausando
      await act(async () => void group().blur());
      expect(onBlur).toHaveBeenCalled();

      fireEvent.keyDown(group(), { key: "ArrowRight" });
      expect(onKeyDown).toHaveBeenCalled();
      await tick();
      await tick(30000);
      expect(isCurrent(2)).toBe(false);
      expect(screen.getByRole("button", { name: "Reanudar avance automático" })).toBeInTheDocument();
    });

    it("la rueda vertical NO lo detiene; la horizontal sí", async () => {
      await renderCarousel({ autoplay: true });
      setOnScreen(true);

      fireEvent.wheel(group(), { deltaY: 120, deltaX: 0 });

      await tick();
      fireEvent.wheel(group(), { deltaY: 120, deltaX: 10 });
      await tick();
      await tick(7000);
      expect(isCurrent(2)).toBe(true);

      fireEvent.wheel(group(), { deltaX: 80, deltaY: 2 });

      await tick();
      await tick(30000);
      expect(isCurrent(2)).toBe(true);
    });

    it("un toque horizontal lo detiene; uno vertical no", async () => {
      await renderCarousel({ autoplay: true });
      setOnScreen(true);

      fireEvent.touchStart(group(), { touches: [{ clientX: 100, clientY: 100 }] });

      await tick();
      fireEvent.touchMove(group(), { touches: [{ clientX: 102, clientY: 180 }] });
      await tick();
      await tick(7000);
      expect(isCurrent(2)).toBe(true);

      fireEvent.touchStart(group(), { touches: [{ clientX: 100, clientY: 100 }] });

      await tick();
      fireEvent.touchMove(group(), { touches: [{ clientX: 40, clientY: 104 }] });
      await tick();
      await tick(30000);
      expect(isCurrent(2)).toBe(true);
    });

    it("el botón de pausa detiene y reanuda", async () => {
      await renderCarousel({ autoplay: true });
      setOnScreen(true);

      fireEvent.click(screen.getByRole("button", { name: "Pausar avance automático" }));

      await tick();
      await tick(30000);
      expect(isCurrent(1)).toBe(true);

      fireEvent.click(screen.getByRole("button", { name: "Reanudar avance automático" }));

      await tick();
      await tick(7000);
      expect(isCurrent(2)).toBe(true);
      expect(screen.getByRole("button", { name: "Pausar avance automático" })).toBeInTheDocument();
    });

    it("con reduced motion no avanza y no hay botón de pausa", async () => {
      mockReducedMotion(true);
      await renderCarousel({ autoplay: true });
      setOnScreen(true);
      await tick(30000);
      expect(isCurrent(1)).toBe(true);
      expect(screen.queryByRole("button", { name: /avance automático/ })).toBeNull();
      // La navegación manual sigue disponible.
      expect(screen.getByRole("button", { name: "Siguiente" })).toBeInTheDocument();
    });
  });
});

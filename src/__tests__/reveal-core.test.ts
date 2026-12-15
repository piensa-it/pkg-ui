import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { observeReveal } from "@/lib/reveal-core";

type Entry = { target: Element; isIntersecting: boolean };

const instances: MockIO[] = [];
class MockIO {
  observed = new Set<Element>();
  options: IntersectionObserverInit | undefined;
  constructor(public callback: (entries: Entry[]) => void, options?: IntersectionObserverInit) {
    this.options = options;
    instances.push(this);
  }
  observe = (el: Element) => void this.observed.add(el);
  unobserve = vi.fn((el: Element) => void this.observed.delete(el));
  disconnect = vi.fn();
}

const page = (html: string) => {
  document.body.innerHTML = html;
  return document.body;
};

describe("observeReveal", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    instances.length = 0;
    document.body.innerHTML = "";
  });

  it("usa UN solo observador para todos los elementos", () => {
    vi.stubGlobal("IntersectionObserver", MockIO);
    page(Array.from({ length: 20 }, () => "<section data-reveal></section>").join(""));
    observeReveal();
    expect(instances).toHaveLength(1);
    expect(instances[0].observed.size).toBe(20);
    expect(instances[0].options?.rootMargin).toBe("0px 0px -10% 0px");
    expect(document.querySelectorAll("[data-reveal-armed]")).toHaveLength(20);
  });

  it("un elemento ya visible al armarse se revela de inmediato, sin pasar por oculto", () => {
    vi.stubGlobal("IntersectionObserver", MockIO);
    const root = page('<section data-reveal id="a"></section><section data-reveal id="b"></section>');
    const a = root.querySelector("#a")!;
    vi.spyOn(a, "getBoundingClientRect").mockReturnValue({ top: 100, bottom: 300 } as DOMRect);
    observeReveal(root);
    expect(a).toHaveAttribute("data-reveal-armed");
    expect(a).toHaveAttribute("data-revealed", "true");
    expect(root.querySelector("#b")).not.toHaveAttribute("data-revealed");
    // once: el ya revelado no se observa más.
    expect(instances[0].observed.has(a)).toBe(false);
  });

  it("marca data-revealed al intersectar y deja de observar (once)", () => {
    vi.stubGlobal("IntersectionObserver", MockIO);
    const root = page('<section data-reveal id="a"></section>');
    observeReveal(root);
    const el = root.querySelector("#a")!;
    instances[0].callback([{ target: el, isIntersecting: true }]);
    expect(el).toHaveAttribute("data-revealed", "true");
    expect(instances[0].unobserve).toHaveBeenCalledWith(el);
  });

  it("data-reveal-once=false sigue observando y oculta al salir", () => {
    vi.stubGlobal("IntersectionObserver", MockIO);
    const root = page('<section data-reveal data-reveal-once="false" id="a"></section>');
    observeReveal(root);
    const el = root.querySelector("#a")!;
    instances[0].callback([{ target: el, isIntersecting: true }]);
    expect(instances[0].unobserve).not.toHaveBeenCalled();
    instances[0].callback([{ target: el, isIntersecting: false }]);
    expect(el).not.toHaveAttribute("data-revealed");
  });

  it("la limpieza desconecta el observador", () => {
    vi.stubGlobal("IntersectionObserver", MockIO);
    page("<section data-reveal></section>");
    observeReveal()();
    expect(instances[0].disconnect).toHaveBeenCalled();
  });

  it("sin IntersectionObserver no falla ni oculta nada", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    page("<section data-reveal></section>");
    expect(() => observeReveal()()).not.toThrow();
    expect(document.querySelector("[data-reveal]")).not.toHaveAttribute("data-reveal-armed");
  });

  it("src/reveal.ts y el núcleo no importan React", () => {
    for (const file of ["src/reveal.ts", "src/lib/reveal-core.ts"]) {
      const source = readFileSync(path.resolve(process.cwd(), file), "utf8");
      expect(source).not.toMatch(/from\s+["']react/);
      expect(source).not.toMatch(/import\s+["']react/);
      // Tampoco por rutas internas que arrastren React (`@/components`, `./components`).
      expect(source).not.toMatch(/from\s+["'](@\/components|\.\/components)/);
    }
  });
});

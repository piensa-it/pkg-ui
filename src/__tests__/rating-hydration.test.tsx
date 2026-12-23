import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { TestimonialCard } from "@/components/marketing/testimonial-card";
import { Rating } from "@/components/ui/rating";

/**
 * #245: el aviso de hidratación por `caret-color` no salía de `Rating`. Las
 * capturas de Playwright ponen `caret-color: transparent` en cada `<input>`
 * mientras disparan; si una isla se hidrata en ese instante, React ve un
 * `style` que no estaba en el HTML de servidor.
 */
describe("Rating al hidratar", () => {
  let container: HTMLDivElement;
  let root: Root | undefined;
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.append(container);
    consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(async () => {
    await React.act(async () => root?.unmount());
    root = undefined;
    container.remove();
    consoleError.mockRestore();
  });

  async function hydrate(ui: React.ReactElement, beforeHydration?: () => void) {
    container.innerHTML = renderToString(ui);
    // Solo cuenta lo que se avisa al hidratar. Con React 18, `renderToString`
    // dentro de jsdom avisa de `useLayoutEffect`: Ark ve un `document` y cree
    // que está en el navegador, cosa que en un servidor real no pasa.
    consoleError.mockClear();
    beforeHydration?.();
    await React.act(async () => {
      root = hydrateRoot(container, ui);
    });
  }

  it.each([
    ["Rating en solo lectura", <Rating value={4} readOnly />],
    ["Rating interactivo", <Rating defaultValue={4} />],
    [
      "TestimonialCard",
      <TestimonialCard quote="Muy bueno" author={{ name: "Ana Ruiz" }} rating={5} sourceUrl="https://example.com" sourceLabel="Ver fuente" />,
    ],
  ])("%s no deja avisos en consola", async (_name, ui) => {
    await hydrate(ui);
    expect(container.querySelector("[data-scope='rating-group']")).not.toBeNull();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("control: un `caret-color` puesto desde fuera antes de hidratar sí se detecta", async () => {
    await hydrate(<Rating value={4} readOnly />, () => {
      container.querySelector("input")!.style.setProperty("caret-color", "transparent", "important");
    });
    // React 19 muestra el estilo; React 18 solo nombra el atributo que sobra.
    expect(consoleError.mock.calls.flat().map(String).join(" ")).toMatch(
      /caret-color|Extra attributes from the server.*style/s,
    );
  });
});

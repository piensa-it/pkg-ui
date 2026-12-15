// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";

import { Marquee } from "@/components/ui/marquee";

describe("Marquee en servidor", () => {
  it("el HTML de servidor ya trae los elementos en fila, sin hidratar", () => {
    const html = renderToString(
      <Marquee label="Productos">
        <span>Deliver</span>
        <span>AdapterDian</span>
      </Marquee>,
    );
    expect(html).toContain("Deliver");
    expect(html).toContain("AdapterDian");
    expect(html).toContain('aria-label="Productos"');
    // Sin hidratar no hay animación: la copia ya sale inerte.
    expect(html).not.toContain("data-ready");
    expect(html).toMatch(/inert/);
  });
});

// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";

import { Carousel } from "@/components/ui/carousel";

describe("Carousel en servidor", () => {
  const html = renderToString(
    <Carousel label="Testimonios" autoplay slidesPerPage={{ base: 1, lg: 3 }}>
      <p>Primera</p>
      <p>Segunda</p>
    </Carousel>,
  );

  it("trae las tarjetas en una pista con scroll-snap horizontal, sin hidratar", () => {
    expect(html).toContain("Primera");
    expect(html).toContain("Segunda");
    expect(html).toContain('aria-label="Testimonios"');
    expect(html).toMatch(/scroll-snap-type:\s*x mandatory/);
    expect(html).toMatch(/overflow-x:\s*auto/);
    expect(html).toContain("--carousel-spp-lg:3");
  });

  it("sin JavaScript no hay controles inútiles y las tarjetas no quedan ocultas", () => {
    expect(html).not.toContain("<button");
    expect(html).not.toContain('aria-hidden="true"');
  });
});

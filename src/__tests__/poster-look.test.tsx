import { describe, expect, it } from "vitest";
import { buttonVariants } from "../lib/recipes/button";
import { cn } from "../lib/utils";

/**
 * Estilo `poster`: las recetas no saben de estilos, solo leen tokens. Aquí se
 * fija que lean los tokens correctos; `design-tokens.test.ts` fija sus valores.
 */
describe("Button lee la sombra y la pulsación del estilo", () => {
  for (const variant of ["solid", "surface", "destructive"] as const) {
    it(`${variant}: sombra y pulsación por token`, () => {
      const classes = buttonVariants({ variant }).split(" ");
      expect(classes).toContain("shadow-[var(--shadow-control,var(--shadow-sm))]");
      expect(classes).toContain("active:[--shadow-control:var(--shadow-control-active)]");
      expect(classes).toContain("active:translate-x-(--press-offset)");
      expect(classes).toContain("active:translate-y-(--press-offset)");
      expect(classes).not.toContain("shadow-sm");
    });
  }

  for (const variant of ["outline", "subtle", "plain", "link"] as const) {
    it(`${variant}: sin sombra de control`, () => {
      expect(buttonVariants({ variant })).not.toContain("--shadow-control");
    });
  }

  it("un className del consumidor sigue pudiendo quitar la sombra", () => {
    const classes = cn(buttonVariants({ variant: "solid" }), "shadow-none").split(" ");
    expect(classes).not.toContain("shadow-[var(--shadow-control,var(--shadow-sm))]");
    expect(classes).toContain("shadow-none");
    expect(classes.filter((c) => c.startsWith("shadow-["))).toEqual([]);
  });
});

import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buttonVariants } from "../lib/recipes/button";
import { PosterMatrixView } from "../docs/poster-matrix";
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
      // `transform`, no `translate-*`: no pisa el `translate` propio del consumidor.
      expect(classes).toContain("active:[transform:translate(var(--press-offset),var(--press-offset))]");
      expect(classes.some((c) => c.includes("translate-x") || c.includes("translate-y"))).toBe(false);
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

/**
 * Cada pieza con borde de contenedor o de control debe usar el grosor del
 * token. Se lee la fuente: una regresión es volver a escribir `border` a secas
 * en estas líneas.
 */
const PIEZAS: Array<[string, RegExp]> = [
  ["src/components/ui/card.tsx", /rounded-lg border-\(length:--stroke\) border-raised-border/],
  ["src/components/ui/stat.tsx", /rounded-lg border-\(length:--stroke\) bg-raised/],
  ["src/components/ui/data-table.tsx", /rounded-lg border-\(length:--stroke\) border-raised-border bg-card/],
  ["src/components/ui/dialog.tsx", /rounded-t-xl border-\(length:--stroke\) border-surface-border/],
  ["src/components/ui/popover.tsx", /rounded-lg border-\(length:--stroke\) border-surface-border/],
  ["src/components/ui/sheet.tsx", /"border-r-\(length:--stroke\)"/],
  ["src/lib/recipes/field-control.ts", /outline: "border-\(length:--stroke\) border-input/],
  ["src/lib/recipes/input.ts", /outline: "border-\(length:--stroke\) border-input/],
  ["src/lib/recipes/button.ts", /`border-\(length:--stroke\) border-surface-border/],
  ["src/lib/recipes/button.ts", /"border-\(length:--stroke\) border-input bg-transparent text-foreground/],
];

describe("el grosor del borde sale de --stroke", () => {
  for (const [file, pattern] of PIEZAS) {
    it(file, () => {
      expect(readFileSync(path.resolve(process.cwd(), file), "utf8")).toMatch(pattern);
    });
  }
});

describe("matriz de estilos", () => {
  it("la matriz pinta formulario, tablero y landing en classic y en poster", () => {
    render(<PosterMatrixView />);
    expect(screen.getAllByRole("region", { name: /^(Clásico|Afiche)$/ })).toHaveLength(2);
    expect(screen.getByRole("region", { name: "Afiche" })).toHaveAttribute("data-ui-look", "poster");
    expect(screen.getAllByRole("heading", { name: "Nueva factura" })).toHaveLength(2);
    expect(screen.getAllByRole("heading", { name: "Ventas del mes" })).toHaveLength(2);
    expect(screen.getAllByRole("heading", { name: "Software que suena en tu negocio" })).toHaveLength(2);
  });
});

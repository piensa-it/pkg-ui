# Estilo `poster` e identidad de la casa — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar a `@piensa-it/ui-library` un estilo visual elegible `poster` (esquinas rectas, sombra dura, trazo de tinta, botones que se hunden, titulares en mayúscula), una fuente de titulares opcional `anton`, y dos páginas de documentación de la casa (lineamiento gráfico y voz y tono), sin cambiar un píxel a quien no los elija.

**Architecture:** Seis tokens CSS nuevos con valor de `:root` igual al render actual; los componentes pasan de clases fijas a leer esos tokens; `[data-ui-look="poster"]` en `looks.css` los redefine. La fuente es un `data-ui-font` más que solo mueve `--font-heading`. La documentación son dos MDX en Storybook.

**Tech Stack:** Tailwind CSS 4 (sintaxis `utilidad-(--token)`), CSS custom properties, React 19, Vitest 4, Playwright (capturas Linux vía Docker), Storybook 10 MDX.

**Spec:** `docs/superpowers/specs/2026-12-14-estilo-poster-identidad-casa-design.md`

**Reglas del repo que aplican a todo el plan**
- Validación dirigida: `npm run typecheck`, `npx eslint <archivos>`, `npx vitest run <archivo> --maxWorkers=1`. **No** correr `npm run pruebas` (eso es del `/ro`).
- Cada commit con `[skip ci]`, scope sin tildes, `git add` solo de los archivos de la tarea.
- Comentarios y textos en español; código en inglés.

---

## Mapa de archivos

| Archivo | Responsabilidad en este plan |
|---|---|
| `src/styles/globals.css` | Tokens nuevos en `:root`; regla base de `.font-heading`; `[data-ui-font="anton"]` |
| `src/styles/looks.css` | Bloque `poster` (claro y oscuro) y cabecera con la lista cerrada ampliada |
| `src/styles/fonts.css` | `@font-face` de Anton |
| `src/lib/recipes/button.ts` | Sombra y pulsación por token |
| `src/lib/recipes/field-control.ts`, `src/lib/recipes/input.ts` | Grosor de borde por token |
| `src/components/ui/{card,stat,data-table,dialog,sheet,popover}.tsx` | Grosor de borde por token |
| `src/lib/appearance-presets.ts` | `poster` en `BUNDLED_LOOKS`, `anton` en `FONT_PRESETS` |
| `src/components/ui/appearance-settings.tsx` | Etiqueta de `poster`; muestra de fuente en `font-heading` |
| `.storybook/preview.tsx` | `poster` y `anton` en la barra de herramientas |
| `src/__tests__/design-tokens.test.ts` | Contrato de tokens y contraste de `poster` |
| `src/__tests__/poster-look.test.tsx` (nuevo) | Recetas leen los tokens |
| `src/docs/HouseGuidelines.mdx` (nuevo) | «Casa Piensa IT/Lineamiento gráfico» |
| `src/docs/VoiceAndTone.mdx` (nuevo) | «Casa Piensa IT/Voz y tono» |
| `src/docs/poster-matrix.tsx` (nuevo) | Vista de la matriz classic vs poster |
| `src/docs/PosterShowcase.stories.tsx` (nuevo) | Story que la monta; la embebe el lineamiento |
| `tests/browser/__screenshots__/…/looks-{light,dark}-linux.png` | Únicas capturas que cambian |
| `package.json`, `CHANGELOG.md` | `@fontsource/anton`; entrada `[Unreleased]` |

---

### Task 1: Tokens nuevos en `:root` sin cambiar nada

**Files:**
- Modify: `src/styles/globals.css` (bloque `:root`, junto a `--shadow-raised`, ~línea 179; y `@layer base`)
- Test: `src/__tests__/design-tokens.test.ts`

- [ ] **Step 1: Escribir la prueba que falla**

Al final de `src/__tests__/design-tokens.test.ts`:

```ts
describe("tokens de trazo y pulsación (estilo poster)", () => {
  it("declara en :root los valores que equivalen al render de hoy", () => {
    expect(light["--stroke"]).toBe("1px");
    expect(light["--shadow-control"]).toBe("var(--shadow-sm)");
    expect(light["--shadow-control-active"]).toBe("var(--shadow-control)");
    expect(light["--press-offset"]).toBe("0px");
  });

  it("no declara --heading-* en :root: sin valor, la propiedad hereda como hoy", () => {
    expect(light["--heading-case"]).toBeUndefined();
    expect(light["--heading-tracking"]).toBeUndefined();
  });

  it("los titulares leen --heading-case y --heading-tracking", () => {
    expect(css).toMatch(
      /\.font-heading\s*\{\s*text-transform:\s*var\(--heading-case\);\s*letter-spacing:\s*var\(--heading-tracking\);\s*\}/,
    );
  });
});
```

Nota: `light` resuelve `var(--x, fallback)` a su fallback, pero `var(--shadow-sm)` sin fallback se deja literal, así que los `toBe` de arriba comparan el texto escrito.

- [ ] **Step 2: Ver que falla**

Run: `npx vitest run src/__tests__/design-tokens.test.ts --maxWorkers=1`
Expected: FAIL en los tres `it` nuevos (`expected undefined to be '1px'`, y el regex sin match).

- [ ] **Step 3: Implementar**

En `src/styles/globals.css`, dentro de `:root`, justo después de `--shadow-raised: var(--shadow-md);`:

```css
    /* Trazo y pulsación (#estilo poster). Con estos valores el render es el de
       siempre; un estilo (`data-ui-look`) los redefine. `--heading-case` y
       `--heading-tracking` NO se declaran: sin valor, `text-transform` y
       `letter-spacing` heredan, que es exactamente lo de hoy. */
    --stroke: 1px;
    --shadow-control: var(--shadow-sm);
    --shadow-control-active: var(--shadow-control);
    --press-offset: 0px;
```

Y dentro del `@layer base { … }` existente (el que empieza con `*`), al final:

```css
  /* Titulares: un estilo puede pedir mayúsculas y tracking (ver looks.css). */
  .font-heading {
    text-transform: var(--heading-case);
    letter-spacing: var(--heading-tracking);
  }
```

- [ ] **Step 4: Ver que pasa**

Run: `npx vitest run src/__tests__/design-tokens.test.ts --maxWorkers=1`
Expected: PASS (todas, incluidas las anteriores).

- [ ] **Step 5: Commit**

```bash
git add src/styles/globals.css src/__tests__/design-tokens.test.ts
git commit -m "feat(tokens): trazo, sombra de control y pulsacion como tokens, con el valor de hoy [skip ci]"
```

---

### Task 2: El botón lee sombra y pulsación del token

**Files:**
- Modify: `src/lib/recipes/button.ts:21-28`
- Test: `src/__tests__/poster-look.test.tsx` (nuevo)

- [ ] **Step 1: Escribir la prueba que falla**

Crear `src/__tests__/poster-look.test.tsx`:

```tsx
import { describe, expect, it } from "vitest";
import { buttonVariants } from "../lib/recipes/button";

/**
 * Estilo `poster`: las recetas no saben de estilos, solo leen tokens. Aquí se
 * fija que lean los tokens correctos; `design-tokens.test.ts` fija sus valores.
 */
describe("Button lee la sombra y la pulsación del estilo", () => {
  for (const variant of ["solid", "surface", "destructive"] as const) {
    it(`${variant}: sombra y pulsación por token`, () => {
      const classes = buttonVariants({ variant }).split(" ");
      expect(classes).toContain("shadow-[var(--shadow-control,var(--shadow-sm))]");
      expect(classes).toContain("active:shadow-[var(--shadow-control-active,var(--shadow-control,var(--shadow-sm)))]");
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
});
```

- [ ] **Step 2: Ver que falla**

Run: `npx vitest run src/__tests__/poster-look.test.tsx --maxWorkers=1`
Expected: FAIL en `solid`, `surface`, `destructive` (`expected [...] to include 'shadow-[var(--shadow-control,var(--shadow-sm))]'`).

- [ ] **Step 3: Implementar**

En `src/lib/recipes/button.ts`, sobre las variantes, declarar la pieza común y usarla:

```ts
/**
 * Sombra y pulsación de los botones con cuerpo. En `classic` es la `shadow-sm`
 * de siempre y no se mueve; el estilo `poster` la vuelve una sombra dura que se
 * acorta mientras el botón «se hunde» (ver looks.css).
 */
const pressable =
  "shadow-[var(--shadow-control,var(--shadow-sm))] active:shadow-[var(--shadow-control-active,var(--shadow-control,var(--shadow-sm)))] active:translate-x-(--press-offset) active:translate-y-(--press-offset)";
```

y reemplazar las tres variantes:

```ts
        solid: `bg-primary text-primary-foreground ${pressable} hover:bg-primary/90 active:bg-primary/95`,
        surface: `border border-surface-border bg-surface text-foreground ${pressable} hover:border-border hover:bg-surface-hover active:bg-surface-hover`,
        destructive: `bg-destructive text-destructive-foreground ${pressable} hover:bg-destructive/90 active:bg-destructive/95`,
```

(El `border` de `surface` pasa a `border-(length:--stroke)` en la Task 3, no aquí.)

- [ ] **Step 4: Ver que pasa, y que twMerge sigue dejando anular la sombra**

Run: `npx vitest run src/__tests__/poster-look.test.tsx src/__tests__/button.test.tsx --maxWorkers=1`
Expected: PASS.

Añadir a `poster-look.test.tsx` y correr de nuevo:

```tsx
import { cn } from "../lib/utils";

it("un className del consumidor sigue pudiendo quitar la sombra", () => {
  expect(cn(buttonVariants({ variant: "solid" }), "shadow-none")).not.toContain("--shadow-control,");
});
```

Expected: PASS (`tailwind-merge` reconoce `shadow-[var(...)]` como sombra arbitraria). Si FALLA, añadir en `src/lib/utils.ts`, dentro de `classGroups`, `shadow: [{ shadow: [(v: string) => /^\[var\(--shadow-/.test(v)] }]` y volver a correr.

- [ ] **Step 5: Commit**

```bash
git add src/lib/recipes/button.ts src/__tests__/poster-look.test.tsx src/lib/utils.ts
git commit -m "feat(button): sombra y pulsacion leidas del token, identicas en classic [skip ci]"
```

---

### Task 3: El grosor de borde se lee de `--stroke`

**Files:**
- Modify: `src/lib/recipes/button.ts` (variante `surface`), `src/lib/recipes/field-control.ts:21,22,38`, `src/lib/recipes/input.ts:18,19,47,48`, `src/components/ui/card.tsx:10`, `src/components/ui/stat.tsx:123`, `src/components/ui/data-table.tsx:934`, `src/components/ui/dialog.tsx:75`, `src/components/ui/popover.tsx:89`, `src/components/ui/sheet.tsx:185-188`
- Test: `src/__tests__/poster-look.test.tsx`

- [ ] **Step 1: Escribir la prueba que falla**

Añadir a `src/__tests__/poster-look.test.tsx`:

```tsx
import { readFileSync } from "node:fs";
import path from "node:path";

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
  ["src/lib/recipes/button.ts", /surface:\s*`border-\(length:--stroke\) border-surface-border/],
];

describe("el grosor del borde sale de --stroke", () => {
  for (const [file, pattern] of PIEZAS) {
    it(file, () => {
      expect(readFileSync(path.resolve(process.cwd(), file), "utf8")).toMatch(pattern);
    });
  }
});
```

- [ ] **Step 2: Ver que falla**

Run: `npx vitest run src/__tests__/poster-look.test.tsx --maxWorkers=1`
Expected: FAIL en las 9 piezas.

- [ ] **Step 3: Implementar**

Reemplazos exactos (solo la clase de grosor `border` → `border-(length:--stroke)`; colores y lo demás igual):

- `card.tsx:10`: `"rounded-lg border border-raised-border …"` → `"rounded-lg border-(length:--stroke) border-raised-border …"`
- `stat.tsx:123`: `"@container flex gap-ui-sm rounded-lg border bg-raised …"` → `"… rounded-lg border-(length:--stroke) bg-raised …"`
- `data-table.tsx:934`: `"… rounded-lg border border-raised-border bg-card shadow-sm"` → `"… rounded-lg border-(length:--stroke) border-raised-border bg-card shadow-sm"`
- `dialog.tsx:75`: `"… rounded-t-xl border border-surface-border bg-raised …"` → `"… rounded-t-xl border-(length:--stroke) border-surface-border bg-raised …"`
- `popover.tsx:89`: `"… rounded-lg border border-surface-border bg-raised …"` → `"… rounded-lg border-(length:--stroke) border-surface-border bg-raised …"`
- `sheet.tsx:185-188`: `"border-r"` → `"border-r-(length:--stroke)"`, `"border-l"` → `"border-l-(length:--stroke)"`, `"border-b"` → `"border-b-(length:--stroke)"`, `"border-t"` → `"border-t-(length:--stroke)"`
- `field-control.ts:21`: `"border border-surface-border bg-surface …"` → `"border-(length:--stroke) border-surface-border bg-surface …"`; `:22` `outline: "border border-input …"` → `outline: "border-(length:--stroke) border-input …"`; `:38` `"border border-surface-border bg-raised …"` → `"border-(length:--stroke) border-surface-border bg-raised …"`
- `input.ts:18,47`: `outline: "border border-input …"` → `outline: "border-(length:--stroke) border-input …"`; `:19,48`: `surface: "border border-surface-border …"` → `surface: "border-(length:--stroke) border-surface-border …"`
- `button.ts` variante `surface`: `` `border border-surface-border …` `` → `` `border-(length:--stroke) border-surface-border …` ``

Las variantes `subtle` (`border border-transparent`) se quedan como están: su borde no se ve.

- [ ] **Step 4: Ver que pasa, typecheck, lint y las pruebas de los componentes tocados**

Run:
```bash
npx vitest run src/__tests__/poster-look.test.tsx src/__tests__/card.test.tsx src/__tests__/stat.test.tsx src/__tests__/dialog.test.tsx src/__tests__/sheet.test.tsx src/__tests__/popover.test.tsx src/__tests__/input.test.tsx src/__tests__/select.test.tsx src/__tests__/data-table.test.tsx --maxWorkers=1
npm run typecheck
npx eslint src/lib/recipes src/components/ui/card.tsx src/components/ui/stat.tsx src/components/ui/data-table.tsx src/components/ui/dialog.tsx src/components/ui/popover.tsx src/components/ui/sheet.tsx
```
Expected: todo PASS; typecheck sin errores; eslint sin errores. (Si algún archivo de prueba de la lista no existe, quitarlo del comando: `ls src/__tests__ | grep -E "card|stat|popover|input|select|data-table"`.)

- [ ] **Step 5: Comprobar que `classic` no movió un píxel**

Run: `npm run test:browser:docker -- -g "superficies|Estilos visuales|keeps"` (Colima a 1 CPU; apagar con `colima stop` al terminar)
Expected: PASS. Con `:root --stroke: 1px` el CSS generado es `border-width: 1px`, igual que `border`. Si alguna captura FALLA aquí, es regresión: revisar el reemplazo antes de seguir.

- [ ] **Step 6: Commit**

```bash
git add src/lib/recipes/button.ts src/lib/recipes/field-control.ts src/lib/recipes/input.ts src/components/ui/card.tsx src/components/ui/stat.tsx src/components/ui/data-table.tsx src/components/ui/dialog.tsx src/components/ui/popover.tsx src/components/ui/sheet.tsx src/__tests__/poster-look.test.tsx
git commit -m "feat(tokens): el grosor de borde de contenedores y controles sale de --stroke [skip ci]"
```

---

### Task 4: El estilo `poster`

**Files:**
- Modify: `src/styles/looks.css` (cabecera y nuevo bloque al final), `src/lib/appearance-presets.ts:29-34`, `src/components/ui/appearance-settings.tsx:189`, `.storybook/preview.tsx:160-165`
- Test: `src/__tests__/design-tokens.test.ts:47` y `:159-164`

- [ ] **Step 1: Escribir la prueba que falla**

En `src/__tests__/design-tokens.test.ts`:

1. Línea 47: `const LOOKS = ["soft", "deep", "flat", "poster"] as const;`
2. En el `allowed` de `describe("estilos visuales (data-ui-look)")`, añadir:

```ts
    "--stroke", "--shadow-control", "--shadow-control-active", "--press-offset",
    "--heading-case", "--heading-tracking",
```

3. Al final del archivo:

```ts
describe("estilo poster", () => {
  it("recta, con sombra dura, trazo doble, botón que se hunde y titulares en mayúscula", () => {
    const p = lookTokens("poster", "light");
    expect(p["--radius"]).toBe("0.125rem");
    expect(p["--shadow-raised"]).toBe("6px 6px 0 hsl(var(--foreground))");
    expect(p["--shadow-sm"]).toBe("3px 3px 0 hsl(var(--foreground))");
    expect(p["--stroke"]).toBe("2px");
    expect(p["--shadow-control"]).toBe("4px 4px 0 hsl(var(--foreground))");
    expect(p["--shadow-control-active"]).toBe("2px 2px 0 hsl(var(--foreground))");
    expect(p["--press-offset"]).toBe("2px");
    expect(p["--heading-case"]).toBe("uppercase");
    expect(p["--heading-tracking"]).toBe("0.02em");
  });

  it("no toca la identidad: ni --primary ni primeros planos", () => {
    for (const scope of ["light", "dark"] as const) {
      const p = lookTokens("poster", scope);
      for (const name of ["--primary", "--foreground", "--muted-foreground"]) {
        expect(p[name], `${name} en ${scope}`).toBeUndefined();
      }
    }
  });

  it("los bordes de superficie y de control van en tinta, el separador no", () => {
    expect(lookTokens("poster", "light")["--raised-border"]).toBe("0 0% 10%");
    expect(lookTokens("poster", "dark")["--raised-border"]).toBe("0 0% 85%");
    expect(lookTokens("poster", "light")["--border"]).toBe(light["--border"]);
  });
});
```

- [ ] **Step 2: Ver que falla**

Run: `npx vitest run src/__tests__/design-tokens.test.ts --maxWorkers=1`
Expected: FAIL — `poster en light` no existe (`expected -1 to be greater than -1`).

- [ ] **Step 3: Implementar el bloque CSS**

En `src/styles/looks.css`, en la cabecera, reemplazar la lista cerrada por:

```css
 * Solo mueven tokens, y la lista es cerrada:
 *
 *   neutros   --ground, --surface, --surface-hover, --surface-border,
 *             --raised, --raised-border, --border, --input, --muted,
 *             --secondary, --accent
 *   forma     --radius
 *   sombra    --shadow-sm, --shadow-raised
 *   trazo y   --stroke, --shadow-control, --shadow-control-active,
 *   pulsación --press-offset, --heading-case, --heading-tracking
 *   menú      --sidebar-active, --sidebar-active-foreground, --sidebar-active-bar
```

Y al final del archivo:

```css
/* ── poster ─────────────────────────────────────────────────────────────────
   La forma de la casa (www.piensait.com): esquinas rectas, sombra dura sin
   difuminar, trazo doble en tinta, botones que se hunden al pulsar y titulares
   en mayúscula. No toca el color: va con cualquier paleta. Los neutros de fondo
   son los de `classic`; lo que cambia es el borde, que pasa a tinta. `--border`
   (separadores de tabla y menú) se queda fino y gris a propósito. */
[data-ui-look="poster"] {
  --ground: 0 0% 96%;
  --surface: 0 0% 98%;
  --surface-hover: 0 0% 95%;
  --surface-border: 0 0% 10%;
  --raised: 0 0% 100%;
  --raised-border: 0 0% 10%;
  --border: 0 0% 87%;
  --input: 0 0% 10%;
  --muted: 0 0% 92%;
  --secondary: 0 0% 92%;
  --accent: 0 0% 89%;
  --radius: 0.125rem;
  --shadow-sm: 3px 3px 0 hsl(var(--foreground));
  --shadow-raised: 6px 6px 0 hsl(var(--foreground));
  --stroke: 2px;
  --shadow-control: 4px 4px 0 hsl(var(--foreground));
  --shadow-control-active: 2px 2px 0 hsl(var(--foreground));
  --press-offset: 2px;
  --heading-case: uppercase;
  --heading-tracking: 0.02em;
}

/* En oscuro la tinta se invierte sola (las sombras usan --foreground, que en
   .dark es claro); aquí solo los neutros y el color de borde. */
:is(.dark [data-ui-look="poster"], .dark[data-ui-look="poster"]) {
  --ground: 0 0% 7%;
  --surface: 0 0% 10%;
  --surface-hover: 0 0% 14%;
  --surface-border: 0 0% 85%;
  --raised: 0 0% 13%;
  --raised-border: 0 0% 85%;
  --border: 0 0% 22%;
  --input: 0 0% 85%;
  --muted: 0 0% 16%;
  --secondary: 0 0% 17%;
  --accent: 0 0% 20%;
}
```

- [ ] **Step 4: Ver que pasa (incluido contraste AA en los dos temas)**

Run: `npx vitest run src/__tests__/design-tokens.test.ts --maxWorkers=1`
Expected: PASS. Si falla un caso de contraste `claro · poster` / `oscuro · poster`, leer qué par falla y ajustar SOLO el neutro de fondo implicado de `poster` (nunca un primer plano), y volver a correr.

- [ ] **Step 5: Registrar `poster` donde se elige**

`src/lib/appearance-presets.ts`: actualizar el JSDoc («Los cinco estilos visuales…») y añadir al final de `BUNDLED_LOOKS`:

```ts
  { id: "poster", label: "Afiche" },
```

`src/components/ui/appearance-settings.tsx:189`: cambiar el cast de etiquetas a
`text[look.id as "classic" | "soft" | "deep" | "flat" | "poster"] ?? look.label`, añadir `poster: "Afiche"` al objeto de textos por defecto (junto a `flat`, buscar con `grep -n 'flat:' src/components/ui/appearance-settings.tsx`) y a su tipo, y actualizar el JSDoc de `look?: string` (línea ~20) a «`classic`, `soft`, `deep`, `flat` o `poster`».

`.storybook/preview.tsx`, en `look.toolbar.items`, tras `flat`:

```ts
          { value: "poster", title: "Afiche" },
```

- [ ] **Step 6: Typecheck, lint y pruebas de apariencia**

Run:
```bash
npm run typecheck
npx eslint src/lib/appearance-presets.ts src/components/ui/appearance-settings.tsx .storybook/preview.tsx src/__tests__/design-tokens.test.ts
npx vitest run src/__tests__/appearance-settings.test.tsx src/__tests__/design-tokens.test.ts --maxWorkers=1
```
Expected: todo PASS. Si `appearance-settings.test.tsx` cuenta los estilos («cuatro»), actualizar ese número a cinco: es el cambio esperado.

- [ ] **Step 7: Commit**

```bash
git add src/styles/looks.css src/lib/appearance-presets.ts src/components/ui/appearance-settings.tsx .storybook/preview.tsx src/__tests__/design-tokens.test.ts src/__tests__/appearance-settings.test.tsx
git commit -m "feat(looks): estilo poster, la forma de la casa Piensa IT, elegible [skip ci]"
```

---

### Task 5: Fuente de titulares `anton`

**Files:**
- Modify: `package.json` (devDependencies), `src/styles/fonts.css`, `src/styles/globals.css` (tras `[data-ui-font="system"]`, ~línea 262), `src/lib/appearance-presets.ts:18-23`, `src/components/ui/appearance-settings.tsx:166`, `.storybook/preview.tsx:146-151`
- Test: `src/__tests__/design-tokens.test.ts`

- [ ] **Step 1: Escribir la prueba que falla**

Al final de `src/__tests__/design-tokens.test.ts`:

```ts
describe("fuente de titulares anton", () => {
  it("cambia solo --font-heading; el texto corrido sigue en la fuente de fábrica", () => {
    const start = css.indexOf('[data-ui-font="anton"] {');
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf("}", start));
    expect(block).toMatch(/--font-heading:\s*"Anton"/);
    expect(block).not.toMatch(/--font-sans/);
  });
});
```

- [ ] **Step 2: Ver que falla**

Run: `npx vitest run src/__tests__/design-tokens.test.ts --maxWorkers=1`
Expected: FAIL (`expected -1 to be greater than -1`).

- [ ] **Step 3: Implementar**

```bash
npm install --save-dev @fontsource/anton@5
```

`src/styles/fonts.css`, al final:

```css
/* Anton: solo para titulares (`data-ui-font="anton"`). Condensada y en una
   sola grosura; la guía «Lineamiento gráfico» dice dónde no usarla. */
@font-face {
  font-family: "Anton";
  font-style: normal;
  font-display: swap;
  font-weight: 400;
  src: url("@fontsource/anton/files/anton-latin-400-normal.woff2") format("woff2");
}
```

`src/styles/globals.css`, tras el bloque `[data-ui-font="system"] { … }`:

```css
  /* Solo titulares: el texto corrido conserva la fuente de fábrica. */
  [data-ui-font="anton"] {
    --font-heading: "Anton", Impact, "Arial Narrow", sans-serif;
  }
```

`src/lib/appearance-presets.ts`: JSDoc «Los cinco presets tipográficos» y añadir a `FONT_PRESETS`:

```ts
  { id: "anton", label: "Anton (titulares)" },
```

`src/components/ui/appearance-settings.tsx:166`: en la muestra de fuente, `font-sans` → `font-heading`, y actualizar el comentario a «El nombre, escrito en la tipografía de titulares (en las de fábrica es la misma que la del texto).». Actualizar el JSDoc del campo `font` (`geist`, `inter`, `dm-sans`, `system` o `anton`).

`.storybook/preview.tsx`, en `fontFamily.toolbar.items`, tras `system`:

```ts
          { value: "anton", title: "Anton (titulares)" },
```

- [ ] **Step 4: Ver que pasa y que el build empaqueta la fuente**

Run:
```bash
npx vitest run src/__tests__/design-tokens.test.ts src/__tests__/appearance-settings.test.tsx --maxWorkers=1
npm run typecheck
npm run build 2>&1 | tail -5 && ls dist | head && grep -rl "anton-latin-400" dist | head -3
```
Expected: pruebas PASS; build OK; el `grep` encuentra el CSS de `dist` que referencia la fuente (igual que pasa con Geist: `grep -rl "geist-latin" dist` como control).

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/styles/fonts.css src/styles/globals.css src/lib/appearance-presets.ts src/components/ui/appearance-settings.tsx .storybook/preview.tsx src/__tests__/design-tokens.test.ts
git commit -m "feat(fonts): Anton como fuente opcional de titulares [skip ci]"
```

---

### Task 6: Matriz viva classic vs poster

**Files:**
- Create: `src/docs/poster-matrix.tsx` (la vista, como `motion-lab.tsx`)
- Create: `src/docs/PosterShowcase.stories.tsx` (la story que la monta)
- Test: `src/__tests__/poster-look.test.tsx`

- [ ] **Step 1: Escribir la prueba que falla**

Añadir a `src/__tests__/poster-look.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { PosterMatrixView } from "../docs/poster-matrix";

it("la matriz pinta formulario, tablero y landing en classic y en poster", () => {
  render(<PosterMatrixView />);
  expect(screen.getAllByRole("region", { name: /^(Clásico|Afiche)$/ })).toHaveLength(2);
  expect(screen.getByRole("region", { name: "Afiche" })).toHaveAttribute("data-ui-look", "poster");
  expect(screen.getAllByRole("heading", { name: "Nueva factura" })).toHaveLength(2);
  expect(screen.getAllByRole("heading", { name: "Ventas del mes" })).toHaveLength(2);
  expect(screen.getAllByRole("heading", { name: "Software que suena en tu negocio" })).toHaveLength(2);
});
```

- [ ] **Step 2: Ver que falla**

Run: `npx vitest run src/__tests__/poster-look.test.tsx --maxWorkers=1`
Expected: FAIL (`Failed to resolve import "../docs/poster-matrix"`).

- [ ] **Step 3: Implementar**

Antes, confirmar las props reales: `grep -n "interface StatProps" -A12 src/components/ui/stat.tsx` y `grep -n "interface FieldProps" -A8 src/components/ui/field.tsx`; si `Stat` no se llama con `label`/`value` o `Field` con `label`, ajustar el JSX de abajo a sus nombres.

Crear `src/docs/poster-matrix.tsx`:

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Stat } from "@/components/ui/stat";

/** Las mismas tres piezas —formulario, tablero, landing— para comparar estilos. */
function Piezas() {
  return (
    <div className="flex flex-col gap-ui-lg p-ui-lg">
      <Card>
        <CardHeader>
          <CardTitle>Nueva factura</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-ui-sm">
          <Field label="Cliente">
            <Input placeholder="Nombre o NIT" />
          </Field>
          <div className="flex gap-ui-xs">
            <Button>Guardar</Button>
            <Button variant="outline">Cancelar</Button>
          </div>
        </CardContent>
      </Card>
      <div>
        <h3 className="mb-ui-sm font-heading text-lg font-semibold">Ventas del mes</h3>
        <Stat label="Facturado" value="$ 48.200.000" />
      </div>
      <div className="flex flex-col items-start gap-ui-sm">
        <h3 className="font-heading text-3xl font-bold">Software que suena en tu negocio</h3>
        <p className="text-muted-foreground">Ocho productos listos para usar y la experiencia para acompañarte a crecer.</p>
        <Button size="lg">Ver el portafolio</Button>
      </div>
    </div>
  );
}

/** `classic` a la izquierda, `poster` a la derecha. */
export function PosterMatrixView() {
  return (
    <div className="grid min-h-screen grid-cols-1 gap-px bg-border md:grid-cols-2">
      <section aria-label="Clásico" className="bg-ground">
        <Piezas />
      </section>
      <section aria-label="Afiche" data-ui-look="poster" className="bg-ground">
        <Piezas />
      </section>
    </div>
  );
}
```

Crear `src/docs/PosterShowcase.stories.tsx`:

```tsx
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PosterMatrixView } from "./poster-matrix";

const meta = {
  title: "Casa Piensa IT/Matriz de estilos",
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: "Las mismas tres piezas en `classic` y en `poster`: la forma cambia, la estructura no." } },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const PosterMatrix: Story = {
  name: "Clásico frente a Afiche",
  render: () => <PosterMatrixView />,
};
```

- [ ] **Step 4: Ver que pasa + lint**

Run: `npx vitest run src/__tests__/poster-look.test.tsx --maxWorkers=1 && npx eslint src/docs/poster-matrix.tsx src/docs/PosterShowcase.stories.tsx`
Expected: PASS, sin errores de lint.

- [ ] **Step 5: Commit**

```bash
git add src/docs/poster-matrix.tsx src/docs/PosterShowcase.stories.tsx src/__tests__/poster-look.test.tsx
git commit -m "docs(storybook): matriz clasico frente a afiche [skip ci]"
```

---

### Task 7: Páginas «Lineamiento gráfico» y «Voz y tono»

**Files:**
- Create: `src/docs/HouseGuidelines.mdx`, `src/docs/VoiceAndTone.mdx`

- [ ] **Step 1: Crear `src/docs/HouseGuidelines.mdx`**

```mdx
import { Meta, Canvas } from "@storybook/addon-docs/blocks";
import * as Matriz from "./PosterShowcase.stories";

<Meta title="Casa Piensa IT/Lineamiento gráfico" />

# Lineamiento gráfico

Piensa IT es una casa de productos —CoreLink, Lynx, Deliver, AdapterDian,
DocsGen…— y cada uno tiene su color. Lo que los hace reconocibles como de la
misma casa no es el color: es la **forma**.

## Qué es de la casa y qué es de cada producto

| De la casa (compartido) | De cada producto (libre) |
|---|---|
| Esquinas rectas | Paleta (`data-ui-palette`) |
| Sombra dura, sin difuminar | Ilustración y escenografía |
| Trazo de tinta en tarjetas y controles | Imágenes y fotografía |
| Botones que se hunden al pulsar | Densidad (`<UiProvider density>`) |
| Titulares en mayúscula | Fuente del texto corrido |

Todo eso es el estilo **Afiche** (`data-ui-look="poster"`). Es elegible: quien
no lo pide sigue en `classic` y no ve ningún cambio.

<Canvas of={Matriz.PosterMatrix} />

## Cuándo usarlo

- **Sí, completo**: webs públicas, landings de producto, onboarding y pantallas
  de bienvenida. Con `data-ui-font="anton"` para los titulares.
- **Sí, con moderación**: productos operativos (un ERP, un CRM). Sombras y
  trazo, sí; titulares en Anton, solo en el encabezado de página. En una
  pantalla de captura con veinte campos, el texto corrido sigue en Geist.
- **No**: dentro de un documento que se imprime o se envía (una factura en
  PDF, un correo transaccional). Ahí manda la legibilidad.

## Reglas de forma

1. **Una sola sombra dura por plano.** Una tarjeta con sombra dentro de otra
   con sombra se lee como ruido. Si anidas, la de dentro va sin sombra
   (`shadow-none`).
2. **Anton solo en titulares cortos.** Es condensada: un título de más de ocho
   palabras se lee peor. Para un título largo, mejor Geist en negrita.
3. **La mayúscula es del titular, no del párrafo.** El estilo solo la aplica a
   `font-heading`; no la pongas a mano en textos largos.
4. **El color sigue siendo del producto.** No copies el rojo de piensait.com en
   CoreLink: elige la paleta del producto y deja que la forma haga de casa.

## Cómo activarlo

```tsx
<html data-ui-look="poster" data-ui-font="anton" data-ui-palette="ruby">
```

O deja que la persona lo elija en `AppearanceSettings` con la sección `look`
(«Afiche») y la sección `font` («Anton (titulares)»).
```

- [ ] **Step 2: Crear `src/docs/VoiceAndTone.mdx`**

```mdx
import { Meta } from "@storybook/addon-docs/blocks";

<Meta title="Casa Piensa IT/Voz y tono" />

# Voz y tono

Piensa IT habla como una banda que lleva quince años tocando en vivo: segura,
directa y con buen humor. Pero una banda no habla igual en el escenario que en
el estudio de grabación. Por eso hay **dos registros**, y se elige **por
pantalla**, no por aplicación.

## Escenario

**Dónde**: web, landings, onboarding, estados vacíos, celebraciones (primer
cliente creado, cierre de mes sin descuadres).

**Cómo suena**: con energía, en segunda persona, verbos de acción y metáfora
musical medida —una por pantalla, no una por frase—.

## Estudio

**Dónde**: operar el producto. Facturas, pagos, inventario, permisos, errores,
borrados, cualquier cosa que cueste dinero o datos.

**Cómo suena**: claro, breve, concreto. Dice qué pasó, por qué y qué hacer.
Sin chistes.

> **Regla dura**: un error que cuesta dinero o datos **siempre** va en estudio.
> Nadie quiere leer «¡Se nos fue la cuerda!» cuando una factura no llegó a la
> DIAN.

## Sí y no

| Sí | No |
|---|---|
| «¡A todo volumen!» en una portada | «¡A todo volumen!» en un error |
| Una metáfora por pantalla | Una metáfora por frase |
| Tutear | Mezclar «tú» y «usted» en la misma app |
| Decir qué hacer después de un error | Culpar a la persona («Ingresaste mal…») |
| Mayúscula en titulares cortos | Mayúscula en párrafos |

## Lado a lado

| Situación | Escenario | Estudio |
|---|---|---|
| Botón principal | Hablar con un rockstar | Contactar a soporte |
| Estado vacío | La tarima está vacía. Sube tu primer producto. | Aún no hay productos. Crea el primero. |
| Éxito | ¡Primer cliente en el setlist! | Cliente creado. |
| Confirmar borrado | — (siempre estudio) | ¿Eliminar «Acme S.A.S.»? No se puede deshacer. |
| Error | — (siempre estudio) | No pudimos enviar la factura a la DIAN. Revisa la resolución y vuelve a intentarlo. |
| Cargando | Afinando… | Cargando… |

## Cómo decidir en una pantalla

1. ¿Esta pantalla puede costar dinero o datos? → **Estudio**.
2. ¿La persona está trabajando (capturando, conciliando, revisando)? →
   **Estudio**.
3. ¿Es la primera vez, un vacío o un logro? → **Escenario**.
4. ¿Dudas? → **Estudio**. Un registro sobrio nunca molesta; uno festivo a
   destiempo, sí.
```

- [ ] **Step 3: Verificar que Storybook las indexa**

Run: `npm run build-storybook -- --quiet 2>&1 | tail -3 && grep -o '"casa-piensa-it-[a-z-]*--[a-z-]*"' storybook-static/index.json | sort -u`
Expected: aparecen `casa-piensa-it-lineamiento-grafico--docs`, `casa-piensa-it-voz-y-tono--docs` y `casa-piensa-it-matriz-de-estilos--…`. (Los ids exactos pueden variar en tildes; lo que importa es que estén las tres.)

- [ ] **Step 4: Commit**

```bash
git add src/docs/HouseGuidelines.mdx src/docs/VoiceAndTone.mdx
git commit -m "docs(casa): lineamiento grafico y voz y tono de Piensa IT [skip ci]"
```

---

### Task 8: Capturas de referencia

**Files:**
- Modify: `tests/browser/storybook.spec.ts:670` (texto del test), `tests/browser/__screenshots__/**/looks-light-linux.png`, `looks-dark-linux.png`

- [ ] **Step 1: Actualizar el nombre de la prueba**

En `tests/browser/storybook.spec.ts:670-671`: «los cuatro estilos se mantienen estables» → «los cinco estilos se mantienen estables», y el comentario de la línea 669 «cómo se ven los cuatro» → «cómo se ven los cinco».

- [ ] **Step 2: Regenerar SOLO las capturas de estilos**

Run: `npm run test:browser:docker -- -g "estilos se mantienen estables" --update-snapshots`
Expected: se reescriben `looks-light-linux.png` y `looks-dark-linux.png`. Abrirlas con Read y comprobar a ojo: cinco columnas, la quinta con esquinas rectas, borde negro (blanco en oscuro) y sombra dura.

- [ ] **Step 3: Comprobar que ninguna otra captura cambió**

Run: `npm run test:browser:docker` y después `colima stop`
Expected: PASS completo. `git status --short tests/browser/__screenshots__` muestra **solo** los dos `looks-*-linux.png`. Cualquier otra captura modificada = regresión de `classic`: no continuar, volver a la Task 3.

- [ ] **Step 4: Commit**

```bash
git add tests/browser/storybook.spec.ts tests/browser/__screenshots__
git commit -m "test(browser): la captura de estilos incluye poster [skip ci]"
```

---

### Task 9: Contrato público y CHANGELOG

**Files:**
- Modify: `CHANGELOG.md` (nueva sección `## [Unreleased]` sobre `## [1.9.0]`)

- [ ] **Step 1: Revisar la API pública**

Invocar la skill `revisar-api-publica`. Expected: dictamen *minor* (tokens CSS nuevos, opciones nuevas en `BUNDLED_LOOKS`/`FONT_PRESETS`, sin props ni exports eliminados). Si dice otra cosa, resolver antes de seguir.

- [ ] **Step 2: Entrada en el CHANGELOG**

Sobre `## [1.9.0] - 2026-12-04`:

```markdown
## [Unreleased]

### Added

- **Estilo `poster` («Afiche»): la forma de la casa Piensa IT, elegible.** Esquinas rectas, sombra dura sin difuminar, trazo doble en tinta, botones que se hunden al pulsar y titulares en mayúscula. No toca el color: combina con cualquier paleta, en claro y oscuro. Se activa con `data-ui-look="poster"` o desde `AppearanceSettings`.
- **Fuente de titulares `anton`** (`data-ui-font="anton"`): solo cambia `--font-heading`; el texto corrido conserva la fuente de fábrica.
- **Tokens nuevos de trazo y pulsación**: `--stroke`, `--shadow-control`, `--shadow-control-active`, `--press-offset`, `--heading-case`, `--heading-tracking`. Con sus valores de fábrica el render es idéntico al de antes.
- **Documentación de la casa** en Storybook: «Casa Piensa IT / Lineamiento gráfico» y «Casa Piensa IT / Voz y tono» (registros *escenario* y *estudio*).
  - **Qué revisar al subir:** nada, si no eliges `poster`. Si tu app tiene un selector de estilos con una lista propia, añade `poster`.
```

- [ ] **Step 3: Commit y push**

```bash
git add CHANGELOG.md
git commit -m "docs(changelog): estilo poster, fuente anton y documentacion de la casa [skip ci]"
git push
```

---

## Al terminar

- El release (bump a 1.10.0, `version.ts`, constancia) lo hace `/ro`, no este plan.
- Apagar lo levantado: `colima stop`; cerrar cualquier `storybook` o `http-server` propio.

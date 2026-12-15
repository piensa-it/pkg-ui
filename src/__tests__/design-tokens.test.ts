import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { contrastRatio, parseHsl } from "../lib/color";

/**
 * Los tokens se leen del CSS fuente, no de un objeto en TypeScript: es el CSS
 * el que se publica, y una prueba que leyera una copia en JS no detectaría que
 * ambos se separaron.
 */
const css = readFileSync(path.resolve(process.cwd(), "src/styles/globals.css"), "utf8");

/**
 * Resuelve `var(--x, <fallback>)` a su fallback (de forma recursiva, para el
 * `.dark` que anida `var(--brand-primary-dark, var(--brand-primary, …))`).
 * La marca (#212) se define fuera de la librería, así que en los tokens de
 * fábrica `--primary` es su valor por defecto. Un `var(--y)` sin fallback se
 * deja tal cual: otras pruebas lo comparan literal (`--background`).
 */
function resolveVarFallback(value: string): string {
  const match = value.match(/^var\(\s*--[a-z0-9-]+\s*,\s*(.+)\)$/s);
  return match ? resolveVarFallback(match[1].trim()) : value;
}

function tokens(scope: "light" | "dark"): Record<string, string> {
  const block =
    scope === "light"
      ? css.slice(css.indexOf(":root {"), css.indexOf("/** Familias tipográficas"))
      : css.slice(css.indexOf(".dark {"), css.indexOf("@layer base {\n  *"));
  const found: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) {
    found[name] = resolveVarFallback(value.trim());
  }
  return found;
}

const light = tokens("light");
const dark = tokens("dark");
const lightnessOf = (token: string) => Number.parseFloat(token.split(/\s+/)[2]);

/**
 * Los estilos (`data-ui-look`, #109) solo redefinen parte de los tokens: lo
 * que se comprueba es el tema completo con el estilo encima, que es lo que
 * ve la página. `classic` no redefine nada y equivale al tema a secas.
 */
const looksCss = readFileSync(path.resolve(process.cwd(), "src/styles/looks.css"), "utf8");
const LOOKS = ["soft", "deep", "flat", "poster", "poster-paper"] as const;

function lookTokens(look: (typeof LOOKS)[number], scope: "light" | "dark"): Record<string, string> {
  const selector = scope === "light" ? `[data-ui-look="${look}"] {` : `.dark [data-ui-look="${look}"]`;
  const start = looksCss.indexOf(selector);
  expect(start, `${look} en ${scope}`).toBeGreaterThan(-1);
  const block = looksCss.slice(start, looksCss.indexOf("}", start));
  const found: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) {
    found[name] = value.trim();
  }
  return found;
}

/** Tema y estilo, uno encima del otro, para cada combinación. */
const themes: Array<[string, Record<string, string>]> = [
  ["claro", light],
  ["oscuro", dark],
  ...LOOKS.flatMap((look): Array<[string, Record<string, string>]> => [
    [`claro · ${look}`, { ...light, ...lookTokens(look, "light") }],
    [`oscuro · ${look}`, { ...dark, ...lookTokens(look, "dark") }],
  ]),
];

describe("escala de superficies", () => {
  it("define los tres niveles en ambos temas", () => {
    for (const level of ["--ground", "--surface", "--raised"]) {
      expect(light[level], `${level} en claro`).toBeDefined();
      expect(dark[level], `${level} en oscuro`).toBeDefined();
    }
  });

  it("en claro cada nivel es más claro que el anterior", () => {
    expect(lightnessOf(light["--ground"])).toBeLessThan(lightnessOf(light["--surface"]));
    expect(lightnessOf(light["--surface"])).toBeLessThan(lightnessOf(light["--raised"]));
  });

  it("en oscuro cada nivel es más claro que el anterior (misma dirección de elevación)", () => {
    expect(lightnessOf(dark["--ground"])).toBeLessThan(lightnessOf(dark["--surface"]));
    expect(lightnessOf(dark["--surface"])).toBeLessThan(lightnessOf(dark["--raised"]));
  });

  it("los niveles se distinguen a simple vista (al menos 1,5 puntos de luminosidad)", () => {
    for (const theme of [light, dark]) {
      expect(lightnessOf(theme["--surface"]) - lightnessOf(theme["--ground"])).toBeGreaterThanOrEqual(1.5);
      expect(lightnessOf(theme["--raised"]) - lightnessOf(theme["--surface"])).toBeGreaterThanOrEqual(1.5);
    }
  });

  it.each(themes)("con el estilo puesto la escala conserva dirección y separación (%s)", (_name, theme) => {
    expect(lightnessOf(theme["--ground"])).toBeLessThan(lightnessOf(theme["--surface"]));
    expect(lightnessOf(theme["--surface"])).toBeLessThan(lightnessOf(theme["--raised"]));
    expect(lightnessOf(theme["--surface"]) - lightnessOf(theme["--ground"])).toBeGreaterThanOrEqual(1.5);
    expect(lightnessOf(theme["--raised"]) - lightnessOf(theme["--surface"])).toBeGreaterThanOrEqual(1.5);
  });

  it("cada nivel trae su borde", () => {
    for (const theme of [light, dark]) {
      expect(theme["--surface-border"]).toBeDefined();
      expect(theme["--raised-border"]).toBeDefined();
    }
  });

  it("`--background` y `--card` siguen existiendo como alias de ground y raised", () => {
    for (const theme of [light, dark]) {
      expect(theme["--background"]).toBe("var(--ground)");
      expect(theme["--card"]).toBe("var(--raised)");
      expect(theme["--popover"]).toBe("var(--raised)");
    }
  });
});

describe("tokens que se leen sobre el nivel ground", () => {
  // Al bajar el fondo de la página, un token con la misma luminosidad que
  // `ground` desaparece. Estos cuatro se dibujan directamente sobre él.
  it.each(["--muted", "--secondary", "--border", "--input"])("%s se distingue de ground", (token) => {
    for (const [name, theme] of themes) {
      const ratio = contrastRatio(parseHsl(theme[token]), parseHsl(theme["--ground"]));
      expect(ratio, `${token} sobre ground en ${name} (${ratio.toFixed(2)}:1)`).toBeGreaterThan(1.08);
    }
  });
});

describe("contraste AA de los pares más usados", () => {
  const pairs: Array<[string, string]> = [
    ["--foreground", "--ground"],
    ["--foreground", "--surface"],
    ["--foreground", "--raised"],
    ["--muted-foreground", "--ground"],
    ["--muted-foreground", "--surface"],
    ["--muted-foreground", "--raised"],
    ["--primary-foreground", "--primary"],
    ["--destructive-foreground", "--destructive"],
    ["--success-foreground", "--success"],
    ["--warning-foreground", "--warning"],
    ["--highlight-foreground", "--highlight"],
    ["--secondary-foreground", "--secondary"],
    ["--accent-foreground", "--accent"],
    ["--subtle-foreground", "--subtle"],
  ];

  it.each(pairs)("%s sobre %s cumple AA (4.5:1) en ambos temas y con cada estilo", (fg, bg) => {
    for (const [name, theme] of themes) {
      const ratio = contrastRatio(parseHsl(theme[fg]), parseHsl(theme[bg]));
      expect(ratio, `${fg} sobre ${bg} en ${name}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("estilos visuales (data-ui-look)", () => {
  // La lista es cerrada: un estilo mueve neutros, forma, sombra y el activo
  // del menú. Si alguien mete identidad o primeros planos aquí, la paleta y
  // el estilo dejan de ser independientes.
  const allowed = new Set([
    "--ground", "--surface", "--surface-hover", "--surface-border",
    "--raised", "--raised-border", "--border", "--input",
    "--muted", "--secondary", "--accent",
    "--radius", "--shadow-sm", "--shadow-raised", "--shadow-bar",
    "--stroke", "--shadow-control", "--shadow-control-active", "--press-offset",
    "--heading-case", "--heading-tracking",
    "--sidebar-active", "--sidebar-active-foreground", "--sidebar-active-bar",
  ]);

  it("solo mueven los tokens de la lista cerrada", () => {
    for (const [, name] of looksCss.matchAll(/(--[a-z0-9-]+):\s*[^;]+;/g)) {
      expect(allowed.has(name), `${name} no es un token que un estilo pueda mover`).toBe(true);
    }
  });

  it("cada estilo define sus neutros en claro y en oscuro", () => {
    for (const look of LOOKS) {
      for (const scope of ["light", "dark"] as const) {
        const found = lookTokens(look, scope);
        for (const level of ["--ground", "--surface", "--raised", "--muted", "--border"]) {
          expect(found[level], `${level} de ${look} en ${scope}`).toBeDefined();
        }
      }
    }
  });
});

describe("paletas incluidas", () => {
  // Las paletas se escriben a mano y hasta ahora nadie las revisaba: la
  // prueba de arriba solo mira `:root` y `.dark`. Sol es la que lo hizo
  // evidente: blanco sobre amarillo no llega a AA (#117).
  const palettesCss = readFileSync(path.resolve(process.cwd(), "src/styles/palettes.css"), "utf8");
  const PALETTES = ["indigo", "ocean", "violet", "emerald", "ruby", "amber", "cyan", "sun", "stage"] as const;

  function paletteTokens(palette: string, scope: "light" | "dark"): Record<string, string> {
    const selector = scope === "light" ? `[data-ui-palette="${palette}"] {` : `.dark [data-ui-palette="${palette}"]`;
    const start = palettesCss.indexOf(selector);
    expect(start, `${palette} en ${scope}`).toBeGreaterThan(-1);
    const block = palettesCss.slice(start, palettesCss.indexOf("}", start));
    const found: Record<string, string> = {};
    for (const [, name, value] of block.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) found[name] = value.trim();
    return found;
  }

  it.each(PALETTES)("%s: texto sobre primario y sobre subtle en AA, en los dos temas", (palette) => {
    for (const [name, base, scope] of [
      ["claro", light, "light"],
      ["oscuro", dark, "dark"],
    ] as const) {
      const theme = { ...base, ...paletteTokens(palette, scope) };
      for (const [fg, bg] of [
        ["--primary-foreground", "--primary"],
        ["--subtle-foreground", "--subtle"],
      ] as const) {
        const ratio = contrastRatio(parseHsl(theme[fg]), parseHsl(theme[bg]));
        expect(ratio, `${palette} ${fg} sobre ${bg} en ${name}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it.each(PALETTES)("%s: el realce (--highlight) está definido y es AA con su texto, en los dos temas (#240)", (palette) => {
    for (const [name, base, scope] of [
      ["claro", light, "light"],
      ["oscuro", dark, "dark"],
    ] as const) {
      const own = paletteTokens(palette, scope);
      expect(own["--highlight"], `${palette} --highlight en ${name}`).toBeDefined();
      expect(own["--highlight-foreground"], `${palette} --highlight-foreground en ${name}`).toBeDefined();
      const theme = { ...base, ...own };
      const ratio = contrastRatio(parseHsl(theme["--highlight-foreground"]), parseHsl(theme["--highlight"]));
      expect(ratio, `${palette} realce en ${name}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(PALETTES)("%s: no redefine --accent (el hover sigue neutro, #240)", (palette) => {
    for (const scope of ["light", "dark"] as const) {
      expect(paletteTokens(palette, scope)["--accent"], `${palette} en ${scope}`).toBeUndefined();
    }
  });

  it("stage: primario rojo y realce ámbar", () => {
    const hue = (token: string) => Number.parseFloat(token.split(/\s+/)[0]);
    for (const scope of ["light", "dark"] as const) {
      const t = paletteTokens("stage", scope);
      expect(hue(t["--primary"]), `primario en ${scope}`).toBeGreaterThanOrEqual(340);
      expect(hue(t["--highlight"]), `realce en ${scope}`).toBeGreaterThanOrEqual(38);
      expect(hue(t["--highlight"]), `realce en ${scope}`).toBeLessThanOrEqual(50);
    }
  });

  it("los valores de fábrica de --highlight son literales (no var()) y AA en :root y .dark", () => {
    for (const [name, theme] of [["claro", light], ["oscuro", dark]] as const) {
      expect(theme["--highlight"], name).toMatch(/^[\d.]+ [\d.]+% [\d.]+%$/);
      expect(theme["--highlight-foreground"], name).toMatch(/^[\d.]+ [\d.]+% [\d.]+%$/);
    }
  });

  it("las nueve están en BUNDLED_PALETTES, en el mismo orden", async () => {
    const { BUNDLED_PALETTES } = await import("../lib/appearance-presets");
    expect(BUNDLED_PALETTES.map((p) => p.id)).toEqual([...PALETTES]);
  });
});

describe("tokens de trazo y pulsación (estilo poster)", () => {
  it("declara en :root los valores que equivalen al render de hoy", () => {
    expect(light["--stroke"]).toBe("1px");
  });

  it("no declara --shadow-control en :root: se resolvería en la raíz y flat/deep no podrían apagarla", () => {
    expect(light["--shadow-control"]).toBeUndefined();
    expect(light["--shadow-control-active"]).toBeUndefined();
    // Sin valor, el transform del botón al pulsar es inválido y queda en none.
    expect(light["--press-offset"]).toBeUndefined();
  });

  it("no declara --heading-* en :root: sin valor, la propiedad hereda como hoy", () => {
    expect(light["--heading-case"]).toBeUndefined();
    expect(light["--heading-tracking"]).toBeUndefined();
  });

  it("los titulares leen --heading-case y --heading-tracking", () => {
    expect(css).toMatch(
      /\.font-heading\s*\{\s*text-transform:\s*var\(--heading-case\);\s*letter-spacing:\s*var\(--heading-tracking\);/,
    );
  });
});

describe("elevación de barra (--shadow-bar, #237)", () => {
  const header = readFileSync(
    path.resolve(__dirname, "../components/marketing/public-header.tsx"),
    "utf-8",
  );

  it("no se declara en :root: se resolvería en la raíz y poster no podría apagarla", () => {
    expect(light["--shadow-bar"]).toBeUndefined();
  });

  it("poster la apaga en claro y en oscuro", () => {
    expect(lookTokens("poster", "light")["--shadow-bar"]).toBe("0 0 #0000");
    expect(lookTokens("poster", "dark")["--shadow-bar"]).toBe("0 0 #0000");
  });

  it("el encabezado cae a --shadow-sm y usa el trazo del estilo", () => {
    expect(header).toContain("shadow-[var(--shadow-bar,var(--shadow-sm))]");
    expect(header).toContain("border-b-(length:--stroke)");
  });
});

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

describe("estilo poster-paper (#240)", () => {
  it("es poster con neutros de papel: misma forma, trazo, sombra y titulares", () => {
    for (const scope of ["light", "dark"] as const) {
      const base = lookTokens("poster", scope);
      const paper = lookTokens("poster-paper", scope);
      for (const name of [
        "--radius", "--shadow-sm", "--shadow-raised", "--shadow-bar", "--stroke", "--shadow-control",
        "--shadow-control-active", "--press-offset", "--heading-case", "--heading-tracking",
      ]) {
        expect(paper[name], `${name} en ${scope}`).toBe(base[name]);
      }
    }
  });

  it("los neutros son cálidos en claro (papel) y de tinta en oscuro", () => {
    const hue = (token: string) => Number.parseFloat(token.split(/\s+/)[0]);
    expect(hue(lookTokens("poster-paper", "light")["--ground"])).toBe(40);
    expect(lookTokens("poster-paper", "dark")["--ground"]).toBe("240 6% 5%");
  });

  it("no toca la identidad ni el realce", () => {
    for (const scope of ["light", "dark"] as const) {
      const p = lookTokens("poster-paper", scope);
      for (const name of ["--primary", "--foreground", "--muted-foreground", "--highlight"]) {
        expect(p[name], `${name} en ${scope}`).toBeUndefined();
      }
    }
  });
});

describe("fuente de titulares anton", () => {
  it("los titulares en Anton no sintetizan negrita (solo trae peso 400); las demás fuentes no cambian", () => {
    expect(css).toMatch(/\[data-ui-font="anton"\] \.font-heading[^{]*\{\s*font-synthesis-weight:\s*none;/);
    expect(css).not.toMatch(/\.font-heading\s*\{[^}]*font-synthesis-weight/);
  });

  it("cambia solo --font-heading; el texto corrido sigue en la fuente de fábrica", () => {
    const start = css.indexOf('[data-ui-font="anton"] {');
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf("}", start));
    expect(block).toMatch(/--font-heading:\s*"Anton"/);
    expect(block).not.toMatch(/--font-sans/);
  });
});

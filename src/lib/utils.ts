import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Escalas propias de la librería, en el mismo orden que el preset de Tailwind.
 * Se declaran aquí porque `tailwind-merge` solo conoce de fábrica la escala
 * nativa: lo que no le digamos, o lo clasifica mal o no lo clasifica.
 */
// Los pasos van prefijados (`ui-md`) porque sin prefijo secuestraban
// `max-w-{xs…2xl}` en Tailwind 4; los nombres por rol no chocan con nada y van
// sin él. Ver #71 y el comentario de `spacing` en `tailwind-preset.js`.
const SPACING = [
  "ui-2xs",
  "ui-xs",
  "ui-sm",
  "ui-md",
  "ui-lg",
  "ui-xl",
  "ui-2xl",
  "inset",
  "inset-compact",
  "stack",
  "field",
];
const FONT_SIZES = ["ui-caption", "ui-body-sm", "ui-body", "ui-title-sm", "ui-title", "ui-display"];
const CONTROL_HEIGHTS = ["control-compact", "control-default", "control-comfortable"];
const DURATIONS = ["fast", "normal", "slow"];

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      // Alimenta de una vez padding, margin, gap, space y demás utilidades que
      // se apoyan en la escala de espaciado.
      spacing: SPACING,
    },
    classGroups: {
      // Sin esto, `text-ui-body-sm` se toma por un color: al escribir un tamaño
      // seguido de un color —el orden natural— el tamaño desaparecía.
      "font-size": [{ text: FONT_SIZES }],
      h: [{ h: CONTROL_HEIGHTS }],
      "min-h": [{ "min-h": CONTROL_HEIGHTS }],
      w: [{ w: CONTROL_HEIGHTS }],
      "min-w": [{ "min-w": CONTROL_HEIGHTS }],
      duration: [{ duration: DURATIONS }],
      // `shadow-[var(--shadow-...)]` (sombra de control por token) no lo
      // reconoce tailwind-merge de fábrica; sin esto `shadow-none` no la anula.
      shadow: [{ shadow: [(v: string) => /^\[var\(--shadow-/.test(v)] }],
    },
  },
});

/**
 * Une clases y resuelve los conflictos entre ellas: la última gana, que es lo
 * que permite que el `className` de quien usa un componente pueda anular lo que
 * el componente trae.
 *
 * @example cn("px-ui-md py-ui-xs", condicion && "px-ui-lg", className)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

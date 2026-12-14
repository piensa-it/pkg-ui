import { cva } from "class-variance-authority";

import { focusRingOutside } from "./focus";
import { disabledStyles, interactiveTransition } from "./interactive";

/**
 * Sombra y pulsación de los botones con cuerpo. En `classic` es la `shadow-sm`
 * de siempre y no se mueve; el estilo `poster` la vuelve una sombra dura que se
 * acorta mientras el botón «se hunde» (ver looks.css).
 */
const pressable =
  "shadow-[var(--shadow-control,var(--shadow-sm))] active:shadow-[var(--shadow-control-active,var(--shadow-control,var(--shadow-sm)))] active:translate-x-(--press-offset) active:translate-y-(--press-offset)";

/**
 * Variantes semánticas inspiradas en Park UI: solid, subtle, surface, outline, plain.
 */
export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold",
    "relative isolate cursor-pointer select-none",
    interactiveTransition,
    focusRingOutside,
    disabledStyles,
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        solid: `bg-primary text-primary-foreground ${pressable} hover:bg-primary/90 active:bg-primary/95`,
        subtle: "bg-subtle text-subtle-foreground hover:bg-subtle-hover active:bg-subtle-hover",
        surface:
          `border border-surface-border bg-surface text-foreground ${pressable} hover:border-border hover:bg-surface-hover active:bg-surface-hover`,
        outline:
          "border border-input bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
        plain: "text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
        destructive: `bg-destructive text-destructive-foreground ${pressable} hover:bg-destructive/90 active:bg-destructive/95`,
        link: "text-primary underline-offset-4 shadow-none hover:underline",
      },
      size: {
        xs: "h-control-compact min-w-control-compact px-2.5 text-xs [&_svg]:size-4",
        sm: "h-9 min-w-9 px-3 text-sm [&_svg]:size-4",
        md: "h-control-default min-w-control-default px-3.5 text-sm [&_svg]:size-5",
        lg: "h-control-comfortable min-w-control-comfortable px-4 text-base [&_svg]:size-5",
        icon: "h-control-default w-control-default [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "solid",
      size: "md",
    },
  },
);

import { cva } from "class-variance-authority";

import { focusRingOutside } from "./focus";
import { disabledStyles, interactiveTransition } from "./interactive";

/**
 * Sombra y pulsación de los botones con cuerpo. La única clase de sombra es la
 * base: en `classic` cae a la `shadow-sm` de siempre. Al pulsar solo se
 * reapunta la variable `--shadow-control` a `--shadow-control-active`; en
 * `classic` esa no existe, así que vuelve a caer a `shadow-sm` y nada cambia.
 * El estilo `poster` sí la define (sombra dura más corta, ver looks.css). Como
 * no hay clase de sombra en `active:`, un `shadow-none` del consumidor la quita
 * por completo y no reaparece al pulsar.
 *
 * El hundimiento usa `transform`, no las utilidades `translate-*`: estas usan la
 * propiedad `translate`, así que un `-translate-y-1/2` del consumidor (una flecha
 * de carrusel) no se pisa al pulsar. `--press-offset` solo lo declara un estilo;
 * sin él, la declaración es inválida y `transform` queda en `none`, como hoy.
 */
const pressable =
  "shadow-[var(--shadow-control,var(--shadow-sm))] active:[--shadow-control:var(--shadow-control-active)] active:[transform:translate(var(--press-offset),var(--press-offset))]";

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
          `border-(length:--stroke) border-surface-border bg-surface text-foreground ${pressable} hover:border-border hover:bg-surface-hover active:bg-surface-hover`,
        outline:
          "border-(length:--stroke) border-input bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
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

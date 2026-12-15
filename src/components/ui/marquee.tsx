import * as React from "react";
import { Marquee as ArkMarquee } from "@ark-ui/react/marquee";
import { Pause, Play } from "lucide-react";

import { cn } from "@/lib/utils";
import { focusRingOutside } from "@/lib/recipes/focus";
import { Button } from "./button";

import "./marquee.css";

/** Pasos del sistema de espaciado; cualquier otro valor se toma como longitud CSS. */
export type MarqueeSpacing = "sm" | "md" | "lg" | "xl" | "2xl" | (string & {});

export interface MarqueeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "aria-label"> {
  /** Elementos de la cinta (productos, tecnologías, logos...). Cada hijo es un elemento. */
  children: React.ReactNode;
  /** Nombre accesible de la región, p. ej. "Productos". */
  label: string;
  /** Velocidad en píxeles por segundo. @default 50 */
  speed?: number;
  /** Recorre la cinta en sentido contrario. */
  reverse?: boolean;
  /** Separación entre elementos: un paso del sistema (`"xl"`) o una longitud CSS. @default "xl" */
  spacing?: MarqueeSpacing;
  /** Se detiene mientras el cursor está encima. El foco dentro siempre la detiene. @default true */
  pauseOnHover?: boolean;
  /** Duplica el contenido las veces necesarias para llenar el ancho. @default true */
  autoFill?: boolean;
  /** Texto accesible del botón que detiene la cinta (WCAG 2.2.2). @default "Pausar cinta" */
  pauseLabel?: string;
  /** Texto accesible del botón que la reanuda. @default "Reanudar cinta" */
  playLabel?: string;
}

const spacingSteps = new Set(["sm", "md", "lg", "xl", "2xl"]);

function resolveSpacing(spacing: MarqueeSpacing): string {
  return spacingSteps.has(spacing) ? `var(--space-${spacing})` : spacing;
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener?.("change", onChange);
  return () => query.removeEventListener?.("change", onChange);
}

function getReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(reducedMotionQuery).matches
    : false;
}

/** `true` si la persona pidió reducir el movimiento. En servidor siempre `false`. */
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
}

const subscribeNever = () => () => {};

/** `false` en servidor y durante la hidratación; `true` después. */
function useHydrated() {
  return React.useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

/**
 * `inert` como atributo: React 19 lo trata como booleano, pero React 18 solo
 * lo pasa tal cual si es una cadena (y `""` en 19 sería `false`).
 */
const inertProps = (React.version.startsWith("19") ? { inert: true } : { inert: "" }) as Record<string, unknown>;

/**
 * Cinta infinita sobre Ark UI (`Marquee`, headless). Desplaza su contenido sin
 * fin con CSS; Ark solo mide y marca las copias (`data-clone`).
 *
 * - Se detiene con el cursor y cuando algo dentro recibe foco; hay además un
 *   botón visible de pausa (WCAG 2.2.2).
 * - Las copias del bucle van `aria-hidden` e `inert`: no se anuncian ni
 *   reciben Tab.
 * - Con `prefers-reduced-motion: reduce` no hay animación: una sola fila con
 *   scroll horizontal y sin botón.
 * - El HTML de servidor ya muestra los elementos en fila; la animación
 *   arranca al hidratar.
 */
const Marquee = React.forwardRef<HTMLDivElement, MarqueeProps>(
  (
    {
      children,
      label,
      speed,
      reverse,
      spacing = "xl",
      pauseOnHover = true,
      autoFill = true,
      pauseLabel = "Pausar cinta",
      playLabel = "Reanudar cinta",
      className,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const reducedMotion = usePrefersReducedMotion();
    const ready = useHydrated();
    const [manualPause, setManualPause] = React.useState(false);
    const [hovering, setHovering] = React.useState(false);
    const [focusInside, setFocusInside] = React.useState(false);

    const gap = resolveSpacing(spacing);
    const elements = React.Children.toArray(children);

    if (reducedMotion) {
      return (
        <div
          ref={ref}
          role="region"
          aria-label={label}
          tabIndex={0}
          data-ui-marquee=""
          className={cn("flex overflow-x-auto rounded-md", focusRingOutside, className)}
          {...props}
        >
          <div className="flex shrink-0 items-center" style={{ gap, paddingInlineEnd: gap }}>
            {elements}
          </div>
        </div>
      );
    }

    const paused = manualPause || focusInside || (pauseOnHover && hovering);

    return (
      <div className="flex items-center gap-ui-sm">
        <ArkMarquee.Root
          ref={ref}
          data-ui-marquee=""
          data-ready={ready ? "" : undefined}
          translations={{ root: label }}
          speed={speed}
          reverse={reverse}
          spacing={gap}
          autoFill={autoFill}
          paused={paused}
          className={cn("min-w-0 flex-1", className)}
          onMouseEnter={(event) => {
            setHovering(true);
            onMouseEnter?.(event);
          }}
          onMouseLeave={(event) => {
            setHovering(false);
            onMouseLeave?.(event);
          }}
          onFocus={(event) => {
            setFocusInside(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusInside(false);
            onBlur?.(event);
          }}
          {...props}
        >
          <ArkMarquee.Edge side="start" className="z-10 w-ui-xl bg-linear-to-r from-background to-transparent" />
          <ArkMarquee.Viewport>
            <ArkMarquee.Context>
              {(marquee) =>
                Array.from({ length: marquee.contentCount }, (_, index) => (
                  <div
                    key={index}
                    {...marquee.getContentProps({ index })}
                    {...(index > 0 ? inertProps : undefined)}
                  >
                    {elements.map((element, position) => (
                      <ArkMarquee.Item key={position} className="flex items-center">
                        {element}
                      </ArkMarquee.Item>
                    ))}
                  </div>
                ))
              }
            </ArkMarquee.Context>
          </ArkMarquee.Viewport>
          <ArkMarquee.Edge side="end" className="z-10 w-ui-xl bg-linear-to-l from-background to-transparent" />
        </ArkMarquee.Root>
        <Button
          type="button"
          variant="plain"
          size="icon"
          aria-label={manualPause ? playLabel : pauseLabel}
          onClick={() => setManualPause((current) => !current)}
          className="shrink-0 motion-reduce:hidden"
        >
          {manualPause ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </Button>
      </div>
    );
  },
);
Marquee.displayName = "Marquee";

export { Marquee };

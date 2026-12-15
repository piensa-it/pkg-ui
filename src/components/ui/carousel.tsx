import * as React from "react";
import { Carousel as ArkCarousel, useCarousel } from "@ark-ui/react/carousel";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import { cn } from "@/lib/utils";
import { focusRingOutside } from "@/lib/recipes/focus";
import { buttonVariants } from "@/lib/recipes/button";

import "./carousel.css";

/** Tarjetas por página en cada ancho (mobile first: cada clave aplica de ahí hacia arriba). */
export type CarouselSlidesPerPage = number | { base?: number; sm?: number; md?: number; lg?: number };

export interface CarouselLabels {
  /** Flecha anterior. @default "Anterior" */
  previous: string;
  /** Flecha siguiente. @default "Siguiente" */
  next: string;
  /** Detener el avance automático (WCAG 2.2.2). @default "Pausar avance automático" */
  pause: string;
  /** Reanudar el avance automático. @default "Reanudar avance automático" */
  play: string;
  /** Punto de página: `n` va de 1 a `total`. @default (n, total) => `Ir a la tarjeta ${n} de ${total}` */
  goTo: (n: number, total: number) => string;
  /** Nombre de cada tarjeta (rol `group`). @default (n, total) => `${n} de ${total}` */
  slide: (n: number, total: number) => string;
}

const defaultCarouselLabels: CarouselLabels = {
  previous: "Anterior",
  next: "Siguiente",
  pause: "Pausar avance automático",
  play: "Reanudar avance automático",
  goTo: (n, total) => `Ir a la tarjeta ${n} de ${total}`,
  slide: (n, total) => `${n} de ${total}`,
};

export interface CarouselProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "aria-label"> {
  /** Tarjetas del carrusel: cada hijo es una tarjeta. */
  children: React.ReactNode;
  /** Nombre accesible de la región, p. ej. "Testimonios". */
  label: string;
  /**
   * Tarjetas visibles a la vez. Un número es fijo; un objeto es responsive
   * (por CSS, sin JavaScript): `{ base: 1, sm: 2, lg: 3 }`. @default 1
   */
  slidesPerPage?: CarouselSlidesPerPage;
  /**
   * Avance automático. `true` o `{ interval }` lo activa (`interval` en ms,
   * por defecto 7000). Se detiene con `prefers-reduced-motion: reduce`.
   * @default false
   */
  autoplay?: boolean | { interval?: number };
  /** Vuelve al inicio al llegar al final. @default true con `autoplay`, `false` sin él */
  loop?: boolean;
  /** Textos traducibles de controles y tarjetas (español por defecto). */
  labels?: Partial<CarouselLabels>;
}

const DEFAULT_INTERVAL = 7000;
/** Gesto horizontal mínimo (px) para considerar que la persona desliza a mano. */
const SWIPE_THRESHOLD = 8;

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

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** `true` mientras la pestaña está oculta. */
function useDocumentHidden() {
  return React.useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
    () => false,
  );
}

/** `true` mientras el elemento está (al menos 40 %) en pantalla. Sin IntersectionObserver se asume visible. */
function useOnScreen(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [onScreen, setOnScreen] = React.useState(false);
  React.useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, enabled]);
  return typeof IntersectionObserver === "undefined" ? true : onScreen;
}

function slidesPerPageStyle(value: CarouselSlidesPerPage): React.CSSProperties {
  const { base, sm, md, lg } = typeof value === "number" ? { base: value } : value;
  const style: Record<string, number> = {};
  if (base != null) style["--carousel-spp"] = base;
  if (sm != null) style["--carousel-spp-sm"] = sm;
  if (md != null) style["--carousel-spp-md"] = md;
  if (lg != null) style["--carousel-spp-lg"] = lg;
  return style as React.CSSProperties;
}

/**
 * Carrusel accesible sobre Ark UI (`Carousel`, headless): pista con
 * scroll-snap, flechas, un punto por página y teclado (flechas, Inicio, Fin).
 *
 * - **Todo cabe, no hay controles.** Con una sola página no se pintan flechas,
 *   puntos ni botón de pausa, y el avance automático no corre.
 * - **Avance automático** (`autoplay`): una tarjeta cada `interval` ms, y al
 *   final vuelve al inicio. Va con botón visible de pausa (WCAG 2.2.2). Se
 *   pausa con el cursor o el foco sobre las tarjetas, fuera de pantalla y con
 *   la pestaña oculta. **Se detiene para siempre** cuando la persona desliza en
 *   horizontal (rueda con `deltaX`, dedo o arrastre), usa el teclado, las
 *   flechas o los puntos; el botón lo reanuda. Bajar la página con la rueda
 *   vertical no lo detiene. Con `prefers-reduced-motion: reduce` no corre.
 * - **Sin JavaScript** (HTML de servidor): solo la pista con scroll-snap,
 *   desplazable a mano y por teclado; los controles aparecen al hidratar.
 * - **Limitación**: el deslizamiento usa el scroll suave nativo del navegador
 *   (Ark no anima por su cuenta), así que su duración no es configurable.
 * - Ark ya pone `role="region"`, `aria-roledescription="carousel"` y, en cada
 *   tarjeta, `role="group"` con `aria-roledescription="slide"`; aquí solo se
 *   les da nombre.
 */
const Carousel = React.forwardRef<HTMLDivElement, CarouselProps>(
  ({ children, label, slidesPerPage = 1, autoplay = false, loop, labels, className, style, onFocus, onBlur, onKeyDown, ...props }, ref) => {
    const text: CarouselLabels = { ...defaultCarouselLabels, ...labels };
    const slides = React.Children.toArray(children);
    const slideCount = slides.length;
    const baseSlidesPerPage = typeof slidesPerPage === "number" ? slidesPerPage : (slidesPerPage.base ?? 1);
    const interval = typeof autoplay === "object" ? (autoplay.interval ?? DEFAULT_INTERVAL) : DEFAULT_INTERVAL;
    const wantsAutoplay = Boolean(autoplay);
    const loopEnabled = loop ?? wantsAutoplay;

    const reducedMotion = usePrefersReducedMotion();
    const hydrated = useHydrated();
    const documentHidden = useDocumentHidden();

    const [stopped, setStopped] = React.useState(false);
    const [userPaused, setUserPaused] = React.useState(false);
    const [hovering, setHovering] = React.useState(false);
    const [focusInside, setFocusInside] = React.useState(false);

    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    const touchStart = React.useRef<{ x: number; y: number } | null>(null);

    // El avance automático lo conduce este componente (no el de Ark): así
    // podemos pausarlo por cursor, foco, pantalla y pestaña, y detenerlo solo
    // con gestos horizontales (el `autoplay` de Ark ignora el dedo y la rueda).
    const carousel = useCarousel({
      slideCount,
      slidesPerPage: baseSlidesPerPage,
      slidesPerMove: 1,
      loop: loopEnabled,
      spacing: "var(--space-lg)",
      allowMouseDrag: true,
      onDragStatusChange: ({ type }) => {
        if (type === "dragging.start") setStopped(true);
      },
      translations: {
        nextTrigger: text.next,
        prevTrigger: text.previous,
        item: (index, count) => text.slide(index + 1, count),
      },
    });

    const pageCount = carousel.pageSnapPoints.length;
    const hasPages = hydrated && pageCount > 1;
    const autoplayEnabled = wantsAutoplay && !reducedMotion && hasPages;
    const running = autoplayEnabled && !stopped && !userPaused;
    const onScreen = useOnScreen(rootRef, running);

    const carouselRef = React.useRef(carousel);
    React.useEffect(() => {
      carouselRef.current = carousel;
    });

    const paused = hovering || focusInside || !onScreen || documentHidden;
    React.useEffect(() => {
      if (!running || paused) return;
      const id = window.setInterval(() => {
        const current = carouselRef.current;
        // Con bucle, Ark ya da la vuelta solo; sin él, al final se regresa al inicio a mano.
        if (!loopEnabled && current.page >= current.pageSnapPoints.length - 1) current.scrollTo(0);
        else current.scrollNext();
      }, interval);
      return () => window.clearInterval(id);
    }, [running, paused, interval, loopEnabled]);

    const stop = () => setStopped(true);

    const toggleAutoplay = () => {
      if (running) {
        setUserPaused(true);
      } else {
        setUserPaused(false);
        setStopped(false);
      }
    };

    return (
      <ArkCarousel.RootProvider
        ref={setRefs}
        value={carousel}
        data-ui-carousel=""
        aria-label={label}
        className={cn("flex min-w-0 flex-col gap-ui-md", className)}
        style={{ ...slidesPerPageStyle(slidesPerPage), ...style }}
        onFocus={(event) => {
          const onPauseButton = (event.target as HTMLElement).closest("[data-ui-carousel-autoplay]");
          setFocusInside(!onPauseButton);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusInside(false);
          onBlur?.(event);
        }}
        onKeyDown={(event) => {
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) stop();
          onKeyDown?.(event);
        }}
        {...props}
      >
        <ArkCarousel.ItemGroup
          // Sin JS sigue siendo una pista desplazable por teclado; Ark ajusta el tabindex al montar.
          tabIndex={0}
          aria-live={running ? "off" : "polite"}
          className={cn("rounded-lg py-1 outline-hidden", focusRingOutside)}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onWheel={(event) => {
            // Solo cuenta un gesto horizontal: bajar la página con la rueda no detiene el avance.
            if (event.deltaX !== 0 && Math.abs(event.deltaX) > Math.abs(event.deltaY)) stop();
          }}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchMove={(event) => {
            const start = touchStart.current;
            const touch = event.touches[0];
            if (!start || !touch) return;
            const dx = Math.abs(touch.clientX - start.x);
            const dy = Math.abs(touch.clientY - start.y);
            if (dx > SWIPE_THRESHOLD && dx > dy) stop();
          }}
        >
          {slides.map((slide, index) => (
            <ArkCarousel.Item
              key={index}
              index={index}
              className="min-w-0 *:h-full"
              // Antes de hidratar Ark las marca todas fuera de vista (aria-hidden): no tiene sentido sin JS.
              {...(hydrated ? undefined : { "aria-hidden": false })}
            >
              {slide}
            </ArkCarousel.Item>
          ))}
        </ArkCarousel.ItemGroup>

        {hasPages ? (
          <ArkCarousel.Control
            className="flex items-center justify-center gap-ui-sm"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
          >
            <ArkCarousel.PrevTrigger
              className={buttonVariants({ variant: "outline", size: "icon" })}
              onClick={stop}
            >
              <ChevronLeft aria-hidden="true" />
            </ArkCarousel.PrevTrigger>
            <ArkCarousel.IndicatorGroup className="flex items-center">
              {carousel.pageSnapPoints.map((_, index) => (
                <ArkCarousel.Indicator
                  key={index}
                  index={index}
                  aria-label={text.goTo(index + 1, pageCount)}
                  onClick={stop}
                  className={cn(
                    "grid size-6 place-items-center rounded-full",
                    "after:size-2.5 after:rounded-full after:bg-muted-foreground/40 after:transition-colors",
                    "data-current:after:bg-primary",
                    focusRingOutside,
                  )}
                />
              ))}
            </ArkCarousel.IndicatorGroup>
            <ArkCarousel.NextTrigger
              className={buttonVariants({ variant: "outline", size: "icon" })}
              onClick={stop}
            >
              <ChevronRight aria-hidden="true" />
            </ArkCarousel.NextTrigger>
            {autoplayEnabled ? (
              <button
                type="button"
                data-ui-carousel-autoplay=""
                aria-label={running ? text.pause : text.play}
                onClick={toggleAutoplay}
                className={buttonVariants({ variant: "outline", size: "icon" })}
              >
                {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              </button>
            ) : null}
          </ArkCarousel.Control>
        ) : null}
      </ArkCarousel.RootProvider>
    );
  },
);
Carousel.displayName = "Carousel";

export { Carousel };

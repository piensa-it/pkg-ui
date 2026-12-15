import { useEffect, useLayoutEffect, useRef, type HTMLAttributes } from "react";

import { observeRevealElements, REVEAL_ROOT_MARGIN } from "@/lib/reveal-core";

// Layout effect en cliente (arma antes de pintar, sin parpadeo); en servidor
// `useLayoutEffect` avisa, así que se degrada a `useEffect` (no corre allí).
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface RevealProps extends HTMLAttributes<HTMLDivElement> {
  /** Anima solo la primera vez que entra al viewport. @default true */
  once?: boolean;
  /** `rootMargin` del IntersectionObserver — negativo abajo retrasa la aparición. */
  margin?: string;
}

/**
 * Revela su contenido cuando entra al viewport (IntersectionObserver) — para
 * secciones bajas de páginas largas, en vez de animar todo al montar. Usa el
 * mismo núcleo y los mismos atributos (`data-reveal`, `data-revealed`) que el
 * script sin React `@piensa-it/ui-library/reveal`. Sin IntersectionObserver
 * (SSR, navegadores viejos) o con `prefers-reduced-motion`, el contenido
 * simplemente se muestra.
 */
export function Reveal({ once = true, margin = REVEAL_ROOT_MARGIN, children, ...props }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observeRevealElements([el], { rootMargin: margin });
  }, [once, margin]);

  return (
    // `data-reveal` va antes de `props`: el consumidor elige la variante
    // (`scale`, `left`, `right`); por defecto `""` (sube).
    <div data-reveal="" {...props} ref={ref} data-reveal-once={once ? undefined : "false"}>
      {children}
    </div>
  );
}

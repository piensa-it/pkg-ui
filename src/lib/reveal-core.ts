/**
 * Núcleo del revelado al hacer scroll, SIN React ni dependencias.
 *
 * Lo comparten el componente `Reveal` (React) y el script de módulo
 * `@piensa-it/ui-library/reveal` (webs estáticas como Astro), para que haya una
 * sola implementación de umbral, `once` y estado revelado.
 *
 * Contrato de atributos (el CSS vive en `src/styles/reveal.css`):
 * - `data-reveal`            marca el elemento (valores: `up` por defecto, `scale`, `left`, `right`).
 * - `data-reveal-once="false"` lo vuelve a ocultar al salir del viewport.
 * - `data-revealed="true"`   lo pone este núcleo cuando el elemento es visible.
 * - `data-reveal-armed`     lo pone este núcleo en cada elemento que observa de
 *   verdad: el CSS solo oculta elementos armados, así que sin JavaScript (o un
 *   elemento que nadie observa) queda visible.
 */

/** Margen por defecto: la sección aparece cuando ya entró un 10 % por abajo. */
export const REVEAL_ROOT_MARGIN = "0px 0px -10% 0px";

export interface RevealOptions {
  /** `rootMargin` del IntersectionObserver. @default "0px 0px -10% 0px" */
  rootMargin?: string;
}

function isInViewport(el: Element): boolean {
  const rect = el.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight;
}

/**
 * Observa elementos concretos con UN solo IntersectionObserver. Devuelve la
 * función que deja de observar. Sin IntersectionObserver no hace nada y los
 * elementos quedan visibles (el CSS solo oculta los armados).
 */
export function observeRevealElements(elements: Iterable<Element>, options: RevealOptions = {}): () => void {
  if (typeof IntersectionObserver === "undefined" || typeof document === "undefined") return () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.setAttribute("data-revealed", "true");
          if (el.getAttribute("data-reveal-once") !== "false") observer.unobserve(el);
        } else if (el.getAttribute("data-reveal-once") === "false") {
          el.removeAttribute("data-revealed");
        }
      }
    },
    { rootMargin: options.rootMargin ?? REVEAL_ROOT_MARGIN },
  );

  for (const el of elements) {
    el.setAttribute("data-reveal-armed", "");
    // Ya a la vista al armarse (sobre el pliegue): se revela en el mismo turno
    // síncrono, antes de pintar, así nunca se ve el 1→0→1 de opacidad. El
    // observador seguiría ahí solo si `once` es false (para volver a ocultarlo).
    if (isInViewport(el)) {
      el.setAttribute("data-revealed", "true");
      if (el.getAttribute("data-reveal-once") !== "false") continue;
    }
    observer.observe(el);
  }
  return () => observer.disconnect();
}

/**
 * Busca todos los `[data-reveal]` bajo `root` y los observa con un único
 * observador. Devuelve la función de limpieza.
 */
export function observeReveal(root?: ParentNode, options: RevealOptions = {}): () => void {
  // `document` se resuelve después de la guarda: en servidor no existe.
  if (typeof IntersectionObserver === "undefined" || typeof document === "undefined") return () => {};
  return observeRevealElements((root ?? document).querySelectorAll("[data-reveal]"), options);
}

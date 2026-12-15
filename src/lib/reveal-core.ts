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
 * - `data-reveal-ready` en `<html>` lo pone este núcleo al arrancar: sin él el
 *   CSS no oculta nada, así que sin JavaScript todo el contenido se ve.
 */

/** Margen por defecto: la sección aparece cuando ya entró un 10 % por abajo. */
export const REVEAL_ROOT_MARGIN = "0px 0px -10% 0px";

export interface RevealOptions {
  /** `rootMargin` del IntersectionObserver. @default "0px 0px -10% 0px" */
  rootMargin?: string;
}

/** Marca `<html>` para que el CSS pueda ocultar los `[data-reveal]`. */
export function markRevealReady(doc: Document = document): void {
  doc.documentElement.setAttribute("data-reveal-ready", "");
}

/**
 * Observa elementos concretos con UN solo IntersectionObserver. Devuelve la
 * función que deja de observar. Sin IntersectionObserver no hace nada y los
 * elementos quedan visibles (el CSS solo oculta con `data-reveal-ready`).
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

  markRevealReady();
  for (const el of elements) observer.observe(el);
  return () => observer.disconnect();
}

/**
 * Busca todos los `[data-reveal]` bajo `root` y los observa con un único
 * observador. Devuelve la función de limpieza.
 */
export function observeReveal(root: ParentNode = document, options: RevealOptions = {}): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  return observeRevealElements(root.querySelectorAll("[data-reveal]"), options);
}

/**
 * Punto de entrada `@piensa-it/ui-library/reveal`: revelado al hacer scroll
 * SIN React, para webs estáticas (Astro) donde hidratar un componente por
 * bloque sería JavaScript de más. No importa React.
 *
 * Uso (API única): marca los bloques con `data-reveal` y llama una vez.
 *
 * ```astro
 * <section data-reveal>…</section>
 * <script>
 *   import { observeReveal } from "@piensa-it/ui-library/reveal";
 *   observeReveal();
 * </script>
 * ```
 *
 * Un solo IntersectionObserver para toda la página. Sin JavaScript (o sin
 * IntersectionObserver) todo el contenido queda visible: el estado oculto solo
 * lo activa este script con `data-reveal-armed` en cada bloque que observa. Requiere cargar
 * `@piensa-it/ui-library/styles.css`.
 */
export { observeReveal, REVEAL_ROOT_MARGIN, type RevealOptions } from "./lib/reveal-core";

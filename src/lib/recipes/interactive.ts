/** Transición estándar para controles interactivos. */
export const interactiveTransition =
  "transition-[color,background-color,border-color,box-shadow,transform] duration-150 motion-reduce:transition-none motion-reduce:transform-none";

/**
 * Estado deshabilitado compartido. Cubre `disabled` (botones, campos) y
 * `aria-disabled="true"` (enlaces con forma de botón, que no tienen `disabled`;
 * para que tampoco naveguen, quitarles el `href`).
 */
export const disabledStyles =
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/lib/recipes/button";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /**
   * Renderiza el hijo directamente (ej. un <Link> o un `<a>`) en vez de un
   * <button>.
   *
   * Con `disabled`, el hijo queda realmente inerte (2.0.0, #239): le pone
   * `aria-disabled="true"`, `tabIndex={-1}` y veta su `onClick` con
   * `preventDefault()`. Antes el enlace seguía navegando. Según el hijo:
   * un `<a>` nativo pierde el `href` (`disabled` no existe en `<a>`); cualquier
   * otro hijo (Link de Next o de React Router, `<button>`, componente propio)
   * conserva sus props y recibe `disabled` (un `<button>` queda deshabilitado
   * de verdad).
   *
   * Sin React (Astro, HTML estático) el patrón es el mismo a mano:
   * `<a class={buttonVariants()} aria-disabled="true">` **sin `href`**. El
   * aspecto (opacidad, sin puntero) viene de `aria-disabled:` en la receta;
   * quitar el `href` es lo que impide navegar con Tab + Enter.
   *
   * Con un `<Link to>` de router, `to` no se toca: el `preventDefault()` evita
   * la navegación, pero el `href` que el router calcula se conserva.
   */
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, disabled, children, onClick, ...props }, ref) => {
    if (asChild && disabled && React.isValidElement<Record<string, unknown>>(children)) {
      // Slot da prioridad a las props del hijo, así que su `onClick` (y el `href`
      // de un `<a>` nativo) hay que quitarlos clonándolo. Cualquier otro hijo
      // (Link de router, componente propio) conserva sus props: puede exigir `href`.
      const isAnchor = children.type === "a";
      const inert = React.cloneElement(children, {
        ...(isAnchor ? { href: undefined } : null),
        onClick: (event: React.MouseEvent) => event.preventDefault(),
      });
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
          {...(isAnchor ? null : { disabled: true })}
          aria-disabled="true"
          tabIndex={-1}
        >
          {inert}
        </Slot>
      );
    }
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} disabled={asChild ? undefined : disabled} onClick={onClick} {...props}>
        {children}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };

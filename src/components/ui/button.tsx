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
   * Con `disabled`, el hijo queda realmente inerte (2.0.0, #239): `disabled` no
   * existe en un `<a>`, así que el botón le pone `aria-disabled="true"`,
   * `tabIndex={-1}`, le quita el `href` y veta su `onClick` con
   * `preventDefault()`. Antes el enlace seguía navegando.
   *
   * Sin React (Astro, HTML estático) el patrón es el mismo a mano:
   * `<a class={buttonVariants()} aria-disabled="true">` **sin `href`**. El
   * aspecto (opacidad, sin puntero) viene de `aria-disabled:` en la receta;
   * quitar el `href` es lo que impide navegar con Tab + Enter.
   *
   * Con un `<Link to>` de router, `to` no se puede quitar: el `preventDefault()`
   * evita la navegación, pero el `href` que el router calcula se conserva.
   */
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, disabled, children, onClick, ...props }, ref) => {
    if (asChild && disabled && React.isValidElement<Record<string, unknown>>(children)) {
      // Slot da prioridad a las props del hijo, así que `href` y su `onClick`
      // hay que quitarlos clonándolo; `disabled` no se reenvía (no existe en `<a>`).
      const inert = React.cloneElement(children, {
        href: undefined,
        onClick: (event: React.MouseEvent) => event.preventDefault(),
      });
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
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

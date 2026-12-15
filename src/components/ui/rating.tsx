import * as React from "react";
import { RatingGroup as ArkRatingGroup } from "@ark-ui/react/rating-group";
import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export interface RatingProps
  extends Omit<ArkRatingGroup.RootProps, "value" | "defaultValue" | "onChange" | "onValueChange" | "count" | "children" | "translations"> {
  /** Calificación actual (0 = sin calificar). */
  value?: number;
  /** Calificación inicial en modo no controlado. */
  defaultValue?: number;
  /** Se llama con el número de estrellas elegido. */
  onChange?: (value: number) => void;
  /** Cantidad de estrellas. Por defecto 5. */
  count?: number;
  /** Solo lectura: se muestra el valor sin permitir cambiarlo. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Etiqueta visible del control. Sin ella, un control interactivo se anuncia como «Calificación». */
  label?: React.ReactNode;
  /** Texto que anuncia el lector de pantalla para un valor. Por defecto «N de M». */
  formatValue?: (value: number, count: number) => string;
  /** Tamaño de las estrellas. */
  size?: "sm" | "md" | "lg";
}

const defaultFormat = (value: number, count: number) => `${value} de ${count}`;

/**
 * Calificación por estrellas sobre Ark UI `RatingGroup`.
 *
 * En modo interactivo cada estrella se anuncia «N de M» (en vez del «N stars»
 * por defecto de Ark). En `readOnly` las estrellas se ocultan a los lectores de
 * pantalla y se añade un único texto «4 de 5», para que no lean cinco símbolos
 * sueltos.
 */
const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
  (
    { value, defaultValue, onChange, count = 5, readOnly, disabled, label, formatValue = defaultFormat, size = "md", className, ...props },
    ref,
  ) => {
    const current = value ?? defaultValue ?? 0;
    return (
      <ArkRatingGroup.Root
        ref={ref}
        count={count}
        value={value}
        defaultValue={defaultValue}
        readOnly={readOnly}
        disabled={disabled}
        onValueChange={(details) => onChange?.(details.value)}
        translations={{ ratingValueText: (index) => formatValue(index, count) }}
        className={cn("inline-flex flex-col gap-1", className)}
        {...props}
      >
        {label ? (
          <ArkRatingGroup.Label className="text-sm font-medium text-foreground data-[disabled]:opacity-50">{label}</ArkRatingGroup.Label>
        ) : readOnly ? null : (
          <ArkRatingGroup.Label className="sr-only">Calificación</ArkRatingGroup.Label>
        )}
        <ArkRatingGroup.Control className="inline-flex items-center gap-0.5" aria-hidden={readOnly ? true : undefined}>
          <ArkRatingGroup.Context>
            {({ items }) =>
              items.map((index) => (
                <ArkRatingGroup.Item
                  key={index}
                  index={index}
                  className={cn(
                    // Estrella vacía: tono atenuado. Llena (`data-highlighted`): `warning`,
                    // el token ámbar de la librería, que se lee como «estrella» en cualquier
                    // marca y sale contrastado en claro y oscuro (primary cambia por marca).
                    "inline-flex text-muted-foreground/40 transition-colors outline-none data-[highlighted]:text-warning",
                    "focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
                    "data-[disabled]:opacity-50",
                    !readOnly && !disabled && "cursor-pointer",
                    size === "sm" && "[&_svg]:size-4",
                    size === "md" && "[&_svg]:size-5",
                    size === "lg" && "[&_svg]:size-7",
                  )}
                >
                  <Star className="fill-current" strokeWidth={1.5} aria-hidden="true" />
                </ArkRatingGroup.Item>
              ))
            }
          </ArkRatingGroup.Context>
        </ArkRatingGroup.Control>
        {readOnly ? <span className="sr-only">{formatValue(current, count)}</span> : null}
        <ArkRatingGroup.HiddenInput />
      </ArkRatingGroup.Root>
    );
  },
);
Rating.displayName = "Rating";

export { Rating };

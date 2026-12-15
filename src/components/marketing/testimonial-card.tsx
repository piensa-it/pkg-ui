import * as React from "react";

import { cn } from "@/lib/utils";
import { initialsFrom } from "@/lib/initials";
import { Avatar } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { Rating } from "../ui/rating";

export interface TestimonialAuthor {
  name: string;
  /** Cargo o empresa. */
  role?: string;
  /** Foto. Sin ella, `Avatar` muestra las iniciales del nombre. */
  avatarUrl?: string;
}

export interface TestimonialProduct {
  name: string;
  /** Color del producto, con clases de tokens (ej. `bg-primary/10 text-primary`). */
  className?: string;
}

export interface TestimonialCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "lang"> {
  /** Texto del testimonio, en el idioma original del cliente. */
  quote: React.ReactNode;
  /** Idioma del texto (ej. `"es"`), para que no se traduzca ni se lea con otra voz. */
  lang?: string;
  /** Calificación de 1 a 5. Sin ella no se pintan estrellas. */
  rating?: number;
  author: TestimonialAuthor;
  /** Producto reseñado, como insignia. */
  product?: TestimonialProduct;
  /** Enlace a la reseña original, para poder comprobarla. Obligatorio. */
  sourceUrl: string;
  /** Texto del enlace a la fuente. */
  sourceLabel?: string;
}

/**
 * Tarjeta de testimonio verificable: texto, estrellas, autor y enlace a la
 * fuente. Se compone con `Card`, `Avatar`, `Rating` (solo lectura) y `Badge`;
 * toma el estilo (`classic`, `poster`…) de `Card`. Semántica `figure` /
 * `blockquote` / `figcaption`.
 */
const TestimonialCard = React.forwardRef<HTMLDivElement, TestimonialCardProps>(
  ({ quote, lang, rating, author, product, sourceUrl, sourceLabel = "Ver el original", className, ...props }, ref) => (
    <Card ref={ref} className={cn("h-full", className)} {...props}>
      <figure className="m-0 flex h-full flex-col gap-4 p-inset">
        {rating ? <Rating value={rating} readOnly /> : null}
        <blockquote lang={lang} className="m-0 flex-1 leading-relaxed text-foreground">
          {quote}
        </blockquote>
        <figcaption className="flex items-center gap-3 border-t border-border pt-4">
          <Avatar src={author.avatarUrl} alt="" label={initialsFrom(author.name)} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="m-0 font-semibold leading-tight text-foreground">{author.name}</p>
            {author.role ? <p className="m-0 text-sm text-muted-foreground">{author.role}</p> : null}
          </div>
        </figcaption>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {product ? (
            <Badge variant="secondary" className={product.className}>
              {product.name}
            </Badge>
          ) : null}
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            {sourceLabel}
          </a>
        </div>
      </figure>
    </Card>
  ),
);
TestimonialCard.displayName = "TestimonialCard";

export { TestimonialCard };

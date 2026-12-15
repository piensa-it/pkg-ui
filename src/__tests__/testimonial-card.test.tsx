import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TestimonialCard } from "../components/marketing/testimonial-card";

const base = {
  quote: "Nos ahorró horas cada semana.",
  author: { name: "Valeria Contreras", role: "Gerente en Acme" },
  sourceUrl: "https://example.com/resena",
};

describe("TestimonialCard", () => {
  it("completa: muestra todo y el enlace a la fuente abre en otra pestaña con rel=noopener", () => {
    render(
      <TestimonialCard
        {...base}
        rating={5}
        author={{ ...base.author, avatarUrl: "https://example.com/a.png" }}
        product={{ name: "Deliver" }}
      />,
    );
    expect(screen.getByText("Nos ahorró horas cada semana.")).toBeInTheDocument();
    expect(screen.getByText("Valeria Contreras")).toBeInTheDocument();
    expect(screen.getByText("Gerente en Acme")).toBeInTheDocument();
    expect(screen.getByText("Deliver")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Ver el original" });
    expect(link).toHaveAttribute("href", "https://example.com/resena");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("sourceLabel personaliza el texto del enlace", () => {
    render(<TestimonialCard {...base} sourceLabel="See original" />);
    expect(screen.getByRole("link", { name: "See original" })).toBeInTheDocument();
  });

  it("sin foto: Avatar muestra las iniciales del nombre", () => {
    render(<TestimonialCard {...base} />);
    expect(screen.getByText("VC")).toBeInTheDocument();
  });

  it("otro idioma: el texto lleva lang y sin lang no se pone el atributo", () => {
    const { rerender } = render(<TestimonialCard {...base} lang="es" />);
    expect(screen.getByText("Nos ahorró horas cada semana.").closest("blockquote")).toHaveAttribute("lang", "es");
    rerender(<TestimonialCard {...base} />);
    expect(screen.getByText("Nos ahorró horas cada semana.").closest("blockquote")).not.toHaveAttribute("lang");
  });

  it("estrellas: con calificación 4 anuncia «4 de 5»", () => {
    render(<TestimonialCard {...base} rating={4} />);
    expect(screen.getByText("4 de 5")).toBeInTheDocument();
  });

  it("usa figure/blockquote/figcaption", () => {
    const { container } = render(<TestimonialCard {...base} />);
    expect(container.querySelector("figure blockquote")).not.toBeNull();
    expect(container.querySelector("figure figcaption")).not.toBeNull();
  });

  it("sourceUrl es obligatorio en los tipos", () => {
    // @ts-expect-error falta sourceUrl
    const element = <TestimonialCard quote="x" author={{ name: "A B" }} />;
    expect(element).toBeTruthy();
  });
});

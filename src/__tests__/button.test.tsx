import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../components/ui/button";

describe("Button", () => {
  it("renderiza el texto y responde a click", async () => {
    let clicked = false;
    render(<Button onClick={() => (clicked = true)}>Continuar</Button>);

    const button = screen.getByRole("button", { name: "Continuar" });
    expect(button).toBeInTheDocument();

    await userEvent.click(button);
    expect(clicked).toBe(true);
  });

  it("aplica la variante destructive", () => {
    render(<Button variant="destructive">Eliminar</Button>);
    expect(screen.getByRole("button", { name: "Eliminar" })).toHaveClass("bg-destructive");
  });

  it("se deshabilita correctamente", () => {
    render(<Button disabled>Deshabilitado</Button>);
    expect(screen.getByRole("button", { name: "Deshabilitado" })).toBeDisabled();
  });

  describe("asChild + disabled: enlace con forma de botón (#239)", () => {
    it("queda inerte: sin href, fuera del tabulado, anunciado como no disponible", () => {
      render(
        <Button asChild disabled>
          <a href="/destino">Enviar</a>
        </Button>,
      );
      const link = screen.getByText("Enviar");
      expect(link).toHaveAttribute("aria-disabled", "true");
      expect(link).not.toHaveAttribute("href");
      expect(link).toHaveAttribute("tabindex", "-1");
      expect(link).not.toHaveAttribute("disabled");
    });

    it("un hijo que no es <a> conserva su href (Link de router que lo exige)", () => {
      const received: Array<string | undefined> = [];
      const FakeLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(
        ({ href, ...rest }, ref) => {
          received.push(href);
          return <a ref={ref} href={href} {...rest} />;
        },
      );
      render(
        <Button asChild disabled>
          <FakeLink href="/destino">Ir</FakeLink>
        </Button>,
      );
      const link = screen.getByText("Ir");
      expect(received.every((href) => href === "/destino")).toBe(true);
      expect(link).toHaveAttribute("aria-disabled", "true");
      expect(link).toHaveAttribute("tabindex", "-1");
      fireEvent.click(link);
    });

    it("un hijo <button> queda deshabilitado de verdad", () => {
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <Button asChild disabled>
            <button type="submit">Enviar</button>
          </Button>
        </form>,
      );
      const button = screen.getByRole("button", { name: "Enviar" });
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute("aria-disabled", "true");
      fireEvent.click(button);
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("el clic no navega ni llama al onClick del hijo", async () => {
      const onClick = vi.fn();
      const seen: boolean[] = [];
      render(
        <div onClick={(event) => seen.push(event.defaultPrevented)}>
          <Button asChild disabled>
            <a href="/destino" onClick={onClick}>Enviar</a>
          </Button>
        </div>,
      );
      fireEvent.click(screen.getByText("Enviar"));
      expect(onClick).not.toHaveBeenCalled();
      expect(seen).toEqual([true]);
    });

    it("Tab no lo enfoca", async () => {
      render(
        <>
          <Button asChild disabled>
            <a href="/destino">Enviar</a>
          </Button>
          <button>Siguiente</button>
        </>,
      );
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Siguiente" })).toHaveFocus();
    });

    it("los estilos cubren aria-disabled", () => {
      render(
        <Button asChild disabled>
          <a href="/destino">Enviar</a>
        </Button>,
      );
      const link = screen.getByText("Enviar");
      expect(link).toHaveClass("aria-disabled:opacity-50");
      expect(link).toHaveClass("aria-disabled:[&:is(a)]:pointer-events-none");
    });

    it("un <button aria-disabled> sigue recibiendo punteros (tooltip, explicar)", async () => {
      const onClick = vi.fn();
      render(
        <Button aria-disabled="true" onClick={onClick}>
          Explicar
        </Button>,
      );
      const button = screen.getByRole("button", { name: "Explicar" });
      expect(button).toHaveClass("aria-disabled:opacity-50");
      expect(button.className).not.toMatch(/(^|\s)aria-disabled:pointer-events-none/);
      await userEvent.click(button);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("sin disabled, el enlace conserva href y onClick", async () => {
      const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
      render(
        <Button asChild>
          <a href="/destino" onClick={onClick}>Enviar</a>
        </Button>,
      );
      const link = screen.getByText("Enviar");
      expect(link).toHaveAttribute("href", "/destino");
      expect(link).not.toHaveAttribute("aria-disabled");
      await userEvent.click(link);
      expect(onClick).toHaveBeenCalledOnce();
    });

    it("el <button disabled> normal no cambia", () => {
      render(<Button disabled>Normal</Button>);
      const button = screen.getByRole("button", { name: "Normal" });
      expect(button).toBeDisabled();
      expect(button).not.toHaveAttribute("aria-disabled");
    });
  });
});

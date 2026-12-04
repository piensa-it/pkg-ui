import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Dialog, DialogTitle, DialogHeader, DialogFooter, DialogDescription } from "../components/ui/dialog";

describe("Dialog", () => {
  it("no renderiza contenido cuando open=false", () => {
    render(
      <Dialog open={false} onOpenChange={() => {}}>
        <DialogTitle>Título</DialogTitle>
      </Dialog>,
    );
    expect(screen.queryByText("Título")).not.toBeInTheDocument();
  });

  it("renderiza el contenido cuando open=true", () => {
    render(
      <Dialog open onOpenChange={() => {}}>
        <DialogTitle>Título</DialogTitle>
      </Dialog>,
    );
    expect(screen.getByText("Título")).toBeInTheDocument();
  });
});

describe("Dialog — subpartes de composición", () => {
  it("DialogHeader, DialogDescription y DialogFooter componen dentro del diálogo abierto", () => {
    render(
      <Dialog open onOpenChange={() => {}}>
        <DialogHeader data-testid="header">
          <DialogTitle>Confirmar</DialogTitle>
          <DialogDescription>Esta acción no se puede deshacer.</DialogDescription>
        </DialogHeader>
        <DialogFooter data-testid="footer">
          <button type="button">Cancelar</button>
        </DialogFooter>
      </Dialog>,
    );

    const dialogo = screen.getByRole("dialog");
    expect(screen.getByText("Esta acción no se puede deshacer.")).toBeInTheDocument();
    // DialogDescription usa Ark UI Description: el diálogo debe quedar descrito por él.
    const descripcion = screen.getByText("Esta acción no se puede deshacer.");
    expect(dialogo).toHaveAttribute("aria-describedby", descripcion.id);
    expect(screen.getByTestId("header")).toHaveClass("flex", "flex-col");
    expect(screen.getByTestId("footer")).toContainElement(screen.getByRole("button", { name: "Cancelar" }));
  });

  // #228: la cabecera se separa sola del contenido, deja sitio a la X y el
  // título no va pegado a la descripción. jsdom no mide; se fija el contrato de
  // clases, y el gate de navegador mide la geometría real.
  it("DialogHeader se separa del contenido con un margen de token, salvo si es lo último (#228)", () => {
    render(
      <Dialog open onOpenChange={() => {}}>
        <DialogHeader data-testid="header">
          <DialogTitle>Título</DialogTitle>
        </DialogHeader>
      </Dialog>,
    );
    expect(screen.getByTestId("header")).toHaveClass("mb-ui-md", "last:mb-0", "gap-ui-xs");
  });

  it("DialogHeader deja sitio al botón de cerrar solo cuando el botón está (#228)", () => {
    const { unmount } = render(
      <Dialog open onOpenChange={() => {}}>
        <DialogHeader data-testid="header" />
      </Dialog>,
    );
    const cuerpo = screen.getByTestId("header").parentElement!;
    expect(cuerpo).toHaveAttribute("data-close-button");
    expect(screen.getByTestId("header").className).toMatch(/in-data-\[close-button\]:px-/);
    unmount();

    render(
      <Dialog open onOpenChange={() => {}} hideCloseButton>
        <DialogHeader data-testid="header" />
      </Dialog>,
    );
    expect(screen.getByTestId("header").parentElement).not.toHaveAttribute("data-close-button");
  });

  it("DialogTitle tiene un interlineado legible, no leading-none (#228)", () => {
    render(
      <Dialog open onOpenChange={() => {}}>
        <DialogTitle>Título</DialogTitle>
      </Dialog>,
    );
    const titulo = screen.getByRole("heading", { name: "Título" });
    expect(titulo).not.toHaveClass("leading-none");
    expect(titulo).toHaveClass("leading-snug");
  });

  it("DialogHeader y DialogFooter reenvían className", () => {
    render(
      <Dialog open onOpenChange={() => {}}>
        <DialogHeader data-testid="header" className="mi-header" />
        <DialogFooter data-testid="footer" className="mi-footer" />
      </Dialog>,
    );
    expect(screen.getByTestId("header")).toHaveClass("mi-header");
    expect(screen.getByTestId("footer")).toHaveClass("mi-footer");
  });
});

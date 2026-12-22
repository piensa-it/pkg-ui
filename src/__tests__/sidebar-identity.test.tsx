import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SidebarIdentity } from "../components/layout/sidebar-identity";

const empresas = [
  { value: "acme", label: "Acme S.A.", badge: { label: "UAT", tone: "warning" as const } },
  { value: "globex", label: "Globex Ltda.", description: "Sucursal norte" },
];

/**
 * Sistema, compañía y módulo en la cabecera del menú (#119). Lo que se fija:
 * los tres, con el rótulo en el nombre del control; el módulo opcional sin
 * hueco; el cambio que notifica con el valor; el desvío por `onSelect` sin
 * montar menú; y que plegado la marca conserva el nombre y el disparador.
 */
describe("SidebarIdentity", () => {
  it("muestra sistema, compañía y módulo; el rótulo forma parte del nombre del control", () => {
    render(
      <SidebarIdentity
        system={{ name: "MiDivisa" }}
        company={{ caption: "Compañía", value: "acme", options: empresas, onChange: () => {} }}
        module={{ caption: "Módulo", value: "tesoreria", label: "Tesorería" }}
      />,
    );
    expect(screen.getByText("MiDivisa")).toBeInTheDocument();
    expect(screen.getByText("MI")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Compañía.*Acme S\.A\./ })).toBeInTheDocument();
    // Sin opciones ni desvío, el módulo es una etiqueta, no un control.
    expect(screen.getByText("Tesorería")).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    // El distintivo sale de la opción elegida y va con la compañía, no con el
    // sistema: el sistema es el mismo; el entorno se paraleliza por compañía.
    const uat = screen.getByText("UAT");
    expect(screen.getByRole("button", { name: /Compañía/ }).contains(uat)).toBe(true);
  });

  it("el módulo es opcional y `environment` explícito manda sobre el derivado", () => {
    render(<SidebarIdentity system={{ name: "Lynx" }} environment={{ label: "LOCAL" }} company={{ caption: "Compañía", value: "acme", options: empresas }} />);
    expect(screen.queryByText(/Módulo/)).not.toBeInTheDocument();
    expect(screen.getByText("LOCAL")).toBeInTheDocument();
    expect(screen.queryByText("UAT")).not.toBeInTheDocument();
  });

  it("cambiar de compañía abre el menú con las opciones y notifica con el valor", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SidebarIdentity system={{ name: "MiDivisa" }} company={{ caption: "Compañía", value: "acme", options: empresas, onChange }} />);
    await user.click(screen.getByRole("button", { name: /Compañía/ }));
    const globex = await screen.findByRole("menuitemradio", { name: /Globex/ });
    expect(screen.getByRole("menuitemradio", { name: /Acme/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Sucursal norte")).toBeInTheDocument();
    await user.click(globex);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("globex"));
  });

  it("con `dialog` el segmento abre el diálogo con buscador, fichas con detalles y «aquí estás»", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SidebarIdentity
        system={{ name: "MiDivisa" }}
        company={{
          caption: "Compañía",
          value: "acme",
          onChange,
          options: [
            { value: "acme", label: "Acme S.A.", description: "Entras como Administrador", details: [{ label: "NIT", value: "900.123.456" }] },
            { value: "globex", label: "Globex Ltda.", description: "Entras como Consulta", details: [{ label: "NIT", value: "800.987.654" }] },
          ],
          dialog: { title: "Compañías que puedes operar", hint: "¿Te falta un permiso? Pídelo." },
        }}
      />,
    );
    const boton = screen.getByRole("button", { name: /Compañía/ });
    expect(boton).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(boton);
    const dialogo = await screen.findByRole("dialog", { name: "Compañías que puedes operar" });
    expect(within(dialogo).getByRole("combobox", { name: "Buscar" })).toBeInTheDocument();
    expect(within(dialogo).getByText("900.123.456")).toBeInTheDocument();
    expect(within(dialogo).getByText("¿Te falta un permiso? Pídelo.")).toBeInTheDocument();
    await user.click(within(dialogo).getByRole("option", { name: /Globex/ }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("globex"));
  });

  it("con `onSelect` el segmento desvía a la aplicación y no monta menú", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<SidebarIdentity system={{ name: "CoreLink" }} module={{ caption: "Módulo", value: "ventas", label: "Ventas", onSelect }} />);
    const boton = screen.getByRole("button", { name: /Módulo.*Ventas/ });
    expect(boton).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(boton);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("plegado deja la marca con sistema y compañía en el nombre, y sigue abriendo el menú de compañía", async () => {
    const user = userEvent.setup();
    render(
      <SidebarIdentity
        collapsed
        system={{ name: "MiDivisa" }}
        company={{ caption: "Compañía", value: "acme", options: empresas, onChange: () => {} }}
        module={{ caption: "Módulo", value: "tesoreria", label: "Tesorería" }}
      />,
    );
    const marca = screen.getByRole("button", { name: "MiDivisa · Acme S.A. · Tesorería" });
    expect(marca.textContent).not.toContain("Acme");
    await user.click(marca);
    expect(await screen.findByRole("menuitemradio", { name: /Globex/ })).toBeInTheDocument();
  });

  it("plegado sin nada que elegir, la marca es solo una imagen con nombre", () => {
    render(<SidebarIdentity collapsed system={{ name: "Lynx" }} company={{ caption: "Compañía", value: "acme", label: "Acme S.A." }} />);
    expect(screen.getByRole("img", { name: "Lynx · Acme S.A." })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

/**
 * Marca propia del sistema (#246): `wordmark` se pinta en lugar del texto,
 * pero `name` sigue siendo el texto del nombre accesible y de las iniciales.
 */
describe("SidebarIdentity — marca propia (wordmark)", () => {
  const Marca = () => <span data-testid="marca">ACORELINK</span>;

  it("desplegado pinta la marca en lugar del texto, y el nombre sigue disponible para lectores de pantalla", () => {
    render(<SidebarIdentity system={{ name: "AcoreLink", wordmark: <Marca /> }} />);
    const marca = screen.getByTestId("marca");
    expect(marca).toBeInTheDocument();
    // La marca es visual: no se lee letra por letra; el nombre va en texto accesible.
    expect(marca.closest("[aria-hidden='true']")).not.toBeNull();
    expect(screen.getByText("AcoreLink")).toHaveClass("sr-only");
  });

  it("la marca no empuja la columna: su contenedor recorta y escala lo que sobra", () => {
    render(<SidebarIdentity system={{ name: "AcoreLink", wordmark: <Marca /> }} />);
    const contenedor = screen.getByTestId("marca").parentElement!;
    expect(contenedor).toHaveClass("min-w-0", "overflow-hidden");
  });

  it("plegado, el nombre accesible sale de `name`, no de la marca", () => {
    render(
      <SidebarIdentity
        collapsed
        system={{ name: "AcoreLink", wordmark: <Marca /> }}
        company={{ caption: "Compañía", value: "acme", label: "Acme S.A." }}
        module={{ caption: "Módulo", value: "cxp", label: "Cuentas por pagar" }}
      />,
    );
    expect(screen.getByRole("img", { name: "AcoreLink · Acme S.A. · Cuentas por pagar" })).toBeInTheDocument();
    expect(screen.queryByTestId("marca")).not.toBeInTheDocument();
    // Sin logo, las iniciales siguen saliendo de `name`.
    expect(screen.getByText("AC")).toBeInTheDocument();
  });

  it("sin `wordmark` se ve como siempre: el texto visible y las iniciales", () => {
    render(<SidebarIdentity system={{ name: "MiDivisa" }} />);
    expect(screen.getByText("MiDivisa")).not.toHaveClass("sr-only");
    expect(screen.getByText("MI")).toBeInTheDocument();
  });
});

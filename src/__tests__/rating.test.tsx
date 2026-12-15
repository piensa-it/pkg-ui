import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Rating } from "../components/ui/rating";

describe("Rating", () => {
  it("pinta `count` estrellas (5 por defecto)", () => {
    const { container } = render(<Rating value={3} onChange={() => {}} />);
    expect(container.querySelectorAll("[data-part='item']")).toHaveLength(5);
  });

  it("respeta `count` y marca las estrellas llenas con data-highlighted", () => {
    const { container } = render(<Rating value={2} count={4} onChange={() => {}} />);
    expect(container.querySelectorAll("[data-part='item']")).toHaveLength(4);
    expect(container.querySelectorAll("[data-part='item'][data-highlighted]")).toHaveLength(2);
  });

  it("solo lectura: anuncia «4 de 5» como texto accesible y no cinco símbolos sueltos", () => {
    render(<Rating value={4} readOnly />);
    expect(screen.getByText("4 de 5")).toBeInTheDocument();
    expect(screen.queryAllByRole("radio")).toHaveLength(0);
  });

  it("interactivo: cada estrella se anuncia «N de 5» y onChange recibe un número", async () => {
    const onChange = vi.fn();
    render(<Rating value={1} onChange={onChange} label="Calificación" />);
    const third = screen.getByRole("radio", { name: "3 de 5" });
    await userEvent.click(third);
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it("disabled no dispara onChange", async () => {
    const onChange = vi.fn();
    render(<Rating value={1} disabled onChange={onChange} />);
    await userEvent.click(screen.getAllByRole("radio")[2]!);
    expect(onChange).not.toHaveBeenCalled();
  });
});

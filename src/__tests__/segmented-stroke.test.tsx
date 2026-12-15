import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageSwitcher } from "../components/marketing/language-switcher";
import { ThemeToggle } from "../components/ui/theme-toggle";

// #238: los controles segmentados llevan el trazo y el borde de superficie de
// los botones vecinos (en poster, --stroke de 2px y tinta), no un 1px gris fijo.
describe("controles segmentados: trazo del estilo (#238)", () => {
  it("LanguageSwitcher segmentado usa --stroke y surface-border", () => {
    render(
      <LanguageSwitcher
        value="en"
        languages={[
          { code: "en", label: "English", href: "#" },
          { code: "es", label: "Español", href: "#es" },
        ]}
      />,
    );
    const box = screen.getByText("English").closest("nav") as HTMLElement;
    expect(box.className).toContain("border-(length:--stroke)");
    expect(box.className).toContain("border-surface-border");
    expect(box.className).not.toMatch(/(^|\s)border(\s|$)/);
  });

  it("ThemeToggle usa --stroke y surface-border", () => {
    render(<ThemeToggle />);
    const group = screen.getByRole("group");
    expect(group.className).toContain("border-(length:--stroke)");
    expect(group.className).toContain("border-surface-border");
    expect(group.className).not.toMatch(/(^|\s)border(\s|$)/);
  });
});

import type { Meta, StoryObj } from "@storybook/react-vite";
import { PublicHeader } from "./public-header";
import { Button } from "../ui/button";
import { ThemeToggle } from "../ui/theme-toggle";
import { LanguageSwitcher } from "./language-switcher";

// Logo placeholder neutro — cada producto pasa el suyo vía `logoSrc`.
const placeholderLogo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'%3E%3Crect width='36' height='36' rx='8' fill='%23334155'/%3E%3Ctext x='18' y='24' font-size='16' fill='white' text-anchor='middle' font-family='sans-serif'%3EP%3C/text%3E%3C/svg%3E";

const meta = {
  title: "Marketing/PublicHeader",
  component: PublicHeader,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Header público con scroll-aware blur y menú móvil. Sin acoplamiento a marca (logo/nombre por props) ni a router (`linkComponent` inyectable, usa `<a>` por defecto).",
      },
    },
  },
  args: {
    logoSrc: placeholderLogo,
    brandName: "Mi Producto",
    desktopNav: (
      <>
        <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
          Precios
        </a>
        <Button size="sm">Empezar gratis</Button>
      </>
    ),
    mobileNav: (
      <a href="#" className="py-2 text-sm text-muted-foreground">
        Precios
      </a>
    ),
    position: "static",
  },
} satisfies Meta<typeof PublicHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm text-muted-foreground">Contenido de la página</p>
      </div>
    </div>
  ),
};

/**
 * Página alta con el encabezado `sticky` ya desplazado: sirve para ver el
 * estado «con scroll» (borde y elevación de barra). En `poster` la barra no
 * lleva sombra dura (`--shadow-bar: 0 0 #0000`), solo su borde inferior (#237).
 */
export const ConScroll: Story = {
  name: "Con scroll (elevación de barra)",
  args: { position: "sticky" },
  render: (args) => (
    <div className="min-h-[200vh] bg-muted/50">
      <PublicHeader {...args} />
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm text-muted-foreground">Contenido de la página</p>
      </div>
    </div>
  ),
  play: async () => {
    window.scrollTo(0, 120);
    window.dispatchEvent(new Event("scroll"));
  },
};

export const ConBadgeYCrossLink: Story = {
  name: "Con badge y cross-link (ej. Personas/Empresas)",
  args: {
    badge: "Personas",
    crossLink: { to: "#", label: "¿Tienes una empresa?" },
  },
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

const anclas = (
  <>
    <a href="#" className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
      Módulos
    </a>
    <a href="#" className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
      Contacto
    </a>
  </>
);

export const DosFilasEnMovil: Story = {
  name: "Dos filas en móvil (ej. CoreLink, AdapterDian)",
  args: {
    mobileNav: undefined,
    desktopNav: anclas,
    actions: <Button size="sm">Login</Button>,
  },
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

export const SoloAccionesEnMovil: Story = {
  name: "Solo acciones en móvil (ej. Lynx)",
  args: {
    mobileNav: undefined,
    mobileLayout: "actions-only",
    desktopNav: anclas,
    actions: (
      <>
        <Button size="sm" variant="outline" className="hidden sm:inline-flex">
          Agenda tu demo
        </Button>
        <Button size="sm">Entrar</Button>
      </>
    ),
  },
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

export const SinNavegacion: Story = {
  name: "Sin navegación",
  args: { desktopNav: undefined, mobileNav: undefined },
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

export const EnIngles: Story = {
  name: "En inglés (labels)",
  args: {
    brandName: "Piensa IT",
    desktopNav: (
      <a href="#" className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground">
        Services
      </a>
    ),
    mobileNav: (
      <a href="#" className="py-2 text-sm text-muted-foreground">
        Services
      </a>
    ),
    actions: <Button size="sm">Book a call</Button>,
    labels: { openMenu: "Open menu", closeMenu: "Close menu", mainNav: "Main navigation", mobileNav: "Mobile navigation" },
  },
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

// Composición estándar de la plantilla (#217): firma, enlaces, idioma, tema de
// tres botones y dos acciones. Es la que se montaba sobre la marca entre ~1024
// y ~1180 px antes de colapsar por medida.
const enlaces = (labels: string[], vertical = false) => (
  <>
    {labels.map((label) => (
      <a
        key={label}
        href="#"
        className={
          vertical
            ? "rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground"
            : "rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
        }
      >
        {label}
      </a>
    ))}
  </>
);

const accionesCoreLink = (lang: "es" | "en") => (
  <>
    <LanguageSwitcher
      value={lang}
      languages={[
        { code: "en", label: "English", href: "#en" },
        { code: "es", label: "Español", href: "#es" },
      ]}
    />
    <ThemeToggle value="system" />
    <Button size="sm" variant="outline">
      {lang === "es" ? "Iniciar sesión" : "Log in"}
    </Button>
    <Button size="sm">{lang === "es" ? "Reserva tu evaluación" : "Book your assessment"}</Button>
  </>
);

const coreLinkArgs = (lang: "es" | "en") => {
  const labels = lang === "es"
    ? ["Módulos", "Grupos", "Desarrolladores", "Recursos", "Contacto"]
    : ["Modules", "Groups", "Developers", "Resources", "Contact"];
  return {
    logoSrc: undefined,
    brandName: "CoreLink",
    signature: true,
    desktopNav: enlaces(labels),
    mobileNav: enlaces(labels, true),
    actions: accionesCoreLink(lang),
  } satisfies Partial<Story["args"]>;
};

export const CoreLinkEspanol: Story = {
  name: "CoreLink en español (firma, 5 enlaces, idioma, tema, 2 acciones)",
  args: coreLinkArgs("es"),
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

export const CoreLinkIngles: Story = {
  name: "CoreLink en inglés",
  args: {
    ...coreLinkArgs("en"),
    labels: { openMenu: "Open menu", closeMenu: "Close menu", mainNav: "Main navigation", mobileNav: "Mobile navigation" },
  },
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

export const SeisEnlaces: Story = {
  name: "Seis enlaces (peor caso)",
  args: {
    ...coreLinkArgs("es"),
    desktopNav: enlaces(["Módulos", "Grupos", "Desarrolladores", "Recursos", "Precios", "Contacto"]),
    mobileNav: enlaces(["Módulos", "Grupos", "Desarrolladores", "Recursos", "Precios", "Contacto"], true),
  },
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

export const ConFirmaTemaEIdioma: Story = {
  name: "Con firma, tema e idioma (plantilla de landing)",
  args: {
    logoSrc: undefined,
    brandName: "Deliver",
    signature: true,
    mobileNav: undefined,
    desktopNav: anclas,
    actions: (
      <>
        <LanguageSwitcher value="en" languages={[{ code: "en", label: "English", href: "#" }, { code: "es", label: "Español", href: "#es" }]} />
        <ThemeToggle value="system" />
        <Button size="sm">Estimar mi plan</Button>
      </>
    ),
  },
  render: (args) => (
    <div className="min-h-48 bg-muted/50">
      <PublicHeader {...args} />
    </div>
  ),
};

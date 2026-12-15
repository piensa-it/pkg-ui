import type { Meta, StoryObj } from "@storybook/react-vite";

import { TestimonialCard } from "../marketing/testimonial-card";
import { Carousel } from "./carousel";

const testimonials = [
  { name: "Valeria Contreras", role: "Gerente financiera, Acme", product: "Deliver" },
  { name: "Andrés Gómez", role: "Contador, Nova", product: "AdapterDian" },
  { name: "Luisa Prieto", role: "Operaciones, Mercurio", product: "CoreLink" },
  { name: "Camilo Rey", role: "Fundador, Brújula", product: "MiDivisa" },
  { name: "Sara Beltrán", role: "TI, Horizonte", product: "Lynx" },
];

const cards = (count = testimonials.length) =>
  testimonials.slice(0, count).map((person, index) => (
    <TestimonialCard
      key={person.name}
      quote="Dejamos de perseguir facturas a mano: ahora cada envío queda registrado y el equipo lo nota."
      rating={index % 2 === 0 ? 5 : 4}
      lang="es"
      author={{ name: person.name, role: person.role }}
      product={{ name: person.product, className: "bg-primary/10 text-primary" }}
      sourceUrl="https://example.com/resena"
    />
  ));

const meta = {
  title: "UI/Carousel",
  component: Carousel,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Carrusel accesible sobre Ark UI: pista con scroll-snap, flechas, un punto por página y teclado (flechas, Inicio, Fin). Si todo cabe no pinta controles ni avanza. Con `autoplay` avanza una tarjeta cada 7 s (configurable), con botón visible de pausa (WCAG 2.2.2); se pausa con el cursor o el foco sobre las tarjetas, fuera de pantalla y con la pestaña oculta, y se detiene del todo cuando la persona desliza en horizontal o usa flechas, puntos o teclado (bajar la página con la rueda vertical no lo detiene). Con `prefers-reduced-motion: reduce` no avanza. Sin JavaScript queda una pista desplazable. Limitación: el deslizamiento usa el scroll suave nativo del navegador, su duración no se configura. `slidesPerPage` acepta un número o un objeto responsive (`{ base: 1, sm: 2, lg: 3 }`) resuelto por CSS.",
      },
    },
  },
  argTypes: {
    autoplay: { control: "boolean" },
    loop: { control: "boolean" },
  },
  args: {
    label: "Testimonios",
    slidesPerPage: { base: 1, sm: 2, lg: 3 },
    children: cards(),
  },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Testimonios (flechas y puntos)",
};

export const TodoCabe: Story = {
  name: "Todo cabe (sin controles)",
  args: { label: "Pocos testimonios", slidesPerPage: 2, children: cards(2) },
};

export const ConAutoplay: Story = {
  name: "Con avance automático",
  args: { label: "Testimonios automáticos", autoplay: { interval: 3000 } },
};

export const EstiloPoster: Story = {
  name: "Estilo poster",
  args: { label: "Testimonios poster", autoplay: true },
  decorators: [
    (Story) => (
      <div data-ui-look="poster" className="bg-background p-ui-lg">
        <Story />
      </div>
    ),
  ],
};

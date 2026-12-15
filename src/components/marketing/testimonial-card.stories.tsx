import type { Meta, StoryObj } from "@storybook/react-vite";

import { TestimonialCard } from "./testimonial-card";

const meta = {
  title: "Marketing/TestimonialCard",
  component: TestimonialCard,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: "Tarjeta de testimonio verificable: texto en el idioma del cliente, estrellas, autor y enlace a la fuente." } },
  },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
  args: {
    quote: "Dejamos de perseguir facturas a mano: ahora cada envío queda registrado y el equipo lo nota.",
    author: { name: "Valeria Contreras", role: "Gerente financiera, Acme" },
    sourceUrl: "https://example.com/resena",
  },
} satisfies Meta<typeof TestimonialCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Complete: Story = {
  name: "Completa",
  args: {
    rating: 5,
    lang: "es",
    author: { name: "Valeria Contreras", role: "Gerente financiera, Acme", avatarUrl: "/avatar-demo.png" },
    product: { name: "Deliver", className: "bg-primary/10 text-primary" },
  },
};

export const WithoutPhoto: Story = {
  name: "Sin foto (iniciales)",
  args: { rating: 4, product: { name: "AdapterDian" } },
};

export const OtherLanguage: Story = {
  name: "Otro idioma",
  args: {
    lang: "en",
    rating: 5,
    quote: "It cut our invoicing follow-ups in half within the first month.",
    author: { name: "Daniel Whitfield", role: "Operations Lead, Northwind" },
    sourceLabel: "See the original",
  },
};

export const Poster: Story = {
  name: "Estilo poster",
  args: { rating: 5, product: { name: "Deliver", className: "bg-primary/10 text-primary" } },
  decorators: [(Story) => <div data-ui-look="poster"><Story /></div>],
};

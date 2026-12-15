import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge } from "./badge";
import { Marquee } from "./marquee";

const products = [
  "Deliver",
  "AdapterDian",
  "CoreLink",
  "docsgen",
  "MiDivisa",
  "Lynx",
  "Nómina",
  "Inventario",
];

const ProductChip = ({ name }: { name: string }) => (
  <span className="whitespace-nowrap rounded-lg border-(length:--stroke) border-surface-border bg-surface px-ui-lg py-ui-sm text-lg font-semibold text-foreground">
    {name}
  </span>
);

const meta = {
  title: "UI/Marquee",
  component: Marquee,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Cinta infinita sobre Ark UI. Se detiene con el cursor y cuando algo dentro recibe foco, y trae un botón visible de pausa (WCAG 2.2.2). Las copias del bucle van `aria-hidden` e `inert`. Con `prefers-reduced-motion: reduce` no anima: una fila con scroll horizontal y sin botón. El HTML de servidor ya muestra los elementos en fila.",
      },
    },
  },
  argTypes: {
    speed: { control: { type: "number", min: 10, max: 300 } },
    spacing: { control: "select", options: ["sm", "md", "lg", "xl", "2xl"] },
  },
  args: {
    label: "Productos",
    children: products.map((name) => <ProductChip key={name} name={name} />),
  },
} satisfies Meta<typeof Marquee>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Cinta de productos",
};

export const Reversa: Story = {
  args: { reverse: true, label: "Tecnologías" },
};

export const ConEnlaces: Story = {
  name: "Con enlaces (el foco la detiene)",
  args: {
    label: "Productos con enlace",
    children: products.map((name) => (
      <a
        key={name}
        href={`#${name.toLowerCase()}`}
        className="whitespace-nowrap rounded-lg border-(length:--stroke) border-surface-border bg-surface px-ui-lg py-ui-sm text-lg font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {name}
      </a>
    )),
  },
};

export const ConInsignias: Story = {
  args: {
    label: "Estados",
    spacing: "md",
    speed: 30,
    children: ["Nuevo", "Beta", "Estable", "Próximamente"].map((name) => <Badge key={name}>{name}</Badge>),
  },
};

export const EstiloPoster: Story = {
  name: "Estilo poster",
  decorators: [
    (Story) => (
      <div data-ui-look="poster" className="bg-background p-ui-lg">
        <Story />
      </div>
    ),
  ],
};

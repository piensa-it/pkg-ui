import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rating } from "./rating";

const meta = {
  title: "UI/Rating",
  component: Rating,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: "Calificación por estrellas sobre Ark UI. Interactiva (`value`/`onChange`) o de solo lectura, donde el lector de pantalla anuncia «4 de 5» en vez de cinco símbolos." } },
  },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  name: "Interactiva",
  render: () => {
    const [value, setValue] = React.useState(3);
    return <Rating value={value} onChange={setValue} label="¿Cómo nos calificas?" />;
  },
};

export const ReadOnly: Story = {
  name: "Solo lectura",
  args: { value: 4, readOnly: true },
};

export const Sizes: Story = {
  name: "Tamaños y cantidad",
  render: () => (
    <div className="flex flex-col gap-3">
      <Rating value={4} readOnly size="sm" />
      <Rating value={4} readOnly size="md" />
      <Rating value={4} readOnly size="lg" />
      <Rating value={2} readOnly count={3} />
    </div>
  ),
};

export const Disabled: Story = {
  name: "Deshabilitada",
  args: { value: 2, disabled: true, label: "Calificación" },
};

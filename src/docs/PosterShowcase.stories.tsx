import type { Meta, StoryObj } from "@storybook/react-vite";
import { PosterMatrixView } from "./poster-matrix";

const meta = {
  title: "Casa Piensa IT/Matriz de estilos",
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: "Las mismas tres piezas en `classic` y en `poster`: la forma cambia, la estructura no." } },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const PosterMatrix: Story = {
  name: "Clásico frente a Afiche",
  render: () => <PosterMatrixView />,
};

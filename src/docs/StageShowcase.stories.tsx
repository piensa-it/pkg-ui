import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const meta = {
  title: "Casa Piensa IT/Escenario",
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "La paleta `stage` (rojo con realce ámbar, `--highlight`) junto al estilo `poster-paper` (papel crema en claro, tinta en oscuro). El realce es `bg-highlight`/`text-highlight-foreground`; el hover sigue siendo el gris neutro de `--accent`.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Rojo, ámbar y papel, con los atributos puestos en la raíz de la muestra. */
export const Escenario: Story = {
  name: "Escenario sobre papel",
  render: () => (
    <div data-ui-palette="stage" data-ui-look="poster-paper" className="min-h-screen bg-background p-ui-lg text-foreground">
      <div className="mx-auto flex max-w-3xl flex-col gap-stack">
        <div className="flex items-center gap-ui-sm">
          <span className="bg-highlight px-ui-sm py-ui-2xs font-heading text-highlight-foreground">En vivo</span>
          <Badge>Escenario</Badge>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Noche de afiche</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-ui-md">
            <p className="text-muted-foreground">
              Primario rojo, realce ámbar y neutros de papel. El hover de los botones sigue gris.
            </p>
            <div className="flex flex-wrap gap-ui-sm">
              <Button>Comprar entradas</Button>
              <Button variant="outline">Ver cartelera</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  ),
};

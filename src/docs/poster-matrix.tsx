import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Stat } from "@/components/ui/stat";

/** Las mismas tres piezas —formulario, tablero, landing— para comparar estilos. */
function Piezas() {
  return (
    <div className="flex flex-col gap-ui-lg p-ui-lg">
      <Card>
        <CardHeader>
          <CardTitle>Nueva factura</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-ui-sm">
          <Field label="Cliente">
            <Input placeholder="Nombre o NIT" />
          </Field>
          <div className="flex gap-ui-xs">
            <Button>Guardar</Button>
            <Button variant="outline">Cancelar</Button>
          </div>
        </CardContent>
      </Card>
      <div>
        <h3 className="mb-ui-sm font-heading text-lg font-semibold">Ventas del mes</h3>
        <Stat label="Facturado" value="$ 48.200.000" />
      </div>
      <div className="flex flex-col items-start gap-ui-sm">
        <h3 className="font-heading text-3xl font-bold">Software que suena en tu negocio</h3>
        <p className="text-muted-foreground">Ocho productos listos para usar y la experiencia para acompañarte a crecer.</p>
        <Button size="lg">Ver el portafolio</Button>
      </div>
    </div>
  );
}

/** `classic` a la izquierda, `poster` a la derecha. */
export function PosterMatrixView() {
  return (
    <div className="grid min-h-screen grid-cols-1 gap-px bg-border md:grid-cols-2">
      <section aria-label="Clásico" className="bg-ground">
        <Piezas />
      </section>
      <section aria-label="Afiche" data-ui-look="poster" className="bg-ground">
        <Piezas />
      </section>
    </div>
  );
}

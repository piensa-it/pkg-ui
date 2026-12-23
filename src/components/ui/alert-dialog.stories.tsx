import type { Meta, StoryObj } from "@storybook/react-vite";
import { RefreshCw, Trash2 } from "lucide-react";
import { AlertDialogHost, confirmAlert, type ConfirmAlertOptions } from "./alert-dialog";
import { Button } from "./button";

const meta = {
  title: "UI/AlertDialog",
  component: AlertDialogHost,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Diálogo de confirmación sobre Ark UI Dialog (`role=\"alertdialog\"`). `<AlertDialogHost />` ya está incluido dentro de `UiProvider`; llama a `confirmAlert(...)` desde cualquier parte de la app. `tone` elige el icono y su color; `variant`, el botón de confirmar. Sin `tone`, el icono sale de `variant`.",
      },
    },
  },
} satisfies Meta<typeof AlertDialogHost>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <>
      {/* Sin <AlertDialogHost /> aquí: UiProvider —que envuelve toda story vía
          el decorador de preview.tsx— ya monta uno. Repetirlo aquí montaba un
          segundo host suscrito al mismo store, así que cada confirmAlert(...)
          pintaba dos <alertdialog> idénticos a la vez (hallazgo de #53, al
          correr axe sobre el overlay abierto de verdad por primera vez). */}
      <Button
        variant="destructive"
        onClick={() =>
          confirmAlert({
            title: "¿Eliminar el registro?",
            description: "Esta acción no se puede deshacer.",
            variant: "destructive",
            onConfirm: () => {},
          })
        }
      >
        Eliminar
      </Button>
    </>
  ),
};

export const Superficies: Story = {
  render: () => (
    <>
      <div className="flex flex-wrap gap-3">
        {(["default", "outline", "elevated"] as const).map((surface) => (
          <Button
            key={surface}
            variant="outline"
            onClick={() =>
              confirmAlert({
                title: `Confirmación ${surface}`,
                description: "Elige la superficie adecuada para el contexto de la aplicación.",
                confirmLabel: "Confirmar",
                surface,
                onConfirm: () => {},
              })
            }
          >
            {surface}
          </Button>
        ))}
      </div>
    </>
  ),
};

const avisosPorTono: { etiqueta: string; opciones: Omit<ConfirmAlertOptions, "onConfirm"> }[] = [
  {
    etiqueta: "Información",
    opciones: { tone: "info", title: "¿Aprobar la nómina?", description: "Se enviará a pago el viernes.", confirmLabel: "Aprobar" },
  },
  {
    etiqueta: "Éxito",
    opciones: { tone: "success", title: "Importación lista", description: "¿Quieres ver los registros nuevos?", confirmLabel: "Ver registros" },
  },
  {
    etiqueta: "Advertencia",
    opciones: { tone: "warning", title: "¿Editar la tasa de cambio?", description: "La tasa varía 12 % frente a la de ayer.", confirmLabel: "Editar" },
  },
  {
    etiqueta: "Destructivo",
    opciones: {
      tone: "destructive",
      variant: "destructive",
      title: "¿Cancelar las vacaciones?",
      description: "Esta acción no se puede deshacer.",
      confirmLabel: "Cancelar vacaciones",
      cancelLabel: "Volver",
    },
  },
];

/** El tono elige el icono y su color. Una advertencia no vuelve destructivo el botón. */
export const Tonos: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {avisosPorTono.map(({ etiqueta, opciones }) => (
        <Button key={etiqueta} variant="outline" onClick={() => confirmAlert({ ...opciones, onConfirm: () => {} })}>
          {etiqueta}
        </Button>
      ))}
    </div>
  ),
};

/** `icon` reemplaza el icono y conserva el color del tono; `icon: null` lo quita. */
export const IconoPropio: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="outline"
        onClick={() =>
          confirmAlert({
            title: "¿Eliminar el producto?",
            description: "Esta acción no se puede deshacer.",
            confirmLabel: "Eliminar",
            variant: "destructive",
            icon: <Trash2 />,
            onConfirm: () => {},
          })
        }
      >
        Papelera
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          confirmAlert({
            title: "Hay una versión nueva",
            description: "Recarga la página para usarla.",
            confirmLabel: "Recargar",
            cancelLabel: "Después",
            icon: <RefreshCw />,
            onConfirm: () => {},
          })
        }
      >
        Actualizar
      </Button>
      <Button
        variant="outline"
        onClick={() => confirmAlert({ title: "¿Continuar?", description: "Sin icono ni hueco.", icon: null, onConfirm: () => {} })}
      >
        Sin icono
      </Button>
    </div>
  ),
};

/** En pantallas angostas el icono va encima del título, centrado con el texto. */
export const TituloLargo: Story = {
  render: () => (
    <Button
      variant="outline"
      onClick={() =>
        confirmAlert({
          tone: "warning",
          title: "¿Editar la tasa de cambio de todas las operaciones pendientes?",
          description: "El cambio recalcula los totales en pesos de las operaciones que aún no se han cerrado.",
          confirmLabel: "Editar la tasa",
          onConfirm: () => {},
        })
      }
    >
      Título largo
    </Button>
  ),
};

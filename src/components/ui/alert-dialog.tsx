import * as React from "react";
import { Dialog as ArkDialog } from "@ark-ui/react/dialog";
import { Portal } from "@ark-ui/react/portal";
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { backdropAnimation, dialogContentAnimation, elevationRing, overlayBackdrop } from "@/lib/style-helpers";
import { actionFooterVariants } from "@/lib/recipes/action-footer";

export type ConfirmAlertTone = "info" | "success" | "warning" | "destructive";

export interface ConfirmAlertOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Aspecto del botón de confirmar. */
  variant?: "default" | "destructive";
  /**
   * Icono y color del aviso, con los mismos tonos que `Alert`. No cambia el
   * botón: de eso se encarga `variant`. Por defecto sale de `variant`
   * (`destructive` → `destructive`; los demás → `info`).
   */
  tone?: ConfirmAlertTone;
  /**
   * Reemplaza el icono del tono y toma su color (ej. una papelera). Es
   * decorativo: los lectores de pantalla no lo anuncian. `null` lo quita.
   */
  icon?: React.ReactNode;
  surface?: "default" | "outline" | "elevated";
  onConfirm: () => void;
  onCancel?: () => void;
}

/** Mismos iconos que los ejemplos de `Alert`, para que cada tono se lea igual en toda la librería. */
const TONES: Record<ConfirmAlertTone, { Icon: LucideIcon; className: string }> = {
  info: { Icon: Info, className: "bg-primary/10 text-primary" },
  success: { Icon: CircleCheck, className: "bg-success/10 text-success" },
  warning: { Icon: TriangleAlert, className: "bg-warning/10 text-warning" },
  destructive: { Icon: CircleAlert, className: "bg-destructive/10 text-destructive" },
};

function AlertIcon({ tone, icon }: { tone: ConfirmAlertTone; icon: React.ReactNode }) {
  const { Icon, className } = TONES[tone];
  const content = icon === undefined ? <Icon /> : icon;
  if (content === null || content === false) return null;
  return (
    <div
      aria-hidden="true"
      data-tone={tone}
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-full [&_svg]:size-5", className)}
    >
      {content}
    </div>
  );
}

type AlertState = (ConfirmAlertOptions & { open: boolean }) | null;

/**
 * Store mínimo (pub-sub) para exponer `confirmAlert(...)` como API
 * imperativa global — Ark UI es headless y no trae, a diferencia de
 * PrimeReact `ConfirmDialog`, una cola de diálogos administrada
 * internamente, así que la implementamos nosotros sobre `Dialog`.
 */
let state: AlertState = null;
const listeners = new Set<() => void>();

function setState(next: AlertState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return null;
}

/**
 * Abre un diálogo de confirmación modal (`role="alertdialog"`), con foco
 * inicial en el botón "más seguro" (cancelar) y sin cierre por click afuera,
 * según el patrón WAI-ARIA para alertdialog.
 * @example confirmAlert({ title: "¿Eliminar el registro?", variant: "destructive", onConfirm: () => remove(id) })
 * @example confirmAlert({ title: "¿Editar la tasa de cambio?", tone: "warning", onConfirm: () => save() })
 */
function confirmAlert(options: ConfirmAlertOptions) {
  setState({ ...options, open: true });
}

/**
 * `<AlertDialogHost />` se monta una única vez (ya incluido dentro de
 * `UiProvider`, no hace falta agregarlo manualmente). Habilita
 * `confirmAlert(...)` en cualquier parte de la app.
 */
function AlertDialogHost() {
  // En el servidor no hay diálogo abierto: sin este tercer argumento React
  // no puede renderizar el host, y todo `UiProvider` rompía el SSR (#183).
  const current = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const cancelRef = React.useRef<HTMLButtonElement>(null);

  // El store vive fuera de React y sobrevive al desmontaje de este
  // componente por defecto. `AlertDialogHost` es el único que puede pintarlo,
  // así que si se desmonta —remontaje de la app, un microfrontend, Storybook
  // cambiando de story— nadie debe heredar un diálogo abierto con un
  // `onConfirm` de un ciclo de vida que ya no existe (#138).
  React.useEffect(() => () => setState(null), []);

  const close = () => setState(current ? { ...current, open: false } : null);

  return (
    <ArkDialog.Root
      role="alertdialog"
      open={current?.open ?? false}
      onOpenChange={(details) => {
        if (!details.open) close();
      }}
      closeOnInteractOutside={false}
      initialFocusEl={() => cancelRef.current}
      lazyMount
      unmountOnExit
      // `close()` deja `open: false` en vez de `null`: con `unmountOnExit` el
      // contenido (título, descripción, variante) tiene que seguir
      // pintándose mientras el diálogo se desvanece, o la animación de
      // salida se ve con el diálogo ya vacío. Las opciones —y con ellas el
      // `onConfirm` y su árbol de closures— se sueltan aquí, en
      // `onExitComplete`, que Ark UI invoca cuando la animación de salida
      // termina (o de inmediato si no hay ninguna, ver @zag-js/presence). Así
      // no se retienen indefinidamente pero tampoco se corta la animación.
      onExitComplete={() => setState(null)}
    >
      <Portal>
        <ArkDialog.Backdrop className={cn("fixed inset-0 z-50", overlayBackdrop, backdropAnimation)} />
        <ArkDialog.Positioner className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <ArkDialog.Content
            className={cn(
              "w-full max-w-md rounded-lg border border-border bg-raised p-6 shadow-lg outline-hidden",
              current?.surface === "outline" && "border-2 shadow-none",
              current?.surface === "elevated" && "rounded-2xl border-border/70 shadow-2xl",
              elevationRing,
              dialogContentAnimation,
            )}
          >
            {/* En angosto el texto va centrado, así que el icono va encima; desde `sm`, a la izquierda. */}
            <div className="flex flex-col items-center gap-ui-sm sm:flex-row sm:items-start">
              <AlertIcon
                tone={current?.tone ?? (current?.variant === "destructive" ? "destructive" : "info")}
                icon={current?.icon}
              />
              <div className="flex w-full min-w-0 flex-1 flex-col gap-ui-xs text-center sm:text-left">
                <ArkDialog.Title className="font-heading text-lg font-semibold leading-snug tracking-tight">
                  {current?.title}
                </ArkDialog.Title>
                {current?.description ? (
                  <ArkDialog.Description className="text-sm text-muted-foreground">
                    {current.description}
                  </ArkDialog.Description>
                ) : null}
              </div>
            </div>
            <div className={actionFooterVariants()}>
              <ArkDialog.CloseTrigger asChild>
                <Button
                  ref={cancelRef}
                  variant="outline"
                  onClick={() => {
                    current?.onCancel?.();
                  }}
                >
                  {current?.cancelLabel ?? "Cancelar"}
                </Button>
              </ArkDialog.CloseTrigger>
              <Button
                variant={current?.variant === "destructive" ? "destructive" : "solid"}
                onClick={() => {
                  current?.onConfirm();
                  close();
                }}
              >
                {current?.confirmLabel ?? "Aceptar"}
              </Button>
            </div>
          </ArkDialog.Content>
        </ArkDialog.Positioner>
      </Portal>
    </ArkDialog.Root>
  );
}

export { AlertDialogHost, confirmAlert };

/**
 * El store es intencionalmente privado del módulo (ver comentario junto a
 * `state`): nada fuera de este fichero debe leerlo ni escribirlo. Se expone
 * aquí, sin pasar por `src/index.ts`, solo para la única prueba que no puede
 * comprobarse desde fuera: que cerrar un diálogo suelta las opciones (y con
 * ellas el `onConfirm`) en vez de conservarlas con `open: false` — eso es
 * retención de memoria, invisible en el DOM. Todo lo demás sobre este store
 * (qué hereda un remontaje, si un `onConfirm` viejo puede dispararse) se
 * prueba por conducta observable, sin este hook — ver `alert-dialog.test.tsx`.
 */
export const __alertDialogTestHooks = { getState: getSnapshot };

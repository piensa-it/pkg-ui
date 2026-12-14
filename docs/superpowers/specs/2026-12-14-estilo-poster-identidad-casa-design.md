# Estilo `poster` e identidad de la casa Piensa IT — diseño

Fecha: 2026-12-14 · Estado: aprobado para plan

## Por qué

La web www.piensait.com estrenó una identidad «afiche rock» (`web-piensait/src/styles/rock.css`):
esquinas rectas, sombras duras desplazadas, bordes de tinta, titulares en Anton
mayúscula y una voz de escenario («¡A todo volumen!», «Hablar con un rockstar»).
Hoy esa forma vive solo en la web, escrita a mano. Se quiere:

1. que la **forma** (no el color) de los componentes de la librería pueda verse
   así, para tener un lineamiento gráfico uniforme entre la casa y sus productos;
2. una guía de **voz y tono** de marca;
3. que todo sea **elegible**: no aplica a todas las aplicaciones (un ERP no
   habla como un afiche).

## Alcance

Entra:

- Estilo visual nuevo `data-ui-look="poster"`.
- Seis tokens de forma nuevos que los componentes leen; `classic` los fija al
  valor que equivale a hoy.
- Fuente de titulares opcional `data-ui-font="anton"`.
- Dos páginas de documentación en Storybook: «Lineamiento gráfico» y «Voz y tono».

No entra:

- Color. `poster` no toca `--primary` ni la paleta; el rojo de la web es
  `ruby`. Una paleta rojo + ámbar queda para cuando alguien la pida.
- La escenografía de la web (ampli, vinilos, ecualizador, cinta de gira,
  Permanent Marker, titulares huecos).
- Cambiar los valores de fábrica de ningún consumidor.
- Variantes nuevas de componente o props nuevas.

## 1. Estilo `poster`

Se declara en `src/styles/looks.css` junto a `soft`, `deep` y `flat`, se registra
en `BUNDLED_LOOKS` (`src/lib/appearance-presets.ts`) con su miniatura en
`AppearanceSettings`, y se ofrece en el selector `look` de Storybook.

### Contrato de tokens

La lista cerrada de `looks.css` («neutros, forma, sombra, menú») se amplía con
un grupo **trazo y pulsación**. Se documenta en la cabecera del archivo.

| Token | Qué gobierna | `classic` (= hoy) | `poster` |
|---|---|---|---|
| `--radius` | radio base (existente) | `0.625rem` | `0.125rem` |
| `--shadow-raised` | sombra de superficie elevada (existente) | la actual | `6px 6px 0 hsl(var(--foreground))` |
| `--shadow-sm` | sombra pequeña (existente) | la actual | `3px 3px 0 hsl(var(--foreground))` |
| `--stroke` | grosor de borde de tarjetas, paneles y controles | `1px` | `2px` |
| `--stroke-color` | color de ese borde | sin declarar: cada pieza usa `var(--stroke-color, <su borde actual>)` | `hsl(var(--foreground))` |
| `--shadow-control` | sombra de botones sólidos y de contorno | `none` | `4px 4px 0 hsl(var(--primary))` |
| `--press-offset` | desplazamiento al pulsar; la sombra se acorta lo mismo | `0px` | `2px` |
| `--heading-case` | `text-transform` de `font-heading` | `none` | `uppercase` |
| `--heading-tracking` | `letter-spacing` de `font-heading` | `normal` | `0.02em` |

Reglas:

- `classic` no redefine nada: los valores de la columna «= hoy» se declaran en
  `:root` (salvo `--stroke-color`, que se deja sin declarar para que cada pieza
  caiga a su propio borde) y deben producir **exactamente** el render actual.
- `poster` en oscuro (`.dark`) invierte la tinta: bordes y sombras en
  `--foreground` claro sobre fondo oscuro, que es el «escenario» de la web.
- Neutros: `poster` conserva los de `classic` (el crema de la web es color de
  la web, no forma).

### Componentes que leen los tokens nuevos

Sin cambio de anatomía ni de props. Cada uno cambia su clase de borde, sombra o
pulsación para apoyarse en el token:

- `Button` (variantes `default`, `outline`, `secondary`, `destructive`;
  **no** `ghost` ni `link`): `shadow-[var(--shadow-control)]` y, en `:active`,
  `translate(var(--press-offset), var(--press-offset))`.
- `Card`, `Stat`, `Chart` con marco, marco de `DataTable`: borde `--stroke` /
  `--stroke-color`.
- `Input`, `Textarea`, `Select`, `MultiSelect`, `DatePicker`, `AutoComplete`:
  borde `--stroke`. El color de borde de los controles **no** pasa a
  `--stroke-color`: el estado (foco, inválido) sigue mandando.
- `Dialog`, `Sheet`, `Popover`, `Menu`: borde y sombra del panel.
- `Badge`: borde `--stroke`.
- Titulares: la utilidad `font-heading` aplica `--heading-case` y
  `--heading-tracking`.

Con `prefers-reduced-motion`, `--press-offset` no anima (sin transición).

## 2. Fuente `anton`

- `data-ui-font="anton"`: cambia **solo** `--font-heading` a Anton; el texto
  corrido sigue en Geist.
- Se empaqueta como las demás (`src/styles/fonts.css`, `@fontsource/anton`,
  solo `latin` 400, en `devDependencies`).
- Elegible en `AppearanceSettings` y en el selector de Storybook.
- Es independiente del estilo: `poster` + Geist es la combinación esperada en un
  ERP; `poster` + Anton, en webs y landings.

## 3. Documentación

Dos páginas MDX en `src/docs/`, bajo el título «Casa Piensa IT/…».

### «Lineamiento gráfico»

- Qué es identidad compartida de la casa (forma: esquinas, sombra dura, trazo,
  titulares) y qué es libre de cada producto (paleta, ilustración, escenografía).
- Cuándo usar `poster`: webs públicas, landings y productos con cara de marca.
  Con moderación en pantallas densas: sombras y trazo sí; titulares en
  mayúscula, solo en los encabezados de página, no en cada tarjeta.
- Matriz viva: formulario, tablero y bloque de landing, en `classic` y en
  `poster`, claro y oscuro.
- Cómo activarlo (`data-ui-look`, `data-ui-font`, `AppearanceSettings`).

### «Voz y tono»

Dos registros, elegibles por pantalla (no por app):

- **Escenario**: web, landings, onboarding, estados vacíos y celebraciones.
  Directo, con energía y metáfora musical medida («¡A todo volumen!», «La
  tarima está vacía», «Hablar con un rockstar»).
- **Estudio**: operar el producto (facturas, pagos, errores, borrados). Claro,
  breve, sin chiste.

Contenido: principios de cada registro, tabla *sí / no*, y microcopy lado a lado
para botón principal, error, estado vacío, confirmación de borrado y éxito. Regla
dura: un error que cuesta dinero o datos siempre va en **estudio**.

## Pruebas

- `src/__tests__/design-tokens.test.ts`: `poster` entra en la comprobación de
  contraste AA de cada estilo, en claro y oscuro (bordes de tinta incluidos).
- Prueba unitaria: los tokens nuevos están declarados en `:root` con los valores
  «= hoy», y `poster` los redefine.
- Captura de referencia Linux nueva: la vitrina de superficies y la de controles
  en `poster`, claro y oscuro.
- Garantía de opt-in: **ninguna** captura de referencia existente cambia. Si una
  cambia, `classic` no quedó idéntico y es un error del cambio.
- `revisar-api-publica` antes del release: se espera *minor* (tokens y opciones
  nuevos, sin props ni exports eliminados).

## Riesgos

- **Regresión silenciosa en `classic`** al cambiar clases de borde/sombra por
  tokens: lo cubren las capturas existentes, que no deben moverse.
- **Mayúsculas y accesibilidad**: `text-transform` no cambia el texto leído por
  lectores de pantalla; se aplica solo a `font-heading`, no a párrafos.
- **Anton en titulares largos**: es condensada; los títulos de más de ~8
  palabras se leen peor. La guía lo dice.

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
- Seis tokens nuevos de trazo, pulsación y titulares; `:root` los fija al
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
un grupo **trazo y pulsación**. Se documenta en la cabecera del archivo y en la
lista `allowed` de `design-tokens.test.ts`.

| Token | Qué gobierna | `:root` (= hoy) | `poster` |
|---|---|---|---|
| `--radius` | radio base (existente) | `0.625rem` | `0.125rem` |
| `--shadow-sm` | sombra pequeña (existente) | la actual | `3px 3px 0 hsl(var(--foreground))` |
| `--shadow-raised` | sombra de superficie elevada (existente) | la actual | `6px 6px 0 hsl(var(--foreground))` |
| `--surface-border`, `--raised-border`, `--input` | color de borde (existentes, neutros) | los actuales | tinta: `0 0% 10%` en claro, `0 0% 85%` en oscuro |
| `--stroke` (nuevo) | grosor de borde de tarjetas, paneles y controles | `1px` | `2px` |
| `--shadow-control` (nuevo) | sombra de botón `solid`, `surface`, `destructive` | `var(--shadow-sm)` | `4px 4px 0 hsl(var(--foreground))` |
| `--shadow-control-active` (nuevo) | esa sombra al pulsar | `var(--shadow-control)` | `2px 2px 0 hsl(var(--foreground))` |
| `--press-offset` (nuevo) | desplazamiento del botón al pulsar | `0px` | `2px` |
| `--heading-case` (nuevo) | `text-transform` de `font-heading` | sin declarar | `uppercase` |
| `--heading-tracking` (nuevo) | `letter-spacing` de `font-heading` | sin declarar | `0.02em` |

Reglas:

- `classic` no redefine nada. Con los valores de `:root` el render es
  **idéntico** al de hoy: `--shadow-control` vale lo que ya llevaban esos
  botones (`shadow-sm`), y `--heading-*` sin declarar hacen que su propiedad
  herede, igual que hoy.
- El color del borde lo dan los neutros de borde que un estilo ya puede mover;
  no hace falta un token de color nuevo. `--border` (separadores de tabla y
  menú) **no** pasa a tinta: líneas finas de 1 px siguen siendo discretas.
- `poster` en oscuro invierte la tinta por sí solo: las sombras usan
  `hsl(var(--foreground))`, que en `.dark` es claro.
- Neutros de fondo: `poster` declara los mismos valores que `classic` (la
  prueba exige que cada estilo declare sus neutros).

### Componentes que leen los tokens nuevos

Sin cambio de anatomía ni de props:

- `Button` (receta `src/lib/recipes/button.ts`): `solid`, `surface` y
  `destructive` cambian `shadow-sm` por `shadow-(--shadow-control)` y suman
  `active:shadow-(--shadow-control-active)` y
  `active:translate-x-(--press-offset) active:translate-y-(--press-offset)`.
  `outline`, `subtle`, `plain` y `link` no llevan sombra (como hoy).
- Grosor `border-(length:--stroke)` en: `Card`, `Stat`, el marco de
  `DataTable`, el panel de `Dialog`, `Sheet` (su lado), `Popover`, el panel de
  `field-control` (Select, MultiSelect, DatePicker, AutoComplete) y las
  variantes `outline`/`surface` de `field-control` e `input`.
  El color de borde de los controles en foco o inválidos sigue mandando.
- Titulares: regla base `.font-heading { text-transform: var(--heading-case);
  letter-spacing: var(--heading-tracking); }` en `globals.css`. Una utilidad
  `tracking-*` explícita en el componente sigue ganando.
- `Badge` queda fuera: sus variantes son de borde transparente.

Con `prefers-reduced-motion` el desplazamiento no anima (la transición del
botón ya la apaga `interactiveTransition`).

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
  «= hoy» (y `--heading-*` sin declarar), y `poster` los redefine.
- La captura de estilos (`looks-*.png`) incluye `poster`, en claro y oscuro.
- Garantía de opt-in: **ninguna** captura de referencia existente cambia, salvo
  `looks-light.png` y `looks-dark.png`, que muestran todos los estilos uno al
  lado del otro y ganan la columna de `poster`. Cualquier otra que cambie es una
  regresión de `classic`.
- `revisar-api-publica` antes del release: se espera *minor* (tokens y opciones
  nuevos, sin props ni exports eliminados).

## Riesgos

- **Regresión silenciosa en `classic`** al cambiar clases de borde/sombra por
  tokens: lo cubren las capturas existentes, que no deben moverse.
- **Mayúsculas y accesibilidad**: `text-transform` no cambia el texto leído por
  lectores de pantalla; se aplica solo a `font-heading`, no a párrafos.
- **Anton en titulares largos**: es condensada; los títulos de más de ~8
  palabras se leen peor. La guía lo dice.

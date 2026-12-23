# Changelog

Todos los cambios relevantes de `@piensa-it/ui-library` se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y
el versionado, [SemVer](https://semver.org/lang/es/).

## Para repos consumidores: workarounds que ya puedes soltar

Nota de adopción para las apps que consumen la librería. Si tu app llevaba un
parche temporal por alguno de estos bugs mientras se corregían aguas arriba,
sube al menos a la versión indicada y **quita el workaround**. Ninguno de estos
arreglos es un cambio incompatible: subir es seguro.

- **`DataTable`: abrir «Personalizar tabla» desplazaba toda la página** — desde
  **1.7.1** (#224). Si sujetabas el scroll o limitabas la altura de ese panel desde tu
  app, quítalo.
- **`UiProvider` en SSR / prerender / islas de Astro** — desde **1.4.0** (#183).
  Fallaba con «Missing getServerSnapshot». Ya no hace falta montarlo solo
  después de hidratar: quita ese aplazamiento.
- **`Progress` se veía siempre lleno** — desde **1.6.0** (#206). Si forzabas el
  `width` de la barra a mano, quítalo; ya usa `calc(var(--percent) * 1%)`.
- **Tema oscuro / `Section inverted` perdían la marca** — desde **1.6.0** (#212).
  Si re-declarabas `--primary` dentro de `.dark`, ya no hace falta: se deriva de
  `--brand-primary`.
- **`AnimatedNumber` se quedaba en 0 bajo StrictMode** — desde **1.6.0** (#180).
  Si desactivabas StrictMode o remontabas con `key` para forzar la animación,
  quítalo.
- **`Field` desplazaba el control cuando el campo vecino tenía descripción** —
  desde **1.6.0** (#178). Si alineabas los controles a mano, quítalo.
- **`PricingTable`/`PricingPlans` se recortaban o desbordaban en móvil** — desde
  **1.6.0** (#218). Si tenías CSS móvil propio para esos precios, quítalo.
- **`PublicHeader` montaba el menú sobre la marca entre ~1024 y ~1180 px** —
  desde **1.6.0** (#217). Si ocultabas la navegación en ese rango con un
  breakpoint propio, quítalo: ahora colapsa solo cuando el contenido no cabe.

## [2.2.0] - 2026-12-23

### Added

- **`confirmAlert` muestra un icono según el tipo de aviso** (#248): `tone` (`info`, `success`, `warning`, `destructive`) elige el icono y su color, e `icon` lo reemplaza por uno propio (`icon: null` lo quita). `tone` no cambia el botón; de eso se sigue encargando `variant`.

### Changed

- **Los avisos de `confirmAlert` que ya existen pasan a mostrar icono** (#248), sin tocar código: el destructivo si llevan `variant: "destructive"` y el de información en los demás. Para dejar uno como antes, `icon: null`.

### Fixed

- **El botón de confirmar de `confirmAlert` se ve como la acción principal** (#247). Sin `variant: "destructive"` salía como texto simple, porque pedía una variante de `Button` que no existe. Cambia el aspecto de todos los avisos no destructivos.

## [2.1.0] - 2026-12-22

### Added

- **`SidebarIdentity` admite la marca propia del sistema** (#246): `system.wordmark` (un `ReactNode`, p. ej. un SVG o `<img>`) reemplaza el texto de `name` en el menú desplegado. El nombre sigue disponible para lectores de pantalla, el menú plegado conserva su nombre accesible y sus iniciales, y una marca más ancha que la columna se recorta sin desbordar el menú. Sin `wordmark`, todo queda igual.

## [2.0.0] - 2026-12-14

Épica #235: Afiche completo para www.piensait.com y las webs de la casa.

### Breaking

- **`Button asChild disabled` ahora deja el enlace realmente inerte** (#239). Antes `disabled` se descartaba y el enlace seguía navegando. Ahora el hijo recibe `aria-disabled="true"`, `tabIndex={-1}` y su `onClick` queda vetado con `preventDefault()`. Un `<a>` nativo además pierde el `href`; cualquier otro hijo (Link de Next o de React Router, `<button>`, componente propio) conserva sus props y recibe `disabled`.
  - **Qué hacer:** si usabas `<Button asChild disabled><a href>` esperando que el enlace siguiera funcionando, quita `disabled`. Si dependías de que un `<Link>` deshabilitado navegara, ya no lo hace. Sin React, pon `aria-disabled="true"` y **quita el `href`** a mano.
- **`Reveal` cambia de atributos y de mecanismo** (#242). `data-ui-reveal` y `data-ui-motion` desaparecen: ahora son `data-reveal` (variante), `data-revealed` y `data-reveal-armed`, compartidos con el script sin React `@piensa-it/ui-library/reveal`. La animación pasa de keyframes a una transición de `opacity`/`transform`, y solo oculta elementos armados (sin JavaScript el contenido se ve).
  - **Qué hacer:** si tenías CSS o pruebas apuntando a `[data-ui-reveal]` o `[data-ui-motion]`, cámbialos por `[data-reveal]`, `[data-revealed]` o `[data-reveal-armed]`. Si sobrescribías los `@keyframes`, sobrescribe la transición (una clase `transition-*` tuya ya le gana: el CSS vive en `@layer components`).
- **`aria-disabled` ahora atenúa `Button`, `Input`, `Textarea` y `Checkbox`** (#239). `disabledStyles` suma `aria-disabled:opacity-50` (solo opacidad: no bloquea el puntero, para poder explicar el porqué en un Tooltip) y `aria-disabled:[&:is(a)]:pointer-events-none` solo para enlaces.
  - **Qué hacer:** si marcabas un control con `aria-disabled` y lo querías a plena opacidad, pásale `className="aria-disabled:opacity-100"`. Si necesitabas que un `<button aria-disabled>` no reciba clics, ignóralos en el manejador (es lo correcto para accesibilidad).
- **El preset de Tailwind añade el color `highlight`** (#240), que puede chocar con un `highlight` propio de tu `theme.extend.colors`.
  - **Qué hacer:** si ya definías `highlight`, renómbralo o conserva el tuyo extendiendo después del preset; si no, no hay nada que cambiar. Por defecto es un ámbar; cada paleta incluida trae el suyo, y una paleta propia (`createPalette`) hereda el de fábrica.

### Added

- **`Marquee`: cinta infinita sobre Ark UI** (#241), con pausa por hover, foco y botón, y sin animación con `prefers-reduced-motion` (fila desplazable). Sale ya en el HTML de servidor, sin hidratar.
- **`Carousel`: carrusel accesible sobre Ark UI** (#243), con flechas, puntos, teclado y avance automático opcional que se detiene al usarlo, se pausa con hover o foco y respeta `prefers-reduced-motion`.
- **`Rating`** (#244): valoración con estrellas sobre Ark `RatingGroup`, de solo lectura o interactiva.
- **`TestimonialCard`** (#244): tarjeta de testimonio con fuente verificable.
- **Subruta `@piensa-it/ui-library/reveal`** (#242): `observeReveal()` sin React para webs estáticas (Astro), con un solo `IntersectionObserver`; comparte núcleo y atributos con `Reveal`.
- **Token `--highlight`** (#240): color de realce de la paleta, expuesto como `highlight` en el preset.
- **Paleta `stage`** (#240): rojo y ámbar, con su realce.
- **Estilo `poster-paper`** (#240): el afiche con neutros de papel y tinta.
- **Fuente `Anton` en `dist/fonts.css`** (#236): `fonts.css` es la única fuente de verdad de las tipografías publicadas.

### Changed

- **`LanguageSwitcher` y `ThemeToggle` toman el trazo de `poster`** (#238), como el resto de controles segmentados.
- **`PublicHeader` en `poster` ya no lleva sombra dura al hacer scroll** (#237), solo su borde inferior. El token `--shadow-bar` vale `0 0 #0000` (no `none`) para que el `box-shadow` compuesto de Tailwind siga siendo válido.
- **El selector de paleta de `AppearanceSettings` muestra también el realce** (#240).

## [1.10.0] - 2026-12-14

### Added

- **Estilo `poster` («Afiche»): la forma de la casa Piensa IT, elegible.** Esquinas rectas, sombra dura sin difuminar, trazo doble en tinta, botones que se hunden al pulsar y titulares en mayúscula. No toca el color: combina con cualquier paleta, en claro y oscuro. Se activa con `data-ui-look="poster"` o desde `AppearanceSettings` (sección `look`).
- **Fuente de titulares `anton`** (`data-ui-font="anton"`): solo cambia `--font-heading`; el texto corrido conserva la fuente de fábrica.
- **Tokens nuevos de trazo y pulsación**: `--stroke` y `--press-offset` (declarados en `:root` con el valor de siempre), más `--shadow-control`, `--shadow-control-active`, `--heading-case` y `--heading-tracking`, que solo declara un estilo. Sin estilo, el render es idéntico al de antes: lo comprueban las capturas de referencia.
- **Documentación de la casa** en Storybook: «Casa Piensa IT / Lineamiento gráfico», «Casa Piensa IT / Voz y tono» (registros *escenario* y *estudio*) y la matriz «Clásico frente a Afiche».

### Changed

- `.font-heading` ya no sintetiza negrita (`font-synthesis-weight: none`). Las fuentes de fábrica son variables y traen todos los pesos, así que no cambia nada en ellas; solo afecta a una fuente de titulares propia que tenga un único peso, que ahora se ve con su peso real en vez de engrosada a mano.

  - **Qué revisar al subir:** nada, si no eliges `poster`. Si tu app tiene un selector de estilos con una lista propia, añade `poster`; si pasas `texts` a `AppearanceSettings`, puedes añadir `poster`.

## [1.9.0] - 2026-12-04

### Changed

- **`Dialog` separa sola su cabecera, su contenido y su pie** (#228). `DialogHeader` trae un margen inferior `mb-ui-md` (sin margen si es lo último del diálogo), deja sitio al botón de cerrar (`px-ui-2xl` en móvil, `pr-ui-2xl` desde `sm`, solo si la X está visible) y separa título y descripción con `gap-ui-xs`; `DialogTitle` pasa de `leading-none` a `leading-snug`. El mismo interlineado y separación llegan al `AlertDialog` imperativo, y `SheetHeader` deja sitio a la X de la hoja (`pr-ui-md`).
  - **Qué revisar al subir:** si ya separabas la cabecera con `space-y-*` o `mt-*` en el contenido, no queda doble: los márgenes del cuerpo se colapsan. Si `DialogHeader` y el contenido viven dentro de un contenedor `flex`/`grid` con `gap-*`, ahí sí se suman (el `gap` no se colapsa con márgenes): quita ese `gap` o pasa `className="mb-0"` a la cabecera. Si un título de diálogo tuyo necesitaba `leading-none`, pásalo por `className`.

## [1.8.0] - 2026-10-15

### Changed

- **Toda superficie elevada comparte un borde, y ese borde sigue a la marca.** En una misma pantalla convivían tres bordes para tres superficies que son lo mismo: `Stat` iba con `border-primary/30`, `Card` con `border-raised-border` y `Chart` con marco con `border-border` —el borde de un separador—. Ahora el color de `border-raised-border` se mezcla en el preset: `color-mix(in oklab, hsl(var(--primary)) 18%, hsl(var(--raised-border)))`. Con eso quedan unidos `Card`, `Stat`, `Chart`, el marco de `DataTable` y lo que cada aplicación construya con esa clase, sin tocar ningún componente más.
  - **Por qué la mezcla y no un token tintado**: `--raised-border` es un valor HSL fijo. Tintarlo ataría el borde a un color concreto y se descolgaría en cuanto la aplicación eligiera otra paleta —Lynx ofrece seis— o en cuanto lo usara otro producto con otra marca. Mezclado contra `--primary`, sigue solo a la marca vigente. Comprobado cambiando de paleta en vivo: el borde se mueve con ella.
  - El 18 % es lo que une sin pintar: por encima, el borde se lee como un color y compite con el contenido.
- **`Stat` respira menos y su icono se ve.** El relleno pasa de `p-inset` —calibrado para un contenedor de prosa o un formulario— a `p-inset-compact`: dentro de una cifra hay un rótulo corto, un número y una línea de contexto, y seis de esas en fila con el relleno de un diálogo se leen como un tablero vacío. La tesela del icono pasa de 40 a 48 px y el glifo de 20 a 28 —ocupaba la mitad de su tesela—, y el icono se centra a lo alto en vez de agarrarse al borde superior, que dejaba la esquina de abajo vacía.
  - El icono sale del `<dl>` y pasa a ser hermano suyo. Es decorativo (`aria-hidden`), así que no le quita nada a quien oye la lista de definiciones.
  - **Ojo en grillas de alturas desiguales**: centrado, los iconos de una fila solo quedan a la misma altura si las tarjetas miden lo mismo.

### Fixed

- **La densidad `comfortable` no daba más aire a lo denso.** No redefinía `--space-inset-compact`, así que heredaba el de la densidad base: quien elegía «cómoda» lo recibía en las tarjetas pero no en las cifras ni en las pantallas de captura. Ahora sube a `--space-lg`, y la escala queda coherente: 16/12 en compacta, 24/16 por defecto, 32/24 en cómoda.

## [1.7.3] - 2026-10-14

### Fixed

- **`Dialog`: la barra de scroll iba pegada a la esquina redondeada del panel y se veía como un borde cuadrado.** El scroll ya no lo hace el panel sino un contenedor interno que lleva el relleno: la barra (fina, con hueco estable) queda a un lado del contenido y el botón de cierre fijo en la esquina. Las apps que ponían `overflow-y-auto` en el diálogo pueden quitarlo; `max-h-*` sigue valiendo.

## [1.7.2] - 2026-10-14

### Fixed

- **`DataTable`: la lista de columnas de «Personalizar tabla» no hacía scroll cuando el panel se acotaba a la pantalla (#224).** El contenido del popover no heredaba `--available-height` del posicionador, crecía más que la ventana y los interruptores de abajo quedaban fuera del alcance. Remate de la 1.7.1.

## [1.7.1] - 2026-10-14

### Fixed

- **`DataTable`: abrir «Personalizar tabla» desplazaba toda la página (#224).** El popover enfocaba su primer control al abrir y, como el panel no cabía bajo el botón, el navegador hacía scroll del documento entero —barra lateral incluida— para enseñarlo. Ahora abre sin enfoque automático (`autoFocus={false}`), con posición `fixed` y acotado a la altura disponible (`fitViewport`): la lista de columnas es la que hace scroll por dentro.

## [1.7.0] - 2026-09-17

### Added

- **`ProductShowcase`: carrusel de capturas del producto como tarjeta acotada, para el `aside` del `Hero` de dos columnas (#220).** Imagen con marco (`rounded-xl`, `border-raised-border`, `shadow-raised`), cruce (fade) por intervalo pausable al pasar el cursor **y al enfocar una pastilla**, pie con el nombre y la descripción de la pantalla activa, y selector de pastillas accesible (`aria-current`, anillo de foco). Agnóstico de negocio: las capturas, nombres y descripciones llegan por `screens` (`{ src, name, description }`), sin `Locale` ni imágenes hardcodeadas; respeta `prefers-reduced-motion`. Generaliza la isla `HeroCarousel` que cada web pública se escribía a mano (migración de Lynx). No lo confundas con `ImageCarouselBackdrop`, que sigue siendo el fondo a sangre completa de `AuthLayout`: son anatomías distintas.

### Changed

- **Dependencias al día (#221, #182).** Grupo `npm-minor-and-patch`: react y react-dom 19.2→19.3, `lucide-react`, `tailwind-merge`, `vite`, `typescript-eslint`, `@types/*`, `lint-staged` y `eslint-plugin-react-refresh`. Y `react-router-dom` 6→7. `react-router-dom` es `devDependency` (playground, stories y tests): **no cambia el contrato publicado** ni el rango de `peerDependencies` de React (`^18 || ^19`), así que un consumidor en React 18 sigue igual. Sin cambios de código.

## [1.6.0] - 2026-09-17

### Added

- **`ProcessMap` y `C4Diagram`: procesos por niveles, en un punto de entrada aparte (`@piensa-it/ui-library/diagramas`, #205).** Lo que cada producto dibujaba a mano en SVG —el Mapa de CoreLink con flechas que se montaban sobre los recuadros— pasa a ser una pieza común: la aplicación aporta los datos (`NodoProceso`: `etiqueta`, `subtitulo`, `icono`, `capa`, `grupo`, `hijos`, `aristas`, `enlaces`, `detalle`) y el componente distribuye, enruta y navega.
  - **Niveles.** Un clic (o Intro/Espacio) en un proceso con `hijos` baja a ellos y el foco pasa al título del nivel; la miga de pan y «Subir de nivel» suben. Un proceso sin `hijos` abre un panel con su `detalle` y sus `enlaces`, que llaman a `onEnlace(href)` (sin `onEnlace` son `<a href>`). Sin estados de hoja de ruta: pinta procesos, no disponibilidad comercial.
  - **Carriles como filas y columnas compartidas.** Cada `grupo` es una fila, en el orden de `grupos` (columnas con `direccion="abajo"`), y las columnas las decide ELK (`layered`) para todo el nivel: un proceso posterior queda siempre más a la derecha que uno anterior, esté en la fila que esté. Las capas `transversal` y `base` van en bandas antes y después. Las aristas son ortogonales y van solo por los huecos entre filas y entre columnas —que nunca contienen nodos—, cada una por su propia pista. **La prueba que lo fija** (`process-map-layout.test.ts`) distribuye un conjunto equivalente al Mapa de CoreLink —13 nodos, 3 carriles, 17 aristas— en las dos direcciones y comprueba que ningún tramo atraviesa un nodo ajeno, ninguna etiqueta tapa un nodo y ningún par de nodos se solapa, además del orden de filas y columnas; la misma comprobación se exporta como `validarDistribucion` para las pruebas de cada aplicación.
  - **Se lee el flujo principal.** En el primer nivel, las aristas que tocan las bandas se ocultan hasta pasar el cursor, enfocar o seleccionar un proceso —que se resalta con sus vecinos mientras el resto se atenúa—, o hasta activar «Mostrar todas las conexiones» (`conexionesTransversales="siempre"` las deja fijas).
  - **Texto legible.** El encuadre inicial nunca baja del zoom en que la etiqueta de un nodo mide 12 px en pantalla; si el nivel no cabe a lo ancho, se alinea al principio y se desplaza arrastrando o con una barra horizontal, con una pista de que hay más a la derecha. Sin `alto`, el lienzo mide lo que el diagrama a ese zoom, sin franjas vacías.
  - **ELK se carga de forma diferida** (`import()` la primera vez que se distribuye un nivel), en el hilo principal. Para sacarlo a un Web Worker la aplicación pasa `motor={new ELK({ workerFactory })}`: la URL del worker tiene que resolverla el bundler de la aplicación, no la librería publicada.
  - **Lienzo sobre React Flow** (desplazar, acercar, encuadrar), con tokens de la librería en claro y oscuro. Las aristas llevan etiqueta, trazo continuo o discontinuo y animación opcional (`animado`, o `animada` por arista) que se detiene con `prefers-reduced-motion`. Cada proceso es un `role="button"` con foco visible, y el diagrama tiene una descripción para lector de pantalla con la lista de flujos.
  - **Por debajo de 860 px, lista de etapas**: el mismo nivel ordenado por el camino más largo, con transversales y base al final, sin cargar ELK.
  - **Exportar SVG**: un SVG autónomo con los colores del tema vigente (sin iconos).
  - **`C4Diagram`** es un preajuste: `ElementoC4` con `tipo` persona, sistema, contenedor o componente, `limites` que se pintan como carriles, relaciones con tecnología y trazo discontinuo si son asíncronas; los tres niveles (contexto, contenedores, componentes) salen de anidar `hijos`.
  - **Dependencias opcionales:** `@xyflow/react` y `elkjs` son `peerDependencies` opcionales. Importar el paquete principal no las toca: el ESM, el CJS y `index.d.ts` del índice salen idénticos byte a byte, y `verify:package` recorre ahora el grafo de módulos publicado para fallar si el índice llega a alcanzarlas. `style.css` sí crece 5,0 KB (las clases de Tailwind de los diagramas viajan en la misma hoja). `verify:contract` recorre también `src/diagramas.ts`.
- **Marca por producto con `--brand-primary` (#212).** `:root` y `.dark` derivan `--primary` de `--brand-primary` (y `--brand-primary-dark` opcional): una app define su color una sola vez y fluye a claro, oscuro y a los bloques `Section inverted`. El rodeo anterior (`:root, .dark { --primary }`) sigue funcionando.
- **`tailwind-preset.d.ts` publicado (#212).** Un consumidor con TypeScript estricto (`astro check`) ya no falla con TS7016 al importar `@piensa-it/ui-library/tailwind-preset`.
- **`SidebarIdentity` abre un diálogo para cambiar de compañía o de módulo** (`dialog` en el segmento): el `AppSwitcher` montado desde las opciones, con buscador, fichas con icono, descripción, distintivo y detalles (NIT, rol con el que se entra), «aquí estás», «donde estabas» y una pista al pie (dónde pedir un permiso, o que Ctrl K busca pantallas). Con muchas compañías o muchos módulos, el menú corto no alcanzaba; el menú corto sigue para pocas opciones. Las opciones admiten `icon`, `details` y `group`. Los ejemplos lo usan.

### Fixed

- **`Progress` reflejaba siempre la barra llena (#206).** `width: var(--percent)` usaba el número sin unidad de Ark (inválido en CSS); ahora `calc(var(--percent) * 1%)`.
- **`Section inverted` y el tema oscuro perdían la marca (#212).** `.dark` revertía `--primary` al índigo de fábrica; ahora deriva de `--brand-primary`.
- **`AnimatedNumber` se quedaba en 0 bajo StrictMode (#180).** El punto de partida de la animación es ahora el valor mostrado, no el último destino, así que una animación cancelada (StrictMode, o un cambio de valor a mitad) reanuda desde lo visible.
- **`Field` desplazaba el control cuando el campo vecino tenía descripción (#178).** `content-start` evita que el campo repartiera el alto sobrante entre sus filas.
- **`PricingTable` recortaba la tabla y `PricingPlans` desbordaba los precios largos en móvil (#218).** Relleno reducido (`px-2 sm:px-5`) con la primera columna alineada, y precio fluido con `clamp()` que envuelve el periodo.
- **`PublicHeader` montaba el menú sobre la marca entre ~1024 y ~1180 px (#217).** Ahora la marca es `shrink-0` (nunca se recorta) y un `ResizeObserver` colapsa a la hamburguesa cuando el contenido no cabe, con independencia del ancho y del idioma, sin salto de hidratación.

## [1.5.0] - 2026-09-16

### Added

- **`DocsLayout` y `DocsProse`: la estructura común del portal del desarrollador (#213).** La prosa de cada servicio (primeros pasos, autenticación, errores, webhooks) la escribe cada aplicación en MDX; la librería pone la estructura para que todos los portales naveguen igual.
  - `DocsLayout` trae menú lateral por grupos con la página activa (`aria-current="page"`) e insignias, tabla de contenidos fija en escritorio, miga de pan y anterior/siguiente. En móvil, menú y tabla de contenidos se pliegan con `<details>` nativo, sin JavaScript. No incluye header ni footer.
  - `DocsProse` estiliza el HTML de MDX (encabezados con ancla, listas, código, tablas, citas, imágenes) solo con tokens, sin `@tailwindcss/typography`, y respeta `CodeBlock` y `Alert` dentro de la guía.

## [1.4.0] - 2026-09-16

### Added

- **`PublicHeader` sirve para todas las landings de Piensa IT (#187).**
  - `desktopNav` y `mobileNav` pasan a ser opcionales. Sin `mobileNav` ya no aparece un botón de menú vacío.
  - `actions`: botones, selector de tema o de idioma a la derecha.
  - `mobileLayout` define el header en móvil: `menu` (hamburguesa, las acciones dentro del panel), `two-rows` (segunda fila con enlaces y acciones) o `actions-only` (solo las acciones).
  - `labels` traduce los textos accesibles.
  - La segunda fila de `two-rows` pasa a otra línea en vez de desplazarse, para que ninguna acción quede fuera de la pantalla.
  - El botón de menú expone `aria-expanded`.
- **`PublicFooter`: `contact`, `version`, `year` y `labels` (#187).**
  - `contact`: una columna de ubicación y medios de contacto.
  - `version`: la versión de la app en monoespaciada.
  - `year`: año fijo, para que el HTML prerenderizado no quede con el año del build.
  - `labels`: los textos «Legal», «Síguenos», «Contacto» y los derechos reservados, para publicarlo en inglés.
- **Secciones de landing: `Section`, `SectionHeading`, `Eyebrow`, `Highlight` y `FeatureGrid` (#189).**
  - `Section`: ancho, márgenes y espacio vertical comunes, con `id` como ancla. Tono `default`, `muted` o `inverted` (bloque con los tokens oscuros dentro de una página clara). Fondo `grid`, `glow` o `grid-glow`.
  - `SectionHeading`: eyebrow, título, subtítulo, acciones y línea de acento.
  - `Eyebrow`: texto o pastilla con punto o ícono.
  - `Highlight`: parte de un título en degradado de marca (hacia `--marketing-highlight-to`) o en color de acento, opcionalmente en cursiva.
  - `FeatureGrid` cubre las rejillas de las cuatro landings con los mismos datos. Variantes `card`, `list`, `joined` y `compact`, de 2 a 5 columnas, con la última fila centrada. Por tarjeta: ícono, numeración, insignia de estado, chip de código, viñetas, etiquetas, pie «etiqueta: valor», tono, atenuada y enlace.
- **`Hero`, la portada de landing (#188).** Eyebrow, título `h1` con `Highlight`, descripción, acciones, nota bajo los botones, artefacto del producto en `aside` (dos columnas; sin él queda centrada), `footer` a todo el ancho para cifras y fondo decorativo.
- **Más secciones de landing (#190, #191, #194, #195, #197, #201).**
  - `PageHero`: cabecera de páginas interiores, sin artefacto.
  - `StatRow`: cifras con rótulo, acento y divisores. El valor llega formateado, así que el HTML del servidor trae la cifra final.
  - `ProcessSteps`: «cómo funciona» como lista ordenada «01, 02…» con ícono, horizontal o vertical. No se llama `Steps` para no chocar con un asistente por pasos.
  - `Checklist`: garantías con check.
  - `SplitSection`: texto y maqueta del producto lado a lado.
  - `CtaBanner`: cierre con degradado de marca, rejilla o superficie sobria, con una o dos acciones.
- **Firma de producto «by Piensa IT» (#184).**
  - `PublicHeader` y `PublicFooter` aceptan `signature` (`true` o `{ label, logoSrc }`), con el isotipo de Piensa IT incluido (56 px, 2 KB).
  - `logoSrc` pasa a ser opcional y `brandName` del header acepta nodos.
  - El enlace de inicio se nombra «<Producto> by Piensa IT».
  - `ProductSignature` se exporta también suelta.
- **`ThemeToggle`, `ThemeScript` y `themeScript()` (#200).**
  - `ThemeToggle` elige entre claro, oscuro y sistema.
  - Si no es controlado, guarda la elección, aplica `dark` en `<html>` y sigue al sistema en vivo.
  - `ThemeScript` (Astro) y `themeScript()` (`index.html` en Vite) aplican el tema antes del primer pintado, así la página no parpadea.
- **`LanguageSwitcher` (#207): selector de idioma para las webs públicas.**
  - Cada opción es un enlace real con `hreflang`, así que funciona sin JavaScript.
  - Tiene dos variantes: `segmented` (EN | ES) y `menu` sobre `<details>` nativo.
  - `onChange` avisa la elección para que el sitio la guarde.
- **`CodeBlock` (#193).** Código con título, estilo de ventana, pestañas por lenguaje, copiar (anunciado a lectores de pantalla) y números de línea. Todas las pestañas quedan en el HTML. El resaltado es opcional con `highlight` (p. ej. Shiki en el build): la librería no suma un resaltador.
- **`ContactSection` (#192).** WhatsApp, correo y canales libres en tarjetas, centrado o como lista junto a un formulario. `whatsappHref` y `mailtoHref` arman los enlaces con el mensaje codificado.
- **`ContactForm` (#203).** Formulario de contacto sin backend propio.
  - Valida en el navegador, enfoca el primer error y anuncia envío, éxito y error.
  - No reenvía con doble clic y trae honeypot opcional.
  - Sin `onSubmit` se envía de forma nativa a `action` (Netlify Forms).
  - Textos traducibles con `labels`.
- **`ProductCatalog` (#202).** Catálogo de productos con enlace a cada landing y enlaces secundarios, agrupable por categoría, con estado y tinte del producto (`accent` en canales HSL). La variante `compact` sirve para «Otros productos de Piensa IT».
- **`PricingPlans` y `PricingTable` (#196).**
  - `PricingPlans`: planes en tarjetas, con pestañas por categoría, plan destacado con insignia, líneas de detalle y nota.
  - `PricingTable`: tablas semánticas por rango de volumen, cada grupo con sus columnas, columna de ahorro, grupos a todo el ancho o a media columna, y la cantidad fundida bajo el plan en móvil.
  - Los precios se formatean con `Intl` y un locale fijo, igual en servidor y navegador.
- **Prueba de render de servidor para marketing:** `marketing-ssr.test.tsx` renderiza cada pieza sin DOM y falla ante cualquier aviso.

### Fixed

- **`UiProvider` se puede renderizar en el servidor (#183).** `AlertDialogHost` usaba `useSyncExternalStore` sin `getServerSnapshot`, así que cualquier SSR, prerenderizado o isla de Astro que montara `UiProvider` fallaba con «Missing getServerSnapshot». Ya no hace falta montarlo solo después de hidratar. Pruebas nuevas: `renderToString` en entorno `node` (sin DOM), con y sin `density`, e hidratación sin avisos.

## [1.3.0] - 2026-09-12

### Added

- **`SearchSelect`: elegir un registro de una lista grande escribiendo para buscarlo.** Resuelve la factura de venta con 10.000 clientes o ítems, donde `Select` obliga a hacer scroll y `AutoComplete` guarda texto libre en vez del registro. `onChange` entrega el **identificador** y la opción completa (para leer precio o NIT sin otra consulta); solo se puede elegir un registro existente, y al salir sin elegir el campo vuelve al que estaba. Cada opción admite una `description` (NIT, SKU) que distingue homónimos y también se busca. Sin `onSearch` filtra en local sin distinguir tildes ni mayúsculas; con `onSearch` delega al servidor con retardo (`searchDelay`, 300 ms) y muestra `loading`. Nunca pinta más de `maxResults` (50) opciones, y avisa cuántas quedaron fuera. `selectedOption` da el nombre del valor guardado al editar un documento, cuando todavía no está entre los resultados. Con `name`, el formulario envía el id, no el texto. El texto del campo no es controlado a propósito: se comprobó en Chromium que escribir de un tirón no pierde teclas (en jsdom sí las pierde, también el `AutoComplete` existente).

## [1.2.0] - 2026-09-12

### Changed

- **`framer-motion` sale de las dependencias (#168).** Ya estaba externalizada y podada en el bundle, pero cada consumidor bajaba 10,5 MB en `node_modules`, usara o no las piezas de marketing. `PublicHeader` e `ImageCarouselBackdrop` animan ahora con CSS, que viaja dentro de `styles.css` y respeta `prefers-reduced-motion`; tres capturas comparadas nuevas fijan el aspecto.
- **Archivos internos en kebab-case (#166)** y `Sheet` en `sheet.tsx`. Sin efecto para quien importa desde la raíz del paquete: los mismos símbolos exportados y los mismos ids de Storybook.
- **Ola de mantenimiento de herramientas de desarrollo (#170):** ESLint 10, Vitest 5, jsdom 30, jest-dom 7. `verify:package` detecta ahora un `.d.ts` que deja de salir empaquetado en un único archivo (por eso `vite-plugin-dts` 5 quedó fuera). Nada de esto viaja al consumidor.
- **El PR de release comprueba React 18; ningún otro lo hace (#172).** El nuevo job `release-gate` corre `npm run verify:react18` solo cuando el PR sube `version` en `package.json`. Existía el script y no lo ejecutaba nadie —ni CI ni un hook—, y por eso el código de la librería dejó de compilar con los tipos de React 18 durante tres versiones. **Corrección de lo que dijo la entrada anterior:** «publicado así en 1.0.0 y 1.1.0» se lee como si a alguien le hubiera llegado algo roto, y no fue el caso. Medido antes de decidir dónde poner el job: el `dist/index.d.ts` publicado sale **idéntico byte a byte** con y sin ese fallo, así que ninguna aplicación —ni siquiera una en React 18— recibió nunca nada roto. Lo que había caducado era la comprobación de la promesa, no la promesa. Con ese impacto real, ~3 minutos en cada PR eran desproporcionados; justo antes de publicar, no.

### Added

- **`NumberInput` enmascara mientras se escribe.** Con `currency` o `formatOptions`, los separadores de miles de la `locale` aparecen tecla a tecla —antes solo al salir del campo, que es cuando Ark UI aplica `Intl.NumberFormat`— y el cursor se queda tras el mismo dígito aunque entre un separador nuevo. Borrar justo detrás de un separador borra el dígito en vez de atascarse, el punto del teclado numérico escribe el decimal de la locale (la coma en `es-CO`), y los decimales a medio escribir (`1.234,`) no se pisan con el eco de `onChange`. `onChange` entrega siempre un `number`, nunca el texto. La máscara sale entera de `Intl.NumberFormat` (`src/lib/number-mask.ts`), sin separadores escritos a mano, y se apaga con `mask={false}`; notaciones compacta o científica no se enmascaran, porque cambiarían lo que se lee. Nuevo `hideControls`, para montos donde nadie sube de uno en uno. El cursor se comprobó en Chromium (prueba de navegador nueva), no en jsdom, que no mueve la selección como un navegador.
- **`NumberInput`, `SearchInput` y `Breadcrumb` (#169).** Tres de los patrones de #60. `SearchInput` avisa `onChange` con retardo (`delay`, 300 ms por defecto) para no disparar una consulta por tecla. `Breadcrumb` recibe `items` y el mismo `linkComponent` inyectable que `PublicHeader`, sin router propio.

- **`PinInput`, `PasswordResetForm` y `OtpForm`: recuperar el acceso y el segundo factor (#131).** Las dos ramas del flujo de entrada que faltaban tras #130. Van dentro del mismo `AuthLayout`, así que no estrenan armazón, y ninguna trae lógica de autenticación.
  - `PinInput` se construye **primero y como control general**, no como pieza de autenticación: el segundo factor es su uso más obvio, pero sirve igual para confirmar una transferencia o autorizar una anulación, y por eso vive en `ui/` (hay una story que lo usa así). Casilla por carácter, el foco avanza solo, borrar retrocede, y pegar el código entero lo reparte —comprobado con el portapapeles real del navegador, porque en jsdom el pegado se simula—. Lleva `autoComplete="one-time-code"` e `inputMode="numeric"`, que es lo que hace que el teléfono ofrezca el código recién llegado por SMS; con `mask` las casillas son de contraseña, así que el navegador tampoco deja copiarlas. Es un control **compuesto**, así que dentro de un `Field` va con `compositeControl` — y no declara un segundo `role="group"` cuando el `Field` ya pone uno.
  - `PasswordResetForm` es de dos pasos y **el paso lo manda la aplicación** (`step`), no el formulario: el cambio ocurre cuando el backend responde, y un estado interno se quedaría en «enviado» aunque la petición hubiera fallado. El paso `sent` no pinta `<form>` —no hay nada que enviar, y un formulario vacío le ofrecería a los gestores de contraseñas un envío que no existe—. El destino llega ya enmascarado en `sentTo`: enmascarar un correo es una regla de negocio y de cumplimiento, y sin `sentTo` el texto no promete ningún destino, que es lo que hay que usar cuando la política es no revelar si la cuenta existe.
  - `OtpForm` se envía solo al completarse el código, que es lo que espera quien acaba de teclear seis dígitos. **La cuenta atrás del reenvío la lleva la aplicación**: `resendAvailableIn` llega en segundos ya calculados y aquí solo se muestra —la librería no monta temporizadores propios, igual que no monta `saving` en `SettingsPage`—. Mientras falta tiempo el botón dice cuánto queda y descarta el clic, con `aria-disabled` en vez de `disabled`: así sigue en el recorrido del teclado y quien lo alcanza **oye por qué** no puede usarlo todavía.
  - La región del error de los tres formularios de autenticación pasa a estar escrita **una sola vez** (`auth-error-region.tsx`, interna, sin export): vive desde el primer render aunque esté vacía, porque un lector de pantalla solo anuncia el cambio de una región viva que ya existía.

- **`AuthLayout`, `PasswordInput` y `LoginForm`: la pantalla de entrada estándar (#130).** Es la primera pantalla que ve alguien, y hasta ahora cada aplicación se la escribía. Va como **pantalla completa, no como ventana modal**, y esa es la decisión de fondo: así la ruta es enlazable, el navegador autocompleta y ofrece guardar la contraseña sin pelearse con una capa, el foco no queda atrapado y el teclado de móvil no compite con un diálogo —los gestores de contraseñas funcionan notoriamente peor dentro de un diálogo—. El modal se reserva para *volver* a entrar con la sesión caducada, y eso no estrena componente: es `LoginForm` dentro del `Dialog` que ya existe, documentado con una story. Ninguna de las tres piezas trae lógica de autenticación: ni fetch, ni router, ni sesión.
  - `LoginForm` pinta un `<form>` de verdad, lo contrario de `SettingsPage` —donde el pie vive fuera del contenido—: aquí Enter tiene que enviar desde cualquiera de los dos campos, y los gestores necesitan un formulario real para ofrecer guardar. Los campos declaran su propósito con `autoComplete` (`username` y `current-password`, WCAG 2.1 SC 1.3.5). El botón **no** se deshabilita con los campos vacíos —deshabilitarlo esconde el motivo—; con `loading` sí descarta el segundo envío, pero con `aria-disabled` en vez de `disabled`, para no perder el foco ni el anuncio del cambio de texto. La región del error existe vacía desde el primer render, así que al aparecer se anuncia y el formulario no da un salto bajo el cursor.
  - `PasswordInput` va sobre el `password-input` de Ark UI y **corrige dos cosas suyas**, ambas de teclado: Ark pinta el botón de mostrar/ocultar con `tabIndex={-1}` y solo escucha `onPointerDown`, así que quien navega con teclado ni llega al botón ni podría activarlo si llegara —un control visible cuya función no se puede usar sin ratón, que es lo que prohíbe WCAG 2.1 SC 2.1.1—. Aquí es enfocable y responde a Enter y Espacio; el clic de teclado se distingue por `detail === 0` para no alternar dos veces con el ratón. Verificado por mutación: sin la corrección, la prueba de teclado falla. Tampoco pide a los gestores de contraseñas que ignoren el campo (Ark lo trae apagado, y es lo contrario de lo que quiere una pantalla de entrada), aunque se puede pedir con `ignorePasswordManagers` para un campo que *parece* contraseña sin serlo.
  - `AuthLayout` deja el panel derecho como un hueco, no como una variante: recibe lo que sea —lo documentado es `ImageCarouselBackdrop`— y por debajo de `md` simplemente no se pinta, con el formulario ocupando el ancho. Comprobado midiendo el DOM a dos anchos en un navegador real, no por la clase: jsdom no aplica media queries.

### Fixed

- **`NumberInput` leía mal un valor con decimales en locales con punto de miles.** Pasaba `String(value)` a Ark, y con `locale="es-CO"` `"1234.5"` se parseaba como `12345`. El texto lo lleva ahora el propio componente. Nunca llegó a publicarse: entró en #169, después de 1.1.0.
- **Un `NumberInput` sin moneda salía con `$` si antes se había pintado uno con moneda.** Ark/Zag cachea el formateador en la definición de la máquina, compartida por todos los campos de la página, y compara las opciones recorriendo solo las claves del objeto nuevo: `{ maximumFractionDigits: 2 }` le parecía igual a `{ style: "currency", currency: "COP", ... }`. Afectaba a cualquier pantalla con un monto y una cantidad. El componente le pasa ahora a Ark las opciones ya resueltas por `Intl` (`resolvedOptions()`), con `style` y el resto de claves siempre con valor, y la comparación no puede confundirlas.
- **`Home`/`End` escribían `9.007.199.254.740.991` en un `NumberInput` sin `max`.** Ark los trata como en un `spinbutton` (saltar al mínimo/máximo), y sin topes explícitos esos son ±`Number.MAX_SAFE_INTEGER`. Sin `min`/`max` mueven el cursor, como en cualquier campo de texto; con ellos, siguen saltando al tope.

- **La librería no compilaba con los tipos de React 18**, que declara soportar en `peerDependencies`. `SettingsPage` usaba `useRef<HTMLDivElement>(null)`, que en los tipos de React 18 devuelve un `RefObject` de `current` **de solo lectura** —la asignación del callback ref no compila—; en los de React 19 sí es asignable, y por eso pasaba inadvertido. Roto desde 0.10.0 (#126), publicado así en 1.0.0 y 1.1.0. La causa de que nadie lo viera es que `verify:react18` **no está en CI**: existe el gate y hay que correrlo a mano.

## [1.1.0] - 2026-09-09

### Added

- **`selectable`: selección de filas y acciones masivas en `DataTable`.** El interruptor es duro, igual que `getSubRows` para la jerarquía — sin él nada cambia (verificado comparando el HTML renderizado contra `main`, no solo con las pruebas). La columna de casillas la antepone el propio armazón; no se declara con `<Column>` porque no es ordenable, ni ocultable, ni configurable. La casilla de cabecera marca la página visible, no todo lo filtrado — el patrón de Gmail/GitHub, para no operar sobre miles de filas creyendo que eran diez —, y ofrece un aviso para extender la selección a todo lo que cumple el filtro. En modo jerárquico, marcar un padre marca su rama (`enableSubRowSelection`, el valor de fábrica de TanStack) y un padre a medias sale indeterminado — requirió ampliar antes `Checkbox` a `checked="indeterminate"` (#144). La selección sobrevive a ordenar, filtrar y paginar (se apoya en `getRowId`, #136); el contador dice la verdad cuando parte de lo seleccionado queda fuera del filtro actual («N seleccionadas, M fuera del filtro actual») en vez de fingir que esas filas no cuentan — la alternativa (limpiar la selección al filtrar) se descartó por ser el error caro que la incidencia pedía evitar explícitamente. La barra superior sustituye el título y las acciones normales por la cuenta y `selectionActions` mientras hay selección; el buscador se queda, a propósito, porque sin él el contador de "fuera del filtro" no se podría ni ejercitar. `selectionActions` recibe las filas seleccionadas completas, nunca ids.

## [1.0.0] - 2026-09-09

## [0.13.0] - 2026-09-09

Siete capacidades del `DataTable`, todas para que una aplicación pueda dejar de mantener su propia tabla. Salieron de medir la de CoreLink —588 líneas, 55 pantallas, 544 columnas— contra ésta, columna por columna y prop por prop (piensa-it/app-corelink#68). Nada de lo que usaba la 0.12.0 cambia de comportamiento, incluida la jerarquía de N niveles que trajo esa versión: ambos mecanismos de fila expandible —el árbol y `renderExpanded`— conviven en la misma tabla.

### Added

- **`onRowClick`: la fila abre el documento.** Doce de las pantallas medidas abren un panel al pulsar la fila. La fila se vuelve enfocable y responde a Enter y Espacio, no sólo al ratón. Lo que costó escribirlo bien fue lo que NO debe dispararla: pulsar «Eliminar» en la columna de acciones no puede abrir además el detalle. Un filtro por selector de controles no basta, porque `MenuContent` pinta sus opciones en un `Portal` y en el DOM cuelgan de `document.body` mientras el evento sintético de React sigue burbujeando hasta el `<tr>` —el kebab borraba Y abría—. Por eso el primer filtro es estructural: lo que no nace dentro de la fila no pasó en la fila. `label` entra en la lista de controles porque `RadioGroupItem` recorta su `<input>` a 1px y el clic aterriza en la etiqueta. El mismo guardián cubre el control de expandir del árbol: un clic en el chevron de una fila jerárquica tampoco dispara `onRowClick`.
- **`renderExpanded`: el detalle en línea bajo la fila.** Cinco pantallas lo necesitaban. Añade al principio una columna estrecha con el botón que abre y cierra, con `aria-controls` y un nombre accesible por fila. Una fila abierta cada vez por defecto —`multiple` permite varias—: dos detalles a la vez convierten la tabla en una lista y se pierde la comparación entre filas, que es para lo que existe una tabla. Funciona también en modo jerárquico: cada fila del árbol, tenga o no hijas, puede llevar además su propio detalle desplegable — son dos mecanismos independientes (estado propio, columnas distintas) que no se pisan.
- **`accessor`: ordenar y buscar por el valor calculado.** De los 501 accessors de la tabla medida, 320 son lecturas de propiedad que `field` ya cubría; **207 son calculados** —78 con `??`, 19 booleanos como número, 16 `.length`, 14 mapas de etiquetas, 5 concatenaciones— y no tienen campo que nombrar. Sin esto, ordenar por «Estado» ordenaba por `"sent"` en vez de por «Enviado», que es la palabra que el usuario ve. Declarar `field` y `accessor` a la vez es error de compilación: no hay lectura coherente de la pareja. Ordena correctamente dentro de un árbol (`getSubRows`): TanStack ordena entre hermanos del mismo nivel, y `accessor` es solo de dónde sale el valor.
- **`searchLabel`: nombrar el buscador.** El `aria-label` estaba fijo a «Buscar en la tabla», así que todas las pantallas anunciaban lo mismo y una prueba de extremo a extremo no podía distinguir un buscador de otro. No cae por defecto a `searchPlaceholder`: se ponen los dos o el campo muestra un texto y anuncia otro.
- **`titleAs`: el título como encabezado real.** `h2`, `h3`, `h4` o `div`. Por defecto sigue siendo `div`, que es lo que se pintaba.

### Changed

- **`preferencesKey` recuerda cuatro cosas, no dos.** Además de las columnas visibles y la expansión (0.12.0), ahora también el tamaño de página y el orden, todo bajo `ui-table:<clave>:prefs`. **Las claves anteriores (`ui-table:<clave>:columns` y `ui-table:<clave>:expanded`) se siguen leyendo cuando la nueva no existe y NO se borran**, así que nadie pierde lo que tenía y un rollback sigue encontrándolas; a cambio quedan ahí para siempre. Lo que se guarda se sanea al leerlo, campo por campo y en `sort` entrada por entrada: un array bajo esa clave hacía que `.sort` resolviera a `Array.prototype.sort`, que `useState` invocaba como inicializador perezoso y reventaba el montaje; un `pageSize` no numérico dejaba a TanStack calculando `NaN` y la tabla decía «No hay datos» sobre quince filas reales. Un orden guardado sobre una columna que ya no está visible se descarta en vez de dejar la tabla ordenada por algo que no se ve y no se puede deshacer. Con `expanded`/`onExpandedChange` controlados, la expansión no se persiste —igual que en 0.12.0—, pero el resto (columnas, tamaño de página, orden) sí.

### Notas para quien actualice

- El único cambio de comportamiento bajo un nombre que no cambia es el de `preferencesKey`. Si una pantalla construye esa clave con algo variable —la empresa activa, el módulo, una pestaña—, hay que forzar el remontaje con `key={preferencesKey}`: la tabla lee las preferencias una vez al montar y luego escribiría las viejas sobre la clave nueva. Ya ocurría con `:columns` y `:expanded`; ahora se lleva por delante también el orden y el tamaño de página.

## [0.12.0] - 2026-09-09

### Added

- **`DataTable` acepta jerarquía de N niveles vía `getSubRows`** (#135). El origen es la tabla de árbol de Lynx (`TreeTable.tsx`), escrita a mano y con ella todo lo que trae `DataTable` sin escribir dos veces: búsqueda, paginación, columnas configurables, pie de totales, densidad. Se decidió que la jerarquía fuera un parámetro y no un componente aparte —`PivotTable`, evaluado como precedente, no comparte ni siquiera TanStack Table con `DataTable` y le faltan nueve de sus once capacidades: es un caso genuinamente distinto, mientras que un árbol es la misma tabla con un enlace al padre—. Duplicar en un `TreeTable` habría significado tres sitios donde corregir cada bug de la tabla en vez de uno. **El caso plano no cambia**: sin `getSubRows`, `DataTable` se comporta exactamente igual que antes, verificado comparando el HTML renderizado contra `main`, no solo con las pruebas ya existentes. La preocupación de que la jerarquía "se mezclara" con lo de siempre se resolvió sin forkear código: por dentro, `data-table.tsx` (604 líneas) se partió en `data-table-toolbar.tsx`, `data-table-preferences.ts` y `lib/tree.ts`, cada uno con una responsabilidad; por fuera, la documentación vive en su propia sección de Storybook, «UI/DataTable/Jerarquía», para que se encuentre tan fácil como si fuera un componente aparte.
  Tres de los puntos difíciles no son código propio, son configuración de TanStack Table (`@tanstack/react-table@9`, que ya traía `rowExpandingFeature` sin registrar): `filterFromLeafRows: true` deja visibles a los ancestros de lo que encuentra la búsqueda sin romper el árbol; `paginateExpandedRows: false` pagina por raíz, no por fila, así que una raíz con muchas hijas nunca queda partida entre dos páginas; y ordenar reordena las filas dentro de cada nivel de `subRows`, entre hermanos, sin aplanar nunca el árbol. Lo que sí es código de la librería: `buildTree(rows, { id, parentId })`, exportada para el caso real de las aplicaciones consumidoras —una lista plana de una consulta SQL, no datos ya anidados— que decide qué hacer con datos sucios sin lanzar (huérfanas se muestran como raíces, los ciclos se cortan por ruta, los ids repetidos descartan la segunda aparición); `getRowId`, que faltaba en `DataTable` y es requisito antes de que la expansión sobreviva a ordenar, filtrar o paginar, porque sin id estable TanStack identifica filas por índice y estos se reasignan; y `tree` en `Column`, que marca la columna con la sangría (1,5 rem por nivel) y el control de expandir.
  A propósito **no** es un `treegrid` completo: ese rol de WAI-ARIA exige navegación de rejilla a nivel de celda —flechas en las cuatro direcciones, `Home`/`End`, tabindex móvil— y declararlo sin esa navegación es peor que no declararlo, además de que cambiaría el teclado de todas las tablas, no solo las jerárquicas. En su lugar, cada fila anota `aria-expanded` (solo si tiene hijas), `aria-level`, `aria-posinset` y `aria-setsize` —el rol `row` los admite sin tocar el teclado del caso plano—, y el botón de expandir tiene nombre accesible que dice de qué fila es. Si las pruebas con lector de pantalla piden `treegrid` completo, es trabajo aparte, con su propio presupuesto.

## [0.11.0] - 2026-09-08

La pantalla de ajustes que trajo #124 desaprovechaba el ancho: medido sobre `Layout/SettingsPage`, el contenido se quedaba en 959 px fijos de 1280 a 1920 px de ventana, porque el límite lo ponía el `max-w-5xl` del `PageContainer` de la aplicación, no `SettingsPage`. Pero ensanchar ese contenedor no arreglaba nada —a 959 px cada campo ya medía ~470 px, y con `width="wide"` habría pasado a ~780 px, un cuadro peor, no mejor, para un teléfono o un cargo—. El problema real era que nada detenía a los campos, y la mitad izquierda de cada fila no decía nada.

### Added

- **`Field` horizontal ya se puede usar** (#132). `orientation="horizontal"` existía desde antes pero no lo usaba ningún componente del repo, y tal cual estaba no resolvía nada: la descripción se pintaba en la columna del control en vez de bajo el rótulo, y ni esa columna ni la del rótulo tenían tope (`minmax(10rem,0.4fr)_minmax(0,1fr)` sin límite; medido con la mutación real, a 1920 px de ventana con `PageContainer` `wide` el control medía 448 px sin su propio tope y el rótulo, 418 px para una sola palabra). Ahora, solo en horizontal: la descripción se muda a la columna izquierda —es lo que le da peso, y explica el campo sin alargar la página—, el control topa en 28 rem (`max-w-md`) y la columna del rótulo topa en 20 rem, así que el bloque rótulo+control se mantiene junto y proporcionado sin importar cuánto ancho tenga el contenedor —el sobrante queda como margen, no estirando ninguna de las dos partes—. El error se queda junto al control; `aria-describedby` sigue apuntando a descripción y error igual en las dos orientaciones —la asociación accesible nunca dependió de dónde vive el nodo en el DOM—. En vertical no cambia nada, comprobado con las mismas pruebas que ya existían más una prueba de igualdad de estructura.
- **`Field` admite controles compuestos con `compositeControl`.** Un control simple recibe `id` vía `cloneElement` y el rótulo se pinta como `<label htmlFor>` apuntando a ese `id`; un control compuesto —`AvatarPicker`, un grupo de radios armado a mano— casi nunca reenvía ese `id` a nada enfocable (`AvatarPickerProps` ni siquiera lo acepta), así que ese `htmlFor` quedaba apuntando a un elemento que no existe: un rótulo que no hace nada al pulsarlo y sin la asociación accesible que el resto de la librería garantiza. Con `compositeControl`, el rótulo se pinta como `<span id>` (nunca como `<label>`, para no apuntar por accidente al primer control focable de dentro, como un `<input type="file">` oculto) y la columna del control lleva `role="group"` + `aria-labelledby` (y `aria-describedby` si hay descripción o error) en su lugar. `ProfileForm` ya lo usa en la fila del avatar, en horizontal.
- **`orientation` y `descriptions` en `ProfileForm`**, para quien quiera esa disposición horizontal en la pantalla de ajustes. `orientation="vertical"` sigue siendo el valor de fábrica y reproduce exactamente lo de 0.10.0 —nada cambia para quien no toca la prop—. `orientation="horizontal"` pone el rótulo a la izquierda y el control con tope de ancho a la derecha, pero **solo vale la pena junto con `descriptions`** (texto de ayuda por campo, `Partial<Record<ProfileField, ReactNode>>`): sin ellas la columna izquierda no lleva más que el rótulo y el bloque se ve descuadrado, como un fallo de alineación y no como un diseño; el JSDoc de `orientation` lo dice sin rodeos. `descriptions` no trae valores por defecto —sin la prop no se pinta nada ahí ni queda un hueco vacío—: la librería no inventa copia de producto. El bloque del avatar entra en la misma rejilla de dos columnas que el resto de campos en horizontal, con su propio rótulo (`avatar` en `ProfileFormLabels`, `@default "Foto"`), en vez de quedar como un bloque suelto encima del formulario.
- **JSDoc de `SettingsPage`**: documenta qué `width` de `PageContainer` usar y por qué —`default` para las secciones de una columna que trae normalmente una pantalla de ajustes, donde el tope nuevo de `Field` ya evita que un campo se estire; `wide` solo cuando alguna sección trae una tabla o una rejilla que de verdad aprovecha el ancho—. `SettingsPage` sigue sin acotar su propio ancho: lo decide el `PageContainer` de la aplicación, como en todo el resto del sistema.

## [0.10.0] - 2026-09-08

El destino de «Mi perfil» y «Configuración». `UserMenu` (#97) ya fijaba las dos entradas, pero eran callbacks: lo que había al otro lado lo escribía cada aplicación a su manera, con su propio orden, su propio guardado y su propio aviso —o ninguno— al salir con cambios sin guardar.

### Added

- **`SettingsPage`: el destino estándar de «Mi perfil» y «Configuración»** (#124). Cabecera, secciones en pestañas y el pie de guardado siempre en el mismo sitio —cada aplicación lo escribía por su cuenta, con su propio orden de botones y su propio aviso (o ninguno) al salir con cambios sin guardar. El pie de guardado es opcional por sección: solo pinta si la sección declara `onSave`, así que seguridad o notificaciones pueden no traerlo. Con `dirty` en la sección activa, cambiar de pestaña reutiliza `confirmAlert` para pedir confirmación (`guardUnsaved`, activo por defecto) — pero solo cubre el cambio de pestaña dentro del propio componente, no la navegación fuera de la pantalla. `saving` imita el estado deshabilitado con `aria-disabled` y una clase en vez de `disabled` nativo, para no perder el foco de quien navega con teclado ni el anuncio del lector de pantalla. El catálogo de secciones conocidas (`account`, `appearance`, `security`, `notifications`) trae rótulo e icono sin pasarlos; una sección propia de la aplicación necesita su `label`. `section`/`onSectionChange` deja la pestaña activa en manos de la aplicación —típicamente atada a la ruta— en vez de llevarla `SettingsPage` sola.
- **`ProfileForm`: el avatar y los datos de la persona** (#124). Nombre, correo, teléfono y cargo, con el mismo `AvatarPicker` de foto o iniciales sobre color que ya usaba `UserMenu`, y hueco (`children`) para los campos propios de cada aplicación —documento, sede— tras los estándar. `avatarFile` solo aparece en el cambio cuando el evento es justo eso —subir o quitar la foto—; en cualquier otro cambio no viaja, porque no es parte del valor del perfil sino del evento de subida: reenviarlo en cada `onChange` habría vuelto a subir el mismo archivo con cada letra tecleada.

### Fixed

- **`Tabs`: el indicador de la pestaña activa no se pintaba** (#124). Zag posiciona `Tabs.Indicator` con `position:absolute` y `left`/`top` por estilo en línea, y expone `--width`/`--height` como variables CSS, pero deja el ancho y el alto en manos de quien tematiza — nuestra clase traía `bottom-0 h-0.5 bg-primary` sin `width`, así que el indicador medía 0 px y la pestaña activa solo se distinguía por el color del texto. Es justo el bug que `.claude/CLAUDE.md` advierte sobre adivinar la anatomía de Ark en vez de verificarla; lo destapó la auditoría visual de `SettingsPage` (#124), que convierte `Tabs` en la navegación estándar de las tres aplicaciones. El arreglo toma `--width` en horizontal y `--height` en vertical con `data-[orientation=...]`, condicionado a `data-orientation` (que Zag ya pone en el propio indicador) porque en vertical el indicador es una barra lateral, no inferior; no hizo falta agregar `position: absolute` por clase, porque Zag ya lo trae en línea.

## [0.9.0] - 2026-09-07

El armazón estándar y la forma elegible: salió de evaluar tres plantillas de referencia y de lo que CoreLink, Lynx y MiDivisa terminaban resolviendo cada una a su manera.

### Added

- **Estilo visual elegible: `data-ui-look`, el quinto conmutador** (#109). Tema, paleta, tipografía y densidad ya se elegían; el carácter visual —cuánto se separan los planos, si las tarjetas llevan borde o sombra, cuánto redondea, cómo se marca el activo del menú— no, y conseguirlo era redefinir una docena de tokens a mano sin garantía de que la escala de superficies y el contraste AA siguieran cumpliéndose. Salió de evaluar tres plantillas de referencia: ninguna aportaba estructura que `AppShell` no tuviera, pero cada una tenía un carácter que no se podía elegir. Tres estilos además del de fábrica: `soft` (neutros cálidos, tarjetas sin borde, radio grande, barra de acento en el activo), `deep` (más recorrido de luz entre planos, sin sombras, página al 4 % en oscuro) y `flat` (sin sombras, radio pequeño, activo relleno con el color de marca). Solo mueven tokens de una lista cerrada —neutros, `--radius`, `--shadow-sm`, `--shadow-raised` y el activo del menú—, nunca identidad, así que paleta y estilo se combinan sin pisarse; la prueba de tokens comprueba escala, separación y pares AA para cada estilo en los dos temas. `AppearanceSettings` lo ofrece con `sections={[..., "look"]}` (no entra por defecto: un panel desplegado no gana secciones al actualizar), `BUNDLED_LOOKS` lista los cuatro, y Storybook tiene el conmutador «Estilo» en el toolbar, que la aplicación de ejemplo hereda.
- **`--sidebar-active-bar`**: anchura de la barra de acento a la izquierda del enlace activo del menú, pintada con `--sidebar-ring`. Cero de fábrica; el estilo `soft` la pone en 3 px y una aplicación puede ponerla bajo su propio `[data-sidebar]`.

- **Paletas Cian y Sol** (#117). El teal radiante de la plantilla 2 y el amarillo de la plantilla 1, que ninguna de las seis cubría: `amber` es naranja oscuro con texto blanco. Sol es la única paleta con texto oscuro sobre el primario en los dos temas, porque blanco sobre amarillo no llega a AA a ninguna luminosidad que siga siendo amarillo; es lo que hizo evidente que las paletas incluidas se escribían a mano sin que nadie las revisara, así que la prueba de tokens ahora comprueba AA de primario y subtle para las ocho, en claro y en oscuro. Están en `BUNDLED_PALETTES`, en el toolbar de Storybook, en Tokens/Paletas y en `AppearanceSettings`.

### Changed

- **`Card` y `DataTable` usan `--raised-border`**, el borde que DESIGN.md asigna al nivel raised y que hasta ahora no usaban (`--border`). Es lo que permite que un estilo quite el borde de las tarjetas sin quitárselo a los campos. En el estilo de fábrica pasa del 87 % al 91 % de luminosidad en claro (22 % → 24 % en oscuro): un pelo más claro, nada que hacer.
### Docs

- **Laboratorio de movimiento** (#110), en Guías. Los cuatro mecanismos del sistema —`Stagger` (la entrada de página que `PageContainer` aplica por defecto), `Motion` (cinco verbos), `AnimatedNumber` (cifras que cuentan) y `Reveal` (aparición al desplazar)— sobre una página de ejemplo real, con los controles dentro del lienzo y el fragmento de código que reproduce lo elegido. Cada mecanismo tenía su story aislada, pero no había forma de ver una página entera entrando con un `gap` de 40 ms frente a uno de 120, ni de decidir si una cifra cuenta en 600 ms o en 1200, sin editar código. Con `prefers-reduced-motion` la página lo dice arriba y nada se anima. La aplicación de ejemplo expone `staggerGap` como control de su story para probar la entrada sobre la app completa.
- **Layout del armazón elegible** (#113). Del menú de las plantillas de referencia salieron cosas de forma que `AppShell` no permitía elegir sin reescribirlo. Ahora, todo opcional y sin cambiar lo de siempre: `layout="floating"` (el menú es una tarjeta con radio, borde y sombra `raised`, separada de los bordes), `layout="rail"` (riel de 5,5 rem, siempre plegado, con la etiqueta bajo el icono y sin botón de plegar; en móvil se abre como el menú normal), `sidebarTone="light"` (la excepción explícita a «el menú es oscuro en ambos temas»: el menú toma los tokens de la página y sigue al tema) y `topbarCenter` (el buscador centrado en la barra superior). `useSidebar()` expone `rail` para el contenido que quiera saberlo. Stories en Layout/AppShell y controles en la aplicación de ejemplo; capturas de navegador para flotante, riel y claro.

- **`ScreenSearch`: el buscador de pantallas de la barra superior**, como el de CoreLink: un campo con la pista «Ctrl K» a la izquierda de la barra que abre el `AppSwitcher` con todas las pantallas agrupadas como el menú, también con Ctrl K (⌘ K) desde cualquier sitio. Estándar en todas las aplicaciones; qué pantallas hay lo pone la aplicación con `groups`. Los ejemplos lo usan.
- **`SidebarSearch`**, para quien prefiera filtrar el menú desde dentro: un campo arriba de la navegación con la lupa, limpiar y Escape; con el menú plegado no se pinta. La aplicación filtra sus enlaces con `normalizeSearch` (sin tildes ni mayúsculas).
- **`Stat` con el icono en una tesela por tono**, en la fila del rótulo, con el lenguaje de `IconTile`: un icono de 16 px junto al rótulo no se veía. El tono por defecto tiñe también el borde con la marca, como los otros tres tiñen el suyo: cuatro tarjetas con tres bordes de color y uno gris se leían como si a una le faltara algo.
- **`NotificationsMenu`: la campana estándar de la barra superior**, a la izquierda de la persona. El número de pendientes flota sobre la campana y va en el nombre accesible; el panel lista las últimas con punto y negrita en las no leídas, «Marcar todo como leído» y «Ver todas». Sin red y sin formato de fechas: la aplicación pone `items`, `onSelect` y a dónde lleva «Ver todas». Con esto la barra superior queda estándar —notificaciones y persona— y lo específico de cada pantalla (periodo, buscador, crear) baja a la cabecera de esa pantalla, como hacen ahora los ejemplos.
- **`SidebarIdentity`: sistema, compañía y módulo en la cabecera del menú** (#119). La identidad estaba repartida: la compañía en `SidebarBrand`, el nombre del sistema en un texto suelto de la barra y el módulo, en dos niveles, en el riel. Ahora un bloque en el hueco `brand` con el sistema (marca y nombre), la compañía —con su distintivo de entorno, porque el sistema es el mismo y los ambientes se paralelizan por compañía— y el módulo, cada uno un menú con marca de selección y descripción (el mismo de `SidebarBrand`) o un desvío por `onSelect` a un `AppSwitcher` con confirmación. El módulo es opcional y sin él no queda hueco. El distintivo va en línea con el nombre de la compañía, de la altura de la línea, para no hacer ese segmento más alto que el de módulo. Plegado queda la marca, con sistema y compañía en el nombre accesible, y sigue abriendo el menú de compañía. La persona no va en el menú: vive arriba a la derecha, en `UserMenu`. Las cinco aplicaciones de ejemplo lo usan en vez de `SidebarBrand`, que sigue existiendo para quien solo tenga una organización y grupos propios.
- **Enmarcado: `layout="framed"`** (#118). El menú encierra el contenido, como en la plantilla 2 de la evaluación: la raíz del armazón es del color del menú, el menú pierde el borde, y la página —barra superior incluida— va dentro de un panel redondeado sobre `ground` con un paso de espaciado alrededor. El panel es quien se desplaza, no la ventana, así el marco no se mueve nunca y la barra queda pegada a su borde. En móvil no hay marco. Se combina con `sidebarTone` y `topbarCenter`; en oscuro con el estilo `deep` y la paleta cian es esa plantilla. «Aplicación de ejemplo 5 · enmarcada» en Guías.
- **Riel con panel de sección: `layout="rail-panel"`** (#114). Dos niveles para aplicaciones con muchos módulos, cada uno con varias pantallas: el riel lleva los módulos (`rail`, un `SidebarNav` con un enlace por módulo) y un panel de sección al lado lleva el árbol del módulo activo (`sidebar`, con los grupos plegables de siempre) bajo `panelTitle`. Son dos landmarks de navegación con nombre distinto. Plegar oculta solo el panel y se recuerda con `storageKey`; el riel nunca se oculta. En móvil, un solo panel con los módulos arriba y el árbol debajo. El panel es claro por defecto (`sidebarTone` manda) y el riel, siempre oscuro. Sin `rail`, se comporta como `rail`. CoreLink y Lynx terminan imitando esto con menús de seis secciones y cuarenta enlaces que hay que desplazar; ahora la librería lo trae.

- **`Stat` ya no desborda la tarjeta.** La cifra se mide contra la tarjeta (`@container`): en una tarjeta de menos de 16 rem baja un escalón de tamaño, y si aun así no cabe se parte antes que salirse. Cuatro cifras de nueve dígitos en una fila estrecha tapaban a la de al lado.
- **Los ejemplos agrupan el menú en secciones plegables** (Operación, Control, Maestros) con su chevrón, que es lo que se ve cuando una aplicación crece; las secciones cerradas se recuerdan con el plegado.
- **Las aplicaciones de ejemplo arrancan en un tablero** con datos de ejemplo: cuatro cifras con icono y tono (`Stat` ya los tenía; el ejemplo no los usaba), la gráfica de flujo de caja (`Chart`) y dos tarjetas con lo pendiente y lo reciente. Los indicadores de Movimientos también llevan icono. Es lo primero que se ve al abrir cada ejemplo; el resto de vistas siguen en el menú.
- **Cuatro aplicaciones de ejemplo, una por forma del armazón.** Las stories «Aplicación completa», «Vista de tabla» y «Vista de formulario» se funden en «Aplicación de ejemplo 1 · clásica», que arranca en el formulario y tiene la tabla a un clic. La 2 es flotante y clara, con el buscador centrado (la plantilla 1 de la evaluación, solo con props de `AppShell`); la 3, en riel (la plantilla 3 con un solo nivel); la 4, riel con panel de sección (la plantilla 3 completa). El estilo visual se elige en el toolbar y se combina con las cuatro.

## [0.8.0] - 2026-09-06

El estándar de usuario: menú, perfil y apariencia. Sale de lo que MiDivisa construyó a mano en `Layout.tsx` y `Profile.tsx`, y de lo que CoreLink y Lynx repetirían.

### Added

- **`AppearanceSettings`: el panel de apariencia estándar** (#98). Tema, paleta, tipografía y densidad, cada opción con su vista previa: el tema con una miniatura de página, la paleta con su color real —la muestra lleva `data-ui-palette` puesto, no una copia del color—, la tipografía escrita en sí misma y la densidad con sus propias medidas. Los cuatro conmutadores ya existían en el sistema de diseño; el panel donde la persona los elige lo construía cada aplicación a mano. Controlado y sin persistencia: la aplicación guarda la elección y aplica los atributos en su raíz; el panel no toca el DOM (hay prueba). Solo ofrece lo tematizable —no hay control para `--accent` ni para nada fuera de los siete tokens de identidad (#76)—; una marca propia entra en `palettes` como `{ id, label, primary }` y se construye con `createPalette`. Idioma queda fuera: la librería no tiene i18n; los textos del panel se sustituyen con `labels`.

- **`AvatarPicker`: foto o iniciales sobre un color, para la pantalla de perfil** (#99). Lo único del perfil que de verdad se repite entre aplicaciones: MiDivisa tenía un selector de ocho colores escrito a mano y no permitía subir foto; nombre, correo y contraseña son datos de la aplicación y se construyen con `Field`, `Input` y `FormGrid`. Dos formas, una elección: subir una foto oculta los colores, quitarla los devuelve. La vista previa es el mismo `Avatar` que pinta `UserMenu`. Los ocho colores por defecto (`DEFAULT_AVATAR_COLORS`) tienen contraste AA con texto blanco, comprobado con `contrastRatio` en una prueba y no a ojo: un ámbar necesita ser mucho más oscuro que un azul para el mismo contraste. Controlado y sin red: la foto se entrega como `File`; lo que no es imagen o pasa de `maxSizeMb` se rechaza con mensaje y sin llamar a `onChange`.

- **`UserMenu`: el menú de la persona en la barra superior** (#97). Avatar —foto, o iniciales sobre un color— con nombre y rol como disparador; dentro, cabecera con quién está y con qué cuenta, «Mi perfil», «Configuración», las acciones propias de la aplicación y «Cerrar sesión», en ese orden y siempre en el mismo sitio. Cada aplicación se escribía el suyo y se desviaba de las otras en orden, iconos y comportamiento. La librería no conoce el router ni la sesión: todo son callbacks; los textos se sustituyen con `labels`. Con `confirmSignOut`, cerrar sesión pide confirmación reutilizando `confirmAlert`, sin montar una capa modal propia. En pantallas estrechas queda solo el avatar, y el nombre sigue en el nombre accesible. Las iniciales salen de la misma regla que `SidebarBrand` (`initialsFrom`, ahora exportada), para que la persona y la organización se vean igual.

## [0.7.3] - 2026-09-06

### Fixed

- **El menú lateral no casaba con el tema oscuro.** Sus tokens estaban fijados iguales para los dos temas, con la idea correcta de que el menú es un plano distinto y no debe cambiar de identidad al alternar. Pero en oscuro el resultado era un gris azulado al 13% junto a una página neutra al 7%: más claro que la página y que la barra superior, y de otro tono. Se leía como un panel tintado, no como un plano. Ahora cada variante conserva su carácter y baja en `.dark` al nivel `surface` (10%), el mismo de la barra superior, para que menú y barra enmarquen la página juntos; el grafito además pierde el tinte azul, que solo contrasta bien contra claro. Dos capturas comparadas nuevas fijan las tres variantes en oscuro. Si redefinías `--sidebar-*` bajo tu `[data-sidebar]`, añade la versión `.dark` o heredarás la nuestra.

## [0.7.2] - 2026-09-06

Las dos historias salen de la adopción de la 0.7.1 en MiDivisa.

### Added

- **Once iconos más en el catálogo** (#90): `ArrowDownLeft`, `ArrowLeftRight`, `Euro`, `Flag`, `Hotel`, `Plug`, `PoundSterling`, `ScrollText`, `ToggleLeft`, `ToggleRight` y `UserCog`, con su alias `*Icon`. Eran los que faltaban al retirar `lucide-react` de MiDivisa; tres son de moneda, que una casa de cambio necesita distinguir de un vistazo y ni `Coins` ni `Banknote` lo hacen. Con esto MiDivisa retira sus sustitutos marcados `TODO(app-ui#90)`. El catálogo pasa de 208 a 219.

### Fixed

- **`PageContainer` deja de dejar un hueco por cada bloque que no pinta nada** (#91). `Stagger` envuelve cada hijo de primer nivel para escalonar la entrada, y un hijo que no renderiza nada —un modal cerrado, una sección condicional que devuelve `null`, un `Fragment` vacío— dejaba un envoltorio vacío que cobraba el ritmo vertical en cuanto la página era una columna flex o una cuadrícula —donde los márgenes no colapsan—: en MiDivisa, cabecera y tabla quedaban a 48 px en vez de 24 en todas las pantallas de maestros, que montan su modal entre las dos. En un bloque normal no se notaba, porque los márgenes de `space-y` colapsan a través de un elemento vacío; por eso costó reproducirlo. La hoja de `Stagger` oculta ahora el envoltorio vacío (`:empty`); MiDivisa retira la regla marcada `TODO(app-ui#91)` de su `index.css`. Se descartó `display: contents` en el envoltorio: los márgenes de `space-y` no se aplican a un elemento con `display: contents` y el ritmo se perdería entero.

### Docs

- **El tema «Sistema» de Storybook no cambiaba nada en la página de docs.** La aplicación de ejemplo se renderiza allí en iframes propios (`inline: false`) que no reciben los `globals` del toolbar, así que caían al valor inicial, que era `light`: con el sistema operativo en oscuro seguían saliendo en claro. Y eso a medias no bastaba: con el valor inicial en `system`, el toggle en «Claro» tampoco les llegaba y con el sistema en oscuro seguían oscuros. Ahora el iframe anidado hereda los `globals` del documento de docs que lo contiene y escucha sus cambios por el canal, así que tema, paleta y tipografía siguen al toolbar en vivo. Verificado con Playwright emulando `prefers-color-scheme` en los dos sentidos y cambiando el tema por el canal.

### Chore

- **Agentes de Copilot para este repositorio.** `.github/workflows/copilot-setup-steps.yml` prepara el mismo entorno que `quality-gate` (Node 22, dependencias, Chromium) para que el agente corra las mismas puertas que un PR humano; `.github/copilot-instructions.md` dice lo que `AGENTS.md` no dice porque es específico de trabajar en la nube; y tres perfiles en `.github/agents/` reproducen el circuito de las últimas historias: `validar-hu` (reproduce, mide y comprueba el remedio antes de implementar; no edita), `implementar-hu` (de punta a punta, con story, prueba, export y CHANGELOG) y `revisar-pr` (corre las puertas y revisa contra las reglas; no edita). La política de ramas admite las `copilot/…` que abre el agente, que no elige su nombre.

## [0.7.1] - 2026-09-04

Solo iconos: nada que migrar al subir desde 0.7.0.

### Added

- **41 iconos más en el catálogo** (adopción en Lynx). Activos y portafolio (`BuildingIcon`, `BoxesIcon`, `LayersIcon`, `SavingsIcon`, `CoinsIcon`, `DollarSignIcon`, `ScaleIcon`, `RulerIcon`), obra y acuerdos (`HammerIcon`, `HandshakeIcon`, `SignatureIcon`), estado (`ShieldIcon`, `ShieldAlertIcon`, `CircleIcon`, `CircleDashedIcon`, `CircleSlashIcon`, `SquareIcon`, `RejectedFileIcon`, `SpinnerIcon`), sostenibilidad y flujos (`LeafIcon`, `DropletsIcon`, `FlameIcon`, `WorkflowIcon`), más `ArrowUpRightIcon`/`ArrowDownRightIcon`, `ChevronsUpDownIcon`, `CalendarDaysIcon`, `ClipboardListIcon`, `PaletteIcon`, `UnlinkIcon`, la familia de gráficas (`AreaChartIcon`, `ColumnChartIcon`, `LineChartIcon`, `CandlestickChartIcon`) y `PercentBadgeIcon`, `CalendarClockIcon`, `ConstructionIcon`, `FileSearchIcon`, `KanbanIcon`, `HeadsetIcon`, `TagIcon`. Es lo que `docs/ICONS.md` pide hacer cuando una aplicación necesita un icono que no está: agregarlo aquí, no reinstalar lucide.

## [0.7.0] - 2026-09-05

Las cinco historias salen de la adopción real de la librería en CoreLink: lo que allá hubo que duplicar o escribir a mano, y que por eso le tocaba a la librería.

### Added

- **`AppSwitcher`: detalles por opción y confirmación en dos pasos** (#78). Para cuando elegir no es cambiar de pestaña: cambiar de empresa cambia los datos que se ven, los permisos con los que se entra y quién emite lo que se factura. Cada opción puede traer `badge` y `details` —el NIT, el rol— en filas legibles y no apretados en una línea; y con `confirm`, elegir lleva a un segundo paso que dice qué va a cambiar y repite esos detalles, porque si hubiera que recordarlos del paso anterior la confirmación no confirmaría nada. El segundo paso es un panel **dentro de la misma ventana**, no una capa encima: apilar modales es lo que más caro ha salido en estos repositorios. Desde ahí se vuelve a la lista sin elegir. La activa no dispara confirmación, y con una sola opción no se abre nada: eso lo decide el disparador (`SidebarBrand onSelect={… > 1 ? abrir : undefined}`, #75).

- **`AppSwitcher`: una ventana para elegir entre pocas cosas importantes** (#77). Buscador arriba, recientes primero y el resto en cuadrícula con icono y descripción. Un desplegable no sirve para quince opciones: en CoreLink medía 921 px en una ventana de 800, sobresalía 239 y su contenedor recortaba sin dejar desplazarse; y antes que eso, no tenía sitio para decir de qué va cada opción. Las diez decisiones del issue vienen de fábrica, cada una costó una iteración allá: buscador propio que no se parece a la paleta de comandos (con `hint` al pie para recordar dónde está la otra); teclado en patrón de combobox, con el foco fijo en el buscador y `aria-activedescendant`; roles `listbox` y `option`; una opción puede salir dos veces, en recientes y en su grupo; iconos todos en `primary`, sin color por grupo; la activa se marca con borde y visto, no con color, y no es elegible; el buscador filtra por nombre y por descripción sin distinguir tildes; los recientes excluyen la activa; buscando no hay recientes ni grupos, solo resultados; y la ventana no crece con el contenido: la lista se desplaza dentro, que es el fallo original y el que se prueba en el navegador a 700 px de alto.

- **`Stat` dice qué clase de noticia es la cifra** (#74). `tone` con cuatro niveles: `default` (informativa, en el color de marca), `positive` (salió bien), `warning` (hay que mirarlo esta semana) y `negative` (hay que hacer algo ya). No es lo mismo que `trend`, que habla de la variación: una cartera puede estar plana y aun así vencida. Por esto CoreLink tenía su propio `KpiCard`, 54 usos en 15 pantallas. Dos decisiones que vienen de fábrica porque allá costaron una iteración: `default` va en `primary` y no en gris —seis cifras en gris no dicen «normal», dicen «apagado»—, y lo que separa `warning` de `negative` es el plazo, no la gravedad. Solo `negative` tiñe la cifra. Y algo que `KpiCard` no tenía: el tono se anuncia en texto para lector de pantalla, que es lo que separa `default` de `positive` cuando la marca es verde.

- **`SidebarBrand` puede abrir algo que no sea su propio menú** (#75). Con `onSelect`, el disparador conserva su aspecto —marca, nombre, distintivo— y llama a la aplicación en vez de desplegar sus `groups`. Hacía falta porque elegir no siempre es cambiar de pestaña: cambiar de empresa cambia los datos, los permisos y quién emite lo que se factura, y esa decisión pide una ventana con sitio para el NIT, el rol y una confirmación. Sin esto, CoreLink tuvo que dejar de usar el componente y duplicar el bloque de marca, y esa copia se desvía del original en cuanto la librería lo retoca. El botón es ahora una sola pieza abra lo que abra, así que las dos formas no pueden divergir. Con `onSelect` en `undefined` —una sola empresa— no pinta ningún control, igual que sin `groups`.

- **Qué tokens puede mover un tema, documentado y con mecanismo** (#76). Los tokens de color no son todos de la misma clase, y los dos que se leen igual son los que más caro salen: `--primary` es identidad y `--accent` es el gris de interacción —el fondo de los `hover` de botones fantasma y opciones de menú—. Una aplicación del grupo escribió su selector de color moviendo `--accent`, y con el tema en verde todos los hover salían en verde saturado con el texto gris de dentro ilegible; la misma paleta no movía `--ring`, así que el anillo de foco se quedaba en el azul de fábrica.

  Ahora hay una tabla —en el README y en la página de tokens de Storybook— que dice de qué clase es cada token: identidad (siete, los únicos que un tema mueve), significado universal, estado de interacción, estructura y menú lateral.

  Y el mecanismo: `createPalette({ primary })` construye los siete a partir del color de marca, derivando el resto para que una paleta propia quede en la misma familia visual que las seis incluidas. **Los tokens que no se tocan no están en su firma**, así que no se pueden mover por error. `paletteDeclarations` los escribe como CSS, para cuando la marca se elige en tiempo de ejecución y hay tema oscuro: un `style` en línea no puede reaccionar a `.dark`.

  Conviene decirlo: el fallo no estaba en la librería. `data-ui-palette` ya movía los siete tokens correctos y no tocaba `--accent`; lo que faltaba era decirlo en alguna parte y dar salida a una marca que no fuese ninguna de las seis.

### Changed

- **La línea de versión del menú muestra solo la versión de la aplicación.** Pintaba tres datos —la de la aplicación, la de la librería y la fecha de compilación— y dejaba además el detalle completo en el `title`, con la idea de copiarlo al reportar algo. No servía: un `title` no se puede seleccionar ni copiar sin transcribirlo a mano. El detalle pasa a la prop `details`, pensada para una pantalla de ayuda, donde el texto se lee y se selecciona de verdad. Con el menú plegado `details` se ignora, o la línea volvería a partirse en cuatro renglones como antes de la 0.5.0.

  Efecto lateral bienvenido: subir de versión deja de mover tres capturas comparadas, porque el pie ya no imprime la versión de la librería.

## [0.6.0] - 2026-09-05

Las dos correcciones salen de la migración real de CoreLink a la 0.5.0, donde
la adopción de Tailwind 4 destapó dos choques que en v3 no se veían.

### Fixed

- **El tema oscuro de la aplicación perdía contra el nuestro** (#70). El bloque `.dark` de la librería vivía fuera de toda capa, mientras que `:root` vivía dentro de `@layer base`. En la cascada, lo que no está en ninguna capa gana **siempre** a lo que sí lo está, así que una aplicación que definiera su identidad oscura en `@layer base { .dark { … } }` —que es lo que enseña el README— la veía perder. CoreLink salió entera en el gris de fábrica en vez de su azul marino: el 80% de los píxeles distintos, con el fondo en `rgb(18, 18, 18)` en lugar de `rgb(2, 8, 23)`. El tema claro, que sí estaba en capa, salió bien.

  Estaba fuera a propósito, pero por un motivo que caducó: Tailwind 3 descartaba en silencio las reglas de clase propias dentro de `@layer base` en cuanto se activaba la variante `dark:`, y había un aviso en el archivo para no moverlo sin volver a comprobarlo. Comprobado contra el CSS compilado de v4: la regla sobrevive y cae en `base`. Se mueven también los otros bloques de tokens —densidad, tipografía y variantes del menú lateral—, que tenían exactamente el mismo defecto.

- **La escala de espaciado le quitaba a Tailwind los nombres de `max-w-*`** (#71). Las claves del espaciado se llamaban `xs`, `sm`, `md`, `lg`, `xl` y `2xl`, igual que la escala de contenedores. En Tailwind 3 no molestaba, porque `max-w-*` se resolvía primero contra los anchos y solo caía al espaciado si no encontraba la clave. **Tailwind 4 lo hace al revés y el espaciado gana siempre**, así que `max-w-2xl` pasó a valer 3 rem en vez de 42 rem. En CoreLink todos los diálogos quedaron en una tira de 48 px y se cayeron 35 pruebas de extremo a extremo con «element is outside of the viewport», sin ningún error de compilación que señalara la causa. Se llevaba por delante también `w-*`, `min-w-*` y `basis-*` con esos mismos nombres.

  Medido antes de decidir: no lo arregla ningún override. Ni `theme.maxWidth` en el config que se carga con `@config`, ni `@theme { --container-* }`, ni `@utility max-w-2xl`, ni un plugin con `addUtilities` —Tailwind fusiona las dos declaraciones en la misma regla y deja la del espaciado la última—. Tampoco lo arregla publicar el preset en formato `@theme` de v4, que era la otra vía propuesta: el choque se reproduce igual en `@theme` nativo. La única salida es no llamarlos igual.

### Changed

- **BREAKING: los pasos del espaciado llevan prefijo `ui-`.** `p-md` pasa a `p-ui-md`, `gap-sm` a `gap-ui-sm`, `-mt-lg` a `-mt-ui-lg`. **Los nombres por rol no cambian**: `p-inset`, `p-inset-compact`, `space-y-stack` y `gap-field` no chocaban con ninguna escala. El paquete incluye el codemod:

  ```bash
  node node_modules/@piensa-it/ui-library/scripts/codemod-espaciado.mjs "src/**/*.{ts,tsx,css}"
  ```

  Toca solo los prefijos que leen el espaciado y deja `max-w-*`, `w-*` y `min-w-*` en paz a propósito: son justo los que vuelven a funcionar. Con `--dry` enseña qué cambiaría sin escribir.

- **BREAKING: desaparecen las utilidades `panel-xs` … `panel-2xl`.** Se introdujeron en la 0.5.0 solo para sortear este choque de nombres, y con `max-w-*` funcionando otra vez no aportan nada. Los siete usos internos vuelven a `max-w-*`.

### Docs

- La página de tokens muestra los pasos con su nombre real (`ui-md`) y explica de dónde sale el prefijo. Varias stories y la página de introducción se veían estrechas sin que nadie lo notara: usaban `max-w-*` y estaban cobrando valores del espaciado.
- El README documenta las dos cosas: que las dos mitades del tema viven en `@layer base` y que una aplicación puede ganarles desde la suya, y por qué el espaciado va prefijado.

### Tests

- Prueba que compila `globals.css` conservando las capas y comprueba que los seis bloques de tokens —claro, oscuro, menú, variante de menú, densidad y tipografía— caen todos en `base`. Verificada contra el CSS construido, que es donde el fallo era visible.
- Prueba que compila el preset y comprueba que `max-w-{xs…2xl}`, `w-lg`, `min-w-lg` y `basis-lg` leen la escala de contenedores y no la de espaciado. Verificada al revés: devolviendo la clave `md` sin prefijo, la prueba falla.

## [0.5.0] - 2026-09-04

### Fixed

- **`w-control-*` no se generaba: los botones de icono salían a media anchura** (#48). `tailwind-preset.js` declaraba `height`, `minWidth` y `minHeight` con la escala de controles, pero no `width`, así que la clase no existía y el botón tomaba la anchura de su contenido. Afectaba a `Button size="icon"`, a los dos botones de `Pagination` y al de configurar columnas de `DataTable`. Verificado en el navegador: los botones de paginación pasan a medir 40×40 exactos. La prueba nueva compila el preset y comprueba que las tres claves de la escala se generan, porque este fallo es invisible en revisión: la clase se escribe y simplemente no existe.
- **Con el menú plegado, la marca de la organización no quedaba centrada.** Su fila no llevaba `justify-center` ni soltaba el relleno lateral, así que quedaba 14 px a la izquierda del eje de los iconos de abajo. Se notaba en cuanto había dos filas.
- **Con el menú plegado, la línea de versión se salía del componente.** Intentaba pintar tres datos —versión de la aplicación, de la librería y fecha— en los 48 px útiles que deja un menú de 72, y se partía en cuatro renglones. Ahora muestra solo la versión de la aplicación, centrada; el detalle completo sigue en el `title` para copiarlo en un reporte. Fuera del menú no cambia nada.
- **El menú lateral no separaba sus secciones** (#49). Los enlaces de una sección y el salto de una sección a la siguiente estaban a la misma distancia, así que con seis secciones y cuarenta enlaces el menú se leía como una lista larga en vez de como secciones. Ahora entre secciones hay cuatro veces la separación que hay entre dos enlaces de la misma, y con el menú plegado la separación es mínima porque la raya ya agrupa. La regla vive en la hoja del componente y se aplica igual estén los grupos dentro de `SidebarNav` o sueltos en el `sidebar` del `AppShell`.

### Changed

- **Tailwind 4** (#58). La librería se construye ahora con Tailwind 4.3.3, y `peerDependencies` pasa a `^3.4.17 || ^4.0.0`.

  **`tailwind-preset.js` no cambia y las aplicaciones lo siguen extendiendo igual.** El spike previo confirmó que v4 carga un preset JS con `@config`, así que se tomó esa vía en lugar de reescribirlo como CSS: es la que no obliga a coordinar tres repositorios a la vez.

  Lo que sí hubo que tocar dentro de la librería:
  - `@tailwind base/components/utilities` pasa a `@import "tailwindcss"` más `@config`, y PostCSS pasa a `@tailwindcss/postcss`. `autoprefixer` se retira: v4 lo trae incorporado.
  - Los 43 `outline-none` pasan a `outline-hidden`, que es el equivalente exacto del comportamiento de v3. El nuevo `outline-none` de v4 quita el contorno de verdad, y con él la pista que queda en el modo de alto contraste de Windows.
  - `theme.container` desaparece de la configuración en v4 y se declara como `@utility`, con los mismos valores.
  - `button { cursor: pointer }` salió del reset de v4 y se devuelve en la capa base, o todos los botones pasarían a mostrar el cursor de texto.
  - Las cuatro `shadow` sueltas de `Badge` pasan a `shadow-sm`, que es el token del sistema.
- **Choque de nombres entre la escala de espaciado y los anchos máximos.** En v4, `max-w-lg` se resuelve contra la escala de espaciado cuando esta declara ese nombre, y la nuestra usa `sm`, `md`, `lg`… El resultado era que `max-w-lg` valía 1,5 rem en vez de 32 rem: **los diálogos se encogían a 50 px de ancho**. Los siete usos internos pasan a utilidades propias (`panel-sm`, `panel-md`, `panel-lg`…), que no admiten ambigüedad. **Una aplicación que use `max-w-lg` con nuestro preset tiene el mismo problema**: ver la guía de migración.
- **React 19** (#56). La librería se desarrolla ahora contra React 19.2.8, y `peerDependencies` pasa a `^18.3.1 || ^19.0.0`: **las aplicaciones pueden quedarse en 18 o subir cuando quieran**. Salió más barato de lo previsto: ninguna API eliminada estaba en uso y el compilador solo señaló un punto, el genérico de `ReactElement`, que en 19 pasa de `any` a `unknown`. Los 66 `forwardRef` siguen funcionando; convertirlos es opcional y va aparte, porque cambiaría el tipo público de casi toda la librería.
- **El soporte de las dos versiones se comprueba, no se declara.** `npm run verify:react18` instala React 18 sin tocar `package.json`, corre tipos y pruebas, y restaura el árbol. Verificado: 345 pruebas y cero errores de tipos con 18 y con 19.
- `@types/react` y `@types/react-dom` pasan a ser peers opcionales, como hace `@testing-library/react`: el `.d.ts` publicado resuelve contra los del consumidor.
- Ola de mantenimiento (#55): Ark UI 5.39.1, framer-motion 13.2.0, lucide-react 1.41.0, `@internationalized/date` 3.12.4, Storybook 10.6.0 con sus addons, y los plugins de lint. Todo dentro de los rangos ya declarados, así que no cambia el contrato con ningún consumidor. Batería completa en verde, incluidas las 14 capturas comparadas sin diferencias.

### Docs

- **La aplicación de ejemplo y la página del armazón dejan de repetirse.** Las dos montaban un `AppShell` con menú, marca y versión, y había que actualizar ambas ante cualquier cambio del menú. Ahora cada una hace lo suyo: la aplicación de ejemplo muestra **cómo se componen** las piezas (aplicación completa, vista de tabla, vista de formulario) y la página de `AppShell` documenta **el componente y sus estados** (plegado, las tres variantes, secciones plegables, integración con React Router, menú largo). Las dos se enlazan entre sí, para que quien busque un estado no crea que falta.
- **Cada plataforma compara las capturas contra su propia referencia.** Primero se bajó la tolerancia de 0,01 a 0,001, dando por hecho que la cota era el problema; medirlo demostró que no. Con el comparador de Playwright, los dos fallos del menú plegado movieron **518 px**, y 0,001 sobre 1.280×900 son 1.150: tampoco los habría marcado. En cambio la misma tira de botones renderizada en macOS y en el Linux de CI difiere en **963 px**, todos en el contorno de las letras. Comparando entre plataformas el ruido casi duplica la señal y ninguna cota los separa —de ahí que el gate empezara a fallar en CI pasando en local—. Las referencias se guardan ahora por plataforma; sin ruido de rasterizado basta un margen de 120 px, que sí detecta los 518. Las de Linux las genera el propio runner (`snapshots.yml`, o el artefacto que sube el gate al fallar).
- Al apretar la cota salieron dos referencias desactualizadas: `armazon-router` y `armazon-secciones` no recogían la separación entre secciones de la HU 49 —16 px— y cabían holgadamente bajo el umbral anterior.
- Story del armazón con seis secciones y cuarenta enlaces, que es donde el problema se ve. Las que había caben en la ventana y por eso no lo enseñaban. Añadida además a las capturas comparadas.

## [0.4.2] - 2026-09-03

Tres cosas que se ven en el sitio de documentación y que, siendo la referencia
de la que parte cualquier aplicación, tienen que estar bien.

### Fixed

- **La columna del menú se cortaba a media altura.** El `<aside>` llevaba la altura de la ventana, así que dentro de un contenedor más alto —la propia página de documentación, sin ir más lejos— la franja oscura terminaba a mitad y debajo asomaba el fondo de la página. Ahora la columna se estira con el contenido y lo que se queda a la vista al desplazar es su contenido. Se ve en cualquier pantalla con una tabla larga, no solo en la documentación.
- **La entrada de página no era uniforme.** `PageContainer` anima al montar, y dos rutas que comparten componente de página no lo remontan: React lo reutiliza. En la aplicación de ejemplo, tres de las cinco vistas comparten componente, así que unas entraban animadas y otras no. Nueva prop `animateKey`: cuando cambia, la entrada se repite. Pásale la ruta actual.

### Changed

- **La documentación de espaciado explicaba otra cosa.** Mostraba el relleno horizontal de los controles (`px-2.5`, `px-3.5`, `px-4`) con tres cajas que a simple vista se ven iguales, y seguía diciendo que el espaciado no era una variable CSS, algo que dejó de ser cierto en la 0.3.0. Ahora muestra la escala real con barras que miden el valor del token, los cuatro nombres por rol y una comparación entre el relleno normal y el compacto.
- **Las historias del armazón se muestran en su propio marco** dentro de la página de documentación. Un armazón a pantalla completa pintado en línea dejaba una página interminable donde el menú se perdía de vista.

## [0.4.1] - 2026-09-03

Correcciones encontradas al integrar el armazón en MiDivisa. Nada obligatorio
al subir: si parcheaste alguna de estas cosas en tu aplicación, ya puedes
quitar el parche.

### Fixed

- **`cn` se comía la escala tipográfica de la propia librería.** `tailwind-merge` venía con la configuración de fábrica, que no conoce ni la escala `ui-*` ni la de espaciado. Pasaban dos cosas, las dos malas: un tamaño seguido de un color —el orden natural al escribir `cn`— perdía el tamaño, y el menú lateral se veía un tercio más grande de lo diseñado; y dos espaciados del mismo grupo (`gap-sm` con `gap-md`) sobrevivían los dos, así que `className` no podía anular el espaciado de un componente. Ahora se declaran las cuatro escalas propias: tipografía, espaciado, alturas de control y duraciones. **`cn` es público, así que toda aplicación que lo use arrastraba el mismo fallo.** La auditoría encontró 44 literales afectados en siete componentes, más de los tres reportados: también `PivotTable`, `Stat` y `PageHeader`.
- **`asChild` de `SidebarNavItem` no delegaba el elemento.** Los hijos se pasaban a `Slot` dentro de un fragmento, y Radix busca el marcador entre sus hijos directos: el `NavLink` del consumidor salía sin clases, sin espaciado y sin estado activo, con el icono fuera del enlace. Era la vía documentada para integrar el router de cada aplicación, así que el ejemplo del JSDoc no funcionaba. Ahora hay una prueba con React Router de verdad.
- **`AppVersion` mostraba el día anterior.** `new Date("2026-09-03")` es medianoche UTC, y al formatear en una zona al oeste retrocedía un día. Es el formato que produce `toISOString().slice(0, 10)`, que es justo lo que recomienda el JSDoc para inyectar la fecha en el build. Una fecha de calendario se construye ahora en horario local. Verificado en cuatro husos.
- **El menú lateral se iba con el desplazamiento.** El `<aside>` iba en el flujo y crecía con el documento: en una pantalla con tabla larga se subía y el pie con la versión quedaba fuera de vista. Ahora es `sticky top-0 h-screen`, con el desplazamiento interno que ya tenía la navegación.

### Changed

- **`Column` distingue identidad de origen del dato.** La 0.4.0 exigía `field: keyof TValue & string`, y toda tabla real tiene columnas que no corresponden a ningún campo: acciones de fila, un estado derivado de dos campos, un contacto que junta correo y teléfono. Una columna de presentación se declara ahora con `id` y `body`, y `field` solo hace falta para ordenar o buscar por ella. La comprobación de campos mal escritos se mantiene para las columnas que sí son campos.
- **El distintivo de entorno deja de ir en versales y en negrita**, que competían con el nombre de la organización. `uppercase: true` lo devuelve a como estaba.

### Added

- **`SidebarNavGroup` plegable**: `collapsible`, `defaultOpen` y `groupId`. Las secciones cerradas se recuerdan junto a la preferencia de plegado del menú. Con el menú en iconos no hay encabezado ni control, y los enlaces se muestran siempre.

### Docs

- Historia de `AppShell` con React Router, incluido cómo se marca el destino actual: lo decide la aplicación con `active`, porque la librería no conoce el router.
- Cuatro capturas comparadas del armazón. Los dos fallos de bulto de esta versión no los detecta ninguna prueba de tipos, pero una captura sí.
- La guía de migración de cada versión recoge ahora los cambios que se descubren al integrar: las fuentes que salieron de `styles.css` en la 0.3.0 y el endurecimiento de `Column` en la 0.4.0.

## [0.4.0] - 2026-09-03

Cierra los huecos que detectó la aplicación de ejemplo de 0.3.0. Todo es
aditivo: subir desde 0.3.0 no requiere cambios.

### Added

- **`DataTable`, columnas numéricas**: `align="left" | "center" | "right"` en `Column`. `right` trae las cifras de ancho fijo incluidas, sin las cuales los dígitos bailan entre filas y las magnitudes dejan de compararse de un vistazo. `className` sigue mandando sobre la alineación.
- **`DataTable`, fila de totales**: `footer` en `Column`, que recibe **todas** las filas que quedan tras filtrar, no las de la página visible. Basta con que una columna lo declare para que aparezca el pie. Una columna oculta no aparece en él.
- **`Stat` y `StatGroup`**: la cifra con su rótulo que encabeza casi cualquier pantalla de consulta. Usa `<dl>`/`<dt>`/`<dd>` y no un encabezado, porque un `<h3>` cuyo texto es una cantidad ensucia el esquema de la página. La variación anuncia su sentido además de pintarlo, y `goodWhenUp={false}` cubre las métricas donde subir es malo.
- **`FormGrid`** y **`Field span="full"`**: rejilla de formulario con el espaciado del sistema, sin reinventar `grid gap-… sm:grid-cols-2` ni escribir clases de rejilla en un campo.
- **`Toolbar` y `ToolbarSeparator`**: fila de controles con el espaciado del sistema; el separador empuja a la derecha lo que venga después.
- **`Select` con `width="auto"`**: para una barra de herramientas, donde el control comparte fila. Por defecto sigue ocupando el ancho disponible, que es lo que quiere un formulario.

### Changed

- **`Column.field` se tipa contra la fila** (`keyof TValue & string`). Anotando el tipo (`<Column<Movimiento> field="valor" />`), un campo mal escrito pasa a ser un error de compilación en vez de una columna vacía en silencio. Sin anotar, el comportamiento no cambia.

### Fixed

- **`Pagination`**: un `pageSize` que no estuviera entre `pageSizeOptions` dejaba el selector mostrando el marcador de posición, como si no hubiera ningún tamaño elegido. Ahora el tamaño actual se inserta en su sitio y la lista sigue ordenada.

### Docs

- `DESIGN.md`: secciones «Datos y cifras» y «Composición».
- La aplicación de ejemplo usa las piezas nuevas, y su fila de totales excluye los anulados igual que las cifras del encabezado: un pie que no cuadra con su encabezado hace que la pantalla deje de ser creíble.

## [0.3.0] - 2026-09-03

Dos frentes en la misma versión: los ajustes que pidió la adopción de
`app-corelink`, y el lineamiento visual y las piezas de armazón que faltaban
para que MiDivisa, Corelink y TuDivisa no puedan verse distintas sin quererlo.

Hay cambios de comportamiento visual. La guía de qué tocar al subir está en
`UI_LIBRARY_RELEASES` y se muestra en la página «Versiones» de la documentación.

### Added — fundamentos

- **Escala de superficies de tres niveles**: `ground` (la página), `surface` (paneles y barras) y `raised` (tarjetas, diálogos, menús), cada uno con su borde y su sombra (`shadow-surface`, `shadow-raised`), en tema claro y oscuro. Antes `--background` y `--card` eran los dos blanco puro en claro: una tarjeta sobre la página no se distinguía y cada aplicación se inventaba su gris. `Card`, `Dialog`, `AlertDialog`, `Popover`, `Menu`, `Select`, `Sheet` y `Toast` toman `raised`; el `body`, `ground`.
- **Escala de espaciado publicada**: siete pasos (`--space-2xs` … `--space-2xl`) más cuatro nombres por rol —`p-inset`, `p-inset-compact`, `space-y-stack`, `gap-field`— disponibles como utilidades de Tailwind. Aplicada en `Card`, `Dialog`, `Field` y `PageHeader`. El ritmo vertical entre bloques de una página es de 24 px y lo pone `PageContainer`.
- **Densidad configurable en `UiProvider`**: `density="compact" | "default" | "comfortable"`. Baja sola a todos los controles porque todos usan los mismos tokens de altura y relleno, así que deja de decidirse componente por componente. Se puede acotar a una sección anidando otro proveedor.
- **Utilidades de contraste exportadas** (`contrastRatio`, `relativeLuminance`, `parseHsl`), para que una aplicación que redefina tokens compruebe sus propios pares.

### Added — armazón

- **`AppShell`**: menú lateral, barra superior y contenido. Trae el plegado con la preferencia recordada por dispositivo (`storageKey`), la animación de ancho, el panel móvil y el carácter cromático del menú. El menú es oscuro en tema claro y en oscuro: es un plano distinto de la interfaz, con sus propios tokens `--sidebar-*` y tres variantes (`graphite`, `ink`, `smoke`) que se eligen con `variant`.
- **`SidebarBrand`**: logo o iniciales, nombre de la organización, distintivo de entorno y un único menú con lo que se puede cambiar ahí. La fila entera es **un solo control**: dos controles compartiendo esos dos centímetros se activan sin querer, y un interruptor no dice qué pasa al activarlo. El entorno es una opción más, con marca de selección y una frase que explica su efecto. Acepta grupos arbitrarios, no solo empresas.
- **`PageContainer`** y **`PageHeader`**: ancho de lectura, relleno y ritmo vertical, con la entrada escalonada activada por defecto. Viene del contenedor a propósito: si cada pantalla decidiera si se anima, solo unas pocas lo harían. `Stagger` respeta `prefers-reduced-motion` sin configuración.
- **`AppVersion`**: versión de la aplicación, versión de la librería y fecha de compilación, con el detalle completo en el `title` para pegarlo en un reporte. Lo primero al recibir uno es saber contra qué compilado se estaba mirando, y eso son dos versiones.

### Changed

- **`--background` deja de ser blanco** y pasa a ser el nivel `ground`; `--card` y `--popover` pasan a ser `raised`. Ambos siguen existiendo como alias, así que `bg-background` y `bg-card` no rompen, pero `bg-background` ahora significa "el fondo de la página".
- **`--muted`, `--secondary`, `--border` e `--input` bajaron de luminosidad** para seguir leyéndose sobre el fondo nuevo. Una prueba comprueba que se distinguen de `ground` en ambos temas.
- **`--accent`, `--surface`, `--surface-hover` y `--surface-border`** se recolocaron dentro de la escala.
- `Dialog` unifica su relleno (`p-inset`) en vez de `p-5` con `sm:p-6`.
- `Stagger` acepta `ref`.

### Fixed

- **`Sheet` ya deja cambiar su superficie**: nueva prop `surface={false}` que quita fondo, borde, sombra y anillo, y hace que el botón de cerrar herede el color del panel en vez de fijar `text-muted-foreground`. Antes, un panel lateral oscuro había que taparlo con un `div` interno y colorear el cierre desde fuera.

### Docs

- **`DESIGN.md`**: las reglas de superficies, espaciado, densidad, formularios y armazón, con su porqué. La regla se decide una vez, aquí, y no en cada aplicación.
- **`docs/ICONS.md`**: el catálogo de 167 iconos de la librería es el set oficial, con la tabla de equivalencias completa para que las aplicaciones retiren su dependencia directa de `lucide-react` y dejen de tener dos copias en `node_modules`.
- **`Field` documentado como el camino por defecto** para poner un control en un formulario, con stories de descripción, error, orientación horizontal y un formulario completo.
- **Guía de migración por versión**: cada entrada de `UI_LIBRARY_RELEASES` dice ahora qué hay que cambiar al subir, no solo qué cambió, y se muestra en la página «Versiones».
- **Aplicación de ejemplo** en Storybook, con `AppShell`, una tabla y un formulario: la referencia contra la que discutir.
- **Prueba visual de la escala de superficies** en tema claro y oscuro, porque un cambio de token afecta a tres aplicaciones a la vez.
- README: coste medido del paquete, cascada de dos hojas de Tailwind y capas de terceros dentro de un diálogo.

### Ajustes de la adopción en `app-corelink`

Ajustes surgidos de la adopción completa de la librería en `app-corelink`
(217 pruebas de extremo a extremo). Cada punto eliminaba un rodeo del
consumidor: un parche sobre `node_modules`, reglas CSS correctivas o adapters.

### Fixed

- **Select** — El `<select>` nativo oculto solo se renderiza cuando llega `name`. Se pintaba siempre, así que cada opción existía dos veces en el DOM y cualquier consulta por texto encontraba antes la copia invisible. Sin `name` ese elemento no aporta nada: solo sirve para enviar el valor dentro de un `<form>`.
- **Checkbox y Switch** — El input nativo ahora cubre todo el control (`inset-0`, `opacity-0`, `clip: auto`) en vez de ser el punto de 1 px recortado que pinta Ark. Una herramienta de automatización que intenta pulsarlo ya no lo desplaza al centro ni entra en el bucle «element is not stable». Para una persona no cambia nada: pulsar en cualquier punto de la etiqueta ya conmutaba.
- **Checkbox y Switch** — `aria-label` se reenvía al input, no al `<label>` raíz, y no se emite `aria-labelledby` cuando no hay prop `label` (Ark lo apuntaba a un Label que no se renderiza). `getByRole("checkbox", { name })` y `getByRole("switch", { name })` resuelven con `aria-label`.
- **Checkbox y Switch** — `id` se traduce a `ids.hiddenInput`, así un `<label htmlFor>` externo asocia con el input. Antes iba al machine de Zag y el input salía como `checkbox:<id>:input`.
- **Dialog y Sheet** — No se cierran por la cascada de Zag ni por el foco. Al retirarse una capa, Zag cierra las que quedan encima (`layer:request-dismiss`), y trata como «fuera» el foco que otra capa devuelve al cerrarse: un panel abierto justo cuando su diálogo de origen terminaba de cerrarse desaparecía solo. `onRequestDismiss` y `onFocusOutside` hacen `preventDefault` por defecto, después de llamar al handler del consumidor. Escape y el clic en el backdrop siguen cerrando.
- **Sheet** — `className`, `style` y `data-*` van al panel (`role="dialog"`). Todo lo que no era `className` acababa en el Root de Ark, así que un `style={{ "--ancho": … }}` o un `data-mobile` se perdían. Las props del Root de Ark (`open`, `position`, `modal`, `on*`, `ids`…) siguen yendo al Root.
- **Tabs** — `listClassName` se aplica a la lista y `className`/`contentClassName` de cada `TabPanel` a su pestaña y a su panel. Antes se ignoraban.

### Added

- **Chart** — `axisFormatter` y `tooltipFormatter` separan el formato del eje del del tooltip: con moneda completa el eje de 60 px recortaba las cifras. `valueFormatter` sigue siendo el respaldo de ambos. `yAxisWidth` ensancha el eje cuando de verdad hace falta la cifra entera.
- **Chart** — `colorKey?: string` toma el color de cada fila para pintar barras y porciones por categoría, en vez del color de la serie o la paleta por índice.
- **Chart** — `allowDecimals?: boolean` se pasa al eje Y; con conteos pequeños evita marcas como 0,5.
- **Select** — `SelectOption.label` admite un `ReactNode` (icono + texto). El texto plano que usan el `<select>` nativo, la búsqueda por teclado y el trigger sale de `textValue`, opcional cuando `label` ya es texto.
- **Toast** — Duración por defecto de 4000 ms para todos los tipos, alineada con sonner y documentada en `ToastOptions`. Zag traía 2 s para `success` y 5 s para el resto; los toasts largos se acumulan y colisionan con consultas por nombre no exactas.
- **Empaquetado** — El paquete se publica con un módulo por archivo fuente (`preserveModules`) en vez de un único bundle, así el bundler del consumidor poda a nivel de módulo. Un consumidor que solo importa `Button` se lleva 2,8 KB de librería en vez de los ~140 KB del paquete entero. La importación pública sigue siendo desde la raíz. Cierra #38.
- **Empaquetado** — Las tres fuentes variables salen de `style.css` (que baja de 211 KB a 58 KB) y se publican aparte como `@piensa-it/ui-library/fonts.css` más los `.woff2` referenciados. Un consumidor con su propia tipografía deja de pagarlas.
- **Empaquetado** — `verify:package` construye dos consumidores mínimos contra `dist/` y comprueba que importar `Button` no arrastra `@zag-js/date-picker`, `recharts` ni `@tanstack/react-table`, con `DatePicker` como control de que la prueba mide algo.
- **tailwind-preset** — Exporta también `content` con las rutas de los módulos publicados. Tailwind 3 no hereda `content` de un preset, así que hay que extenderlo (`content: [...uiLibraryContent, "./src/**/*.{ts,tsx}"]`), pero ya no hay que escribir la ruta a `node_modules` a mano.

### Changed

- **Dialog y Sheet** — Cambio de comportamiento: la cascada y el foco fuera ya no cierran la capa. Un consumidor que dependiera de ese cierre automático debe cerrarla desde su propio estado.
- **Toast** — Cambio de comportamiento: `success` pasa de 2 s a 4 s y el resto de 5 s a 4 s.
- **DataTable** — `paginator="auto"` sigue siendo el valor por defecto desde 0.2.1.

### Docs

- README: sección «Overlays and third-party layers» con el veto de cascada y foco, y por qué `persistentElements` no sirve para capas que aún no existen (Zag las espera un segundo y rechaza la promesa, con error en consola en cada apertura). El camino para poppers de terceros dentro de un diálogo es vetar en `onInteractOutside` cuando el objetivo está dentro de la capa.
- README: la cascada de dos hojas de Tailwind explicada en «Theming», y el coste medido antes y después en «Installation».
- Stories nuevas: Select (dentro de formulario, opciones con icono), Checkbox y Switch (label externo, solo `aria-label`), Dialog (abre un Sheet y se cierra), Sheet (ancho por variable CSS y `data-*`), Toast (duración), Tabs (clases de lista y pestañas) y Chart (formateadores separados, eje ancho, color por categoría, donut por categoría, sin decimales).


## [0.2.1] - 2026-09-03

### Fixed

- **DataTable** — `paginator={false}` lanzaba `TypeError: Cannot read properties of undefined (reading 'pageSize')` en `table.getPageCount`: se omitía el estado de paginación y el row model, pero el pie llamaba a `getPageCount()` igual. Ahora se registra siempre el row model con una sola página que abarca todas las filas, y el pie no se renderiza. Cubierto con pruebas de render y de ausencia de pie.
- **DataTable** — Los encabezados ordenables perdían las mayúsculas: el `<th>` lleva `uppercase`, pero el `<button>` de ordenar heredaba el reset de Preflight (`button { text-transform: none }`). El botón ahora aplica `uppercase`; la prueba compila el CSS real de Tailwind y compara el `text-transform` computado de ambos encabezados.
- **DataTable** — `className` de `Column` solo se aplicaba a las `<td>`; ahora también al `<th>`, de modo que `className="text-right"` alinea cifra y título. Nueva prop opcional `headerClassName` para cuando el encabezado necesita clases distintas.

### Added

- **Chart** — Prop `yAxis?: { domain?: [min, max]; tickCount?: number }` que se pasa al `YAxis` de Recharts (`number | "auto" | "dataMin" | "dataMax"` o expresiones como `"dataMax + 100"`). Las gráficas `type="line"` usan `["auto", "auto"]` por defecto, así una serie de precios (p. ej. la TRM entre $2.700 y $3.600) ocupa toda la altura en vez de quedar aplastada sobre un eje desde 0. El resto de tipos conserva `[0, "auto"]`. Tipos nuevos exportados: `ChartYAxis`, `ChartAxisDomainValue`.
- **DataTable** — `paginator="auto"`, ahora el valor por defecto: el pie de paginación solo aparece cuando hay más filas que `rows`. Tablas de 3 a 10 filas dejan de mostrar "Filas por página 50 · 1-3 de 3". `paginator={true}` fuerza el pie como antes y `paginator={false}` lo omite. Para conservar el comportamiento anterior en todas las tablas, pasa `paginator` explícitamente.
- **Tabs** — `defaultValue` documentado y tipado como prop propia: elige la pestaña inicial en modo no controlado sin llevar el estado desde el consumidor. Si llega `undefined` explícito, se abre la primera pestaña en vez de quedar sin pestaña activa. Cubierto con pruebas de RTL del panel activo al montar.

### Docs

- Stories nuevas: `DataTable` (columna numérica alineada a la derecha, sin paginador, paginador forzado), `Chart` (serie de precios con eje automático, dominio del eje Y controlado) y `Tabs` (pestaña inicial con `defaultValue`).

## [0.2.0] - 2026-09-01

- Migración a TanStack Table v9 y Vite 8; primitivas de motion (stagger, reveal, animated-number, presets de skeleton).

[0.8.0]: https://github.com/piensa-it/app-ui/compare/v0.7.3...v0.8.0
[0.7.3]: https://github.com/piensa-it/app-ui/compare/v0.7.2...v0.7.3
[0.7.2]: https://github.com/piensa-it/app-ui/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/piensa-it/app-ui/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/piensa-it/app-ui/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/piensa-it/app-ui/compare/v0.5.0...v0.6.0
[0.3.0]: https://github.com/piensa-it/app-ui/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/piensa-it/app-ui/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/piensa-it/app-ui/releases/tag/v0.2.0

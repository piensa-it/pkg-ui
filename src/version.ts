export type ReleaseChannel = "current" | "lts" | "maintenance" | "deprecated";

export interface LibraryRelease {
  version: string;
  channel: ReleaseChannel;
  publishedAt?: string;
  /**
   * Qué hay que hacer al subir a esta versión, no qué cambió en ella. Cada
   * entrada es una instrucción para quien actualiza; el detalle del cambio
   * vive en el CHANGELOG. Vacío significa "subir y ya".
   */
  migration: readonly string[];
}

/** Versión compilada del paquete. Debe coincidir con `package.json`. */
export const UI_LIBRARY_VERSION = "2.2.0";

/**
 * Notas de migración de la 1.0.0 (#150), ya escritas y listas — pendientes
 * solo de que el PR de release las mueva al frente de `UI_LIBRARY_RELEASES`
 * y bombee `UI_LIBRARY_VERSION` (junto con `package.json`) a `"1.0.0"`. Se
 * dejan fuera del array por ahora a propósito: `version.test.ts` exige que
 * `UI_LIBRARY_RELEASES[0].version === UI_LIBRARY_VERSION`, y este PR tiene
 * instrucción explícita de no tocar `package.json` ni bombear versión — eso
 * es aparte, después de revisar el resto.
 *
 * A diferencia de toda entrada anterior, esta NO es aditiva: rompe deliberadamente
 * (ver DESIGN_SYSTEM.md > "Compatibilidad" — la puerta de "antes de 1.0 se permite
 * romper" se usa aquí por última vez y se cierra con esta misma versión).
 *
 * Al hacer el release, además de anteponer esta constante y bombear
 * `UI_LIBRARY_VERSION`/`package.json`: la entrada que hoy es `channel:
 * "current"` (la de `UI_LIBRARY_VERSION`, más abajo) hay que bajarla a mano a
 * `"maintenance"` — nada lo hace solo, y dos entradas en `"current"` a la vez
 * es un estado inválido que ningún test cubre todavía.
 */
/** Historial público de líneas soportadas, de la más reciente a la más antigua. */
export const UI_LIBRARY_RELEASES: readonly LibraryRelease[] = [
  {
    version: UI_LIBRARY_VERSION,
    channel: "current",
    migration: [
      "Subir no requiere cambios de código, pero todos los avisos de `confirmAlert` cambian de aspecto: ahora llevan icono (#248) y su botón de confirmar se ve como la acción principal (#247). El icono sale de `variant`; elige otro con `tone` (`info`, `success`, `warning`, `destructive`) o con `icon`, y quítalo con `icon: null`. Si tienes capturas de referencia de esos avisos, regenéralas.",
    ],
  },
  {
    version: "2.1.0",
    channel: "maintenance",
    publishedAt: "2026-12-22",
    migration: [
      "Solo añade: subir no requiere cambios de código. `SidebarIdentity` acepta `system.wordmark` (#246) para mostrar la marca propia del sistema en lugar del texto de `name` en el menú desplegado; `name` sigue dando el nombre accesible y las iniciales del menú plegado.",
    ],
  },
  {
    version: "2.0.0",
    channel: "maintenance",
    publishedAt: "2026-12-14",
    migration: [
      "`<Button asChild disabled>` deja el enlace inerte: no navega ni con clic ni con teclado. Si esperabas que siguiera navegando, quita `disabled`. Sin React, pon `aria-disabled=\"true\"` y quita el `href` a mano.",
      "`Reveal` cambia de atributos: `data-ui-reveal` y `data-ui-motion` pasan a `data-reveal`, `data-revealed` y `data-reveal-armed`, y la animación es una transición. Si tu CSS o tus pruebas apuntaban a los atributos viejos, cámbialos.",
      "`aria-disabled=\"true\"` ahora atenúa `Button`, `Input`, `Textarea` y `Checkbox` (solo opacidad; el puntero sigue funcionando). Para recuperar la opacidad plena, `className=\"aria-disabled:opacity-100\"`.",
      "El preset de Tailwind añade el color `highlight`. Si tu app ya tenía uno con ese nombre, renómbralo o extiéndelo después del preset.",
      "Nuevo, sin cambios de código: `Marquee`, `Carousel`, `Rating`, `TestimonialCard`, la ruta `@piensa-it/ui-library/reveal`, el token `--highlight`, la paleta `stage`, el estilo `poster-paper` y Anton en `fonts.css`.",
    ],
  },
  {
    version: "1.10.0",
    channel: "maintenance",
    publishedAt: "2026-12-14",
    migration: [
      "Solo añade: subir no requiere cambios de código. Hay un estilo nuevo, «Afiche» (`data-ui-look=\"poster\"`): esquinas rectas, sombra dura, trazo de tinta y botones que se hunden al pulsar. También hay una fuente de titulares opcional, Anton (`data-ui-font=\"anton\"`). Los dos son elegibles: sin elegirlos, todo se ve igual. Si tu app tiene un selector de estilos con una lista propia, añade `poster`.",
    ],
  },
  {
    version: "1.9.0",
    channel: "maintenance",
    publishedAt: "2026-12-04",
    migration: [
      "Cambia cómo se ve, no cómo se usa: el `Dialog` separa solo su cabecera, su contenido y su pie, y el título ya no pasa por debajo de la X (#228). Si separabas la cabecera con `space-y-*` o `mt-*`, no queda doble: los márgenes se colapsan y puedes quitarlos. Si `DialogHeader` y el contenido viven dentro de un `flex`/`grid` con `gap-*`, ahí sí se suman: quita ese `gap` o pasa `className=\"mb-0\"` a la cabecera.",
    ],
  },
  {
    version: "1.8.0",
    channel: "maintenance",
    publishedAt: "2026-10-15",
    migration: [
      "Cambia cómo se ve, no cómo se usa: subir no requiere tocar código. El borde de toda superficie elevada —Card, Stat, Chart con marco, el marco de DataTable y lo que construyas con `border-raised-border`— lleva ahora una pizca del color de marca de tu app. Se mezcla contra `--primary`, así que sigue solo a la paleta que tengas puesta.",
      "`Stat` respira menos y su icono se ve: relleno `p-inset-compact` en vez del inset de un contenedor de prosa, tesela de 48 px con glifo de 28 (antes 40 y 20), e icono centrado a lo alto en vez de pegado al borde superior. Si tu grilla de cifras tiene tarjetas de alturas desiguales, los iconos centrados quedarán a distintas alturas: dales la misma altura (`h-full`) o abre una incidencia.",
      "La densidad `comfortable` ahora sí da más aire a lo denso: `--space-inset-compact` sube a `--space-lg`. Antes heredaba el de la densidad base, así que elegir `comfortable` no cambiaba nada en las cifras ni en las pantallas de captura.",
    ],
  },
  {
    version: "1.7.3",
    channel: "maintenance",
    publishedAt: "2026-10-14",
    migration: [
      "Solo corrige: subir no requiere cambios de código. El Dialog hace scroll dentro de su relleno, con la barra separada de la esquina redondeada; si tu app ponía overflow-y-auto en el diálogo, ya sobra.",
    ],
  },
  {
    version: "1.7.2",
    channel: "maintenance",
    publishedAt: "2026-10-14",
    migration: [
      "Solo corrige: subir no requiere cambios de código. Remate de la 1.7.1: la lista de columnas de «Personalizar tabla» hace scroll dentro del panel acotado, así los interruptores de abajo vuelven a alcanzarse (#224).",
    ],
  },
  {
    version: "1.7.1",
    channel: "maintenance",
    publishedAt: "2026-10-14",
    migration: [
      "Solo corrige: subir no requiere cambios de código. El panel «Personalizar tabla» de `DataTable` ya no desplaza la página al abrirse y se acota a la altura disponible (#224). Si tu app llevaba un parche propio para sujetar el scroll o limitar ese panel, quitalo.",
    ],
  },
  {
    version: "1.7.0",
    channel: "maintenance",
    publishedAt: "2026-09-17",
    migration: [
      "Todo es aditivo: subir no requiere cambios de código. Suma un componente de marketing (`ProductShowcase`) y pone las dependencias al día.",
      "Carrusel de capturas del producto: para el `aside` del `Hero` de dos columnas (tarjeta acotada con marco, pie que cambia y selector de pantalla) usá `ProductShowcase` con `screens={[{ src, name, description }]}`. Si en tu web pública armaste una isla propia (p. ej. `HeroCarousel`) para esto, reemplazala. No lo confundas con `ImageCarouselBackdrop`, que sigue siendo el fondo a sangre completa de `AuthLayout` (#220).",
      "Dependencias al día: react y react-dom 19.2→19.3, `lucide-react`, `tailwind-merge`, `vite`, `typescript-eslint` y `react-router-dom` 6→7. `react-router-dom` es `devDependency` (playground, stories y tests): no cambia el contrato publicado ni el rango de `peerDependencies` de React (`^18 || ^19`). Subir es seguro (#221, #182).",
    ],
  },
  {
    version: "1.6.0",
    channel: "maintenance",
    publishedAt: "2026-09-17",
    migration: [
      "Todo es aditivo: subir no requiere cambios de código. Suma los diagramas de procesos y un lote de correcciones de estabilidad reportadas desde producción.",
      "Diagramas de procesos: `ProcessMap` y `C4Diagram` se importan de `@piensa-it/ui-library/diagramas` (procesos por niveles distribuidos con ELK, carriles como filas, navegación por teclado). Necesitan instalar `@xyflow/react` y `elkjs` en tu app; quien no los importa no descarga nada nuevo (#205).",
      "Marca por producto: si aplicabas tu color con el rodeo `:root, .dark { --primary: … }`, ahora podés definirlo una sola vez con `--brand-primary` en `:root` (y `--brand-primary-dark` opcional): fluye a claro, oscuro y a los bloques `Section inverted`, que antes revertían al índigo de fábrica (#212). El rodeo anterior sigue funcionando.",
      "`PublicHeader` ya colapsa solo a menú compacto cuando el contenido no cabe (por medida, no por breakpoint): la marca nunca se recorta. Si habías quitado enlaces para que cupieran a anchos intermedios, podés recuperarlos (#217).",
      "`tailwind-preset` ahora publica tipos (`tailwind-preset.d.ts`): un consumidor con TypeScript estricto (`astro check`) ya no falla con TS7016 al importarlo (#212).",
      "Correcciones sin cambio de API: `Progress` refleja el porcentaje real (#206), `AnimatedNumber` no se queda en 0 bajo StrictMode (#180), `Field` no desalinea el control cuando el campo vecino tiene descripción (#178), y `PricingTable`/`PricingPlans` no recortan ni desbordan en móvil (#218).",
    ],
  },
  {
    version: "1.5.0",
    channel: "maintenance",
    publishedAt: "2026-09-16",
    migration: [
      "Todo es aditivo: subir no requiere cambios de código.",
      "Portal del desarrollador: armá las guías de tu servicio con `DocsLayout` (menú, tabla de contenidos, anterior/siguiente) y renderizá tu MDX dentro de `DocsProse`. Para avisos usá `Alert` con `role=\"note\"`, y para ejemplos con pestañas por lenguaje, `CodeBlock`. La estructura `/developers/` ya armada está en `piensa-web-starter`: tu repo solo escribe la prosa en `web/src/content/docs/`.",
    ],
  },
  {
    version: "1.4.0",
    channel: "maintenance",
    publishedAt: "2026-09-16",
    migration: [
      "Todo es aditivo: subir no requiere cambios de código. Lo que sigue es lo que podés adoptar en tu web pública.",
      "Web pública (landing, precios, contacto): en vez de secciones a mano, armala con las piezas de marketing. `PublicHeader` (ahora con `actions`, `mobileLayout`, `signature` y `labels`), `Hero` y `PageHero`, `Section` + `SectionHeading` + `FeatureGrid`, `StatRow`, `ProcessSteps`, `Checklist`, `SplitSection`, `CtaBanner`, `ContactSection`, `ContactForm`, `PricingPlans`/`PricingTable`, `ProductCatalog` y `PublicFooter`. Todas se renderizan en el servidor (Astro, prerenderizado) y reciben los textos por props o `labels`, así que sirven en inglés y en español.",
      "Si montabas `UiProvider` solo después de hidratar para esquivar el error «Missing getServerSnapshot» (#183), quitá el rodeo: ya se renderiza en el servidor.",
      "Firma «<Producto> by Piensa IT»: si la armabas pasando un componente como `brandName` o escondiendo el logo con una clase interna, cambialo por `<PublicHeader brandName=\"Deliver\" signature />` (y lo mismo en `PublicFooter`). El isotipo viene incluido.",
      "Tema claro/oscuro/sistema: si tenés un selector propio, cambialo por `ThemeToggle` y agregá `<ThemeScript />` en el `<head>` (o `themeScript()` en `index.html`) con la misma `storageKey`, para que la página no parpadee al cargar.",
      "Idioma: `LanguageSwitcher` con un enlace por idioma (`href` a la misma página en el otro idioma); usá `onChange` para guardar la elección.",
      "`PublicFooter`: el logo ahora es decorativo (`alt=\"\"`), porque el nombre ya se lee al lado. Si una prueba tuya buscaba la imagen por su texto alternativo, buscá el nombre en texto.",
      "Diagramas de procesos: `ProcessMap` y `C4Diagram` se importan de `@piensa-it/ui-library/diagramas` y necesitan instalar `@xyflow/react` y `elkjs` en tu aplicación. Quien no los importa no descarga nada nuevo.",
    ],
  },
  {
    version: "1.3.0",
    channel: "maintenance",
    publishedAt: "2026-09-13",
    migration: [
      "Todo es aditivo: subir no requiere cambios de código.",
      "Selectores de registros en listas grandes: si en un formulario elegís un cliente, un ítem o un proveedor con `Select` (hay que hacer scroll) o con `AutoComplete` (guarda el texto, no el registro), cambialo por `SearchSelect`. Cada opción es `{ value, label, description }` —en `description` poné el NIT o el SKU, que distingue homónimos y también se busca—, y `onChange(id, opcion)` te entrega el identificador y la opción completa. Con pocos miles de registros ya cargados alcanza con pasar `options`: filtra solo, sin distinguir tildes. Con más, o si no están en memoria, pasale `onSearch` —recibe el texto con 300 ms de retardo, así que no le pongas un debounce propio encima—, hacé vos la consulta y devolvela en `options` con `loading` mientras llega. Al editar un documento guardado, pasá `selectedOption` para que el campo sepa qué nombre mostrar antes de cualquier búsqueda.",
    ],
  },
  {
    version: "1.2.0",
    channel: "maintenance",
    publishedAt: "2026-09-12",
    migration: [
      "Todo es aditivo: subir no requiere cambios de código, salvo un caso de dependencias (el último punto). Lo que sigue es lo que podés adoptar o retirar de tu aplicación.",
      "Campos numéricos con separadores: si tenés un input de dinero o cantidades formateado a mano (máscaras propias, `react-number-format`, `toLocaleString` en el `onChange`), reemplazalo por `NumberInput`. Para dinero: `<NumberInput value={monto} onChange={setMonto} currency=\"COP\" locale=\"es-CO\" hideControls />`. Para una cantidad entera: `formatOptions={{ maximumFractionDigits: 0 }}` sin `currency`. Los separadores aparecen mientras se escribe, y `onChange` te entrega un `number` (o `undefined` si el campo queda vacío), nunca el texto formateado: guardá ese número tal cual, sin parsear nada. Si preferís que formatee solo al salir del campo, `mask={false}`.",
      "Pantalla de entrada: `AuthLayout`, `LoginForm` y `PasswordInput` reemplazan la pantalla de login que cada aplicación se escribía; `PasswordResetForm` y `OtpForm` cubren la recuperación y el segundo factor, sobre el control general `PinInput`. Ninguno trae lógica de autenticación: el envío, el paso (`step`) y la cuenta atrás del reenvío (`resendAvailableIn`) los manda tu aplicación. Para la sesión caducada no hay componente nuevo: `LoginForm` dentro de un `Dialog`.",
      "Buscadores y navegación: `SearchInput` avisa con retardo (300 ms, `delay`), así que si tenías un debounce propio encima, quitalo o pasale `delay={0}`. `Breadcrumb` recibe `items` y tu `linkComponent`, igual que `PublicHeader`.",
      "Dependencias: la librería ya no instala `framer-motion`. Si tu aplicación la importa por su cuenta sin tenerla en su propio `package.json` —funcionaba porque llegaba de rebote—, agregala (`npm i framer-motion`) antes de subir, o el build fallará por un import no resuelto.",
    ],
  },
  {
    version: "1.1.0",
    channel: "maintenance",
    publishedAt: "2026-09-09",
    migration: [
      "Todo es aditivo: subir no requiere cambios. Lo que sigue es lo que podés adoptar o retirar de tu aplicación.",
      "Acciones masivas: si tenés pantallas donde se opera sobre varios registros a la vez, pasale `selectable` a la `DataTable`, `getRowId` con tu identificador, y `selectionActions` con los botones. Recibís las filas completas, no ids. Sin `selectable` la tabla se comporta igual que antes. Ojo con una decisión que conviene entender antes de usarla: la casilla de cabecera marca **la página**, no todo lo filtrado, y ofrece extender aparte — es lo que evita borrar tres mil registros creyendo que eran diez. Y la selección sobrevive al filtro, así que el contador avisa cuando parte de lo marcado queda fuera de la vista.",
      "En una tabla jerárquica, marcar un padre marca su rama y un padre a medias sale indeterminado. Si armaste tu propia casilla de «seleccionar todo» con `Checkbox`, ahora podés pasarle `checked=\"indeterminate\"` en vez de simularlo.",
      "Accesibilidad, sin que hagas nada: los avisos ya no quedan ocultos al lector de pantalla cuando se lanzan desde un diálogo, y las muestras de color del `AvatarPicker` se anuncian con su nombre en vez de con su código HSL. Si pasás `colors` propios, pasá también `colorLabels` para que los tuyos tengan nombre; sin ellos se anuncian por posición, nunca en HSL.",
      "Si tus stories montaban su propio `AlertDialogHost` o `Toaster` además del de `UiProvider`, quitalos: se pintaba todo dos veces. Nos pasaba a nosotros en la documentación publicada.",
      "El color elegido del `AvatarPicker` se marca ahora con un visto y no con un anillo, que era la geometría del foco. Si lo parcheaste, quitá el parche.",
    ],
  },
  {
    version: "1.0.0",
    channel: "maintenance",
    publishedAt: "2026-09-09",
    migration: [
      "Esta versión ROMPE, a propósito y por última vez sin costar una mayor (ver DESIGN_SYSTEM.md > \"Compatibilidad\"): son las tres correcciones que había que hacer antes de prometer estabilidad. Los tres pasos son independientes entre sí — aplicalos en el orden que prefieras.",
      "Nombres de props (#62): `Slider.onValueChange` y `RadioGroup.onValueChange` pasan a llamarse `onChange`. La regla que decide para cualquier control, propio o de la librería: ¿el valor es un booleano de sí/no? → `checked`/`onCheckedChange` (Checkbox, Switch, sin cambios). ¿Es una selección de un conjunto? → `value`/`onChange` (RadioGroup, Slider, Select, MultiSelect, DatePicker, AutoComplete — los últimos cuatro ya usaban `onChange`, sin cambios). `Tabs` NO cambia pese a usar `onValueChange`: no es un control de formulario sino navegación, su valor no es un dato del modelo. Para migrar mecánicamente: `node node_modules/@piensa-it/ui-library/scripts/codemod-props-control.mjs --dry \"src/**/*.tsx\"` para ver qué tocaría, y sin `--dry` para aplicarlo. Es consciente de la etiqueta JSX: solo toca `onValueChange` dentro de un `<Slider ...>` o `<RadioGroup ...>`, así que no le hace nada a tus `Tabs`, `Accordion` ni a un handler propio que se llame igual por coincidencia. Revisá igual el diff antes de commitear. Límite del codemod: solo reescribe la etiqueta JSX literal `<Slider` / `<RadioGroup`; si envolviste alguno de los dos en tu propio componente, o le pasás las props por spread (`<Slider {...props} />`), no lo va a encontrar — revisá esos casos a mano.",
      "Estado del menú lateral (#94): `SidebarState.closedGroups` pasa a `groupPreferences`. Antes era un array con los grupos cerrados; ahora es un mapa `id -> boolean`, porque el array no distinguía «cerrado a propósito» de «nunca tocado», y por eso un `SidebarNavGroup` con `defaultOpen={false}` no se podía abrir nunca. Solo te afecta si leés `useSidebar()` directamente o construís un `SidebarState` a mano: `closedGroups: [\"reportes\"]` pasa a `groupPreferences: { reportes: false }`. Lo que ya esté guardado en `localStorage` bajo tu `storageKey` se migra solo: se leen los dos formatos y la primera vez que alguien pliegue o despliegue un grupo se reescribe en el nuevo. Nadie pierde sus preferencias.",
      "`Layout` se retira (#54): sale del barrel junto con `LayoutProps`. Sustituilo por `AppShell` — resolvía lo mismo con menos, y mantenerlos a los dos vivos era la fuente de confusión que motivó el retiro. `AppShell` pide `sidebar` (un `SidebarNav`) además de `brand`; si tu `Layout` no tenía menú lateral, envolvé tu contenido en un `SidebarNav` mínimo con un solo `SidebarNavItem`, o si de verdad no querés menú, armá tu propio header con `div`/`header` — la librería ya no ofrece un armazón sin menú. Ver el Quick start del README o Storybook > `Layout/AppShell` para un ejemplo completo, incluida la barra superior, el plegado recordado por dispositivo y las formas (`docked`, `floating`, `rail`, `framed`, `rail-panel`).",
      "Alias de `Button` retirados: `variant=\"default\"` → `variant=\"solid\"`, `variant=\"secondary\"` → `variant=\"subtle\"`, `variant=\"ghost\"` → `variant=\"plain\"`, `size=\"default\"` → `size=\"md\"`. Buscá esos cuatro strings en tu código — `grep -rn 'variant=\"default\"\\|variant=\"secondary\"\\|variant=\"ghost\"\\|size=\"default\"' src` — y sustituilos uno a uno; no hay codemod para este paso porque los mismos strings literales (`\"default\"`, `\"secondary\"`) también los usan `Badge` y otros componentes con su propio significado, y un reemplazo automático sin distinguir el componente los rompería en silencio. El aspecto visual no cambia: cada alias apuntaba a la misma clase que su reemplazo.",
      "Si mantenías tu propia tabla de naming como referencia, hay una nueva regla escrita para que decida sola, sin mirar al componente hermano — está en DESIGN_SYSTEM.md > \"APIs predecibles\".",
    ],
  },
  {
    version: "0.13.0",
    channel: "maintenance",
    publishedAt: "2026-09-09",
    migration: [
      "Todo es aditivo: subir no requiere cambios. Nada de lo que usaba la 0.12.0 cambia de comportamiento, incluida la jerarquía de N niveles.",
      "Retirá también, si mantenías tu propia tabla: filas que abren un panel llevan `onRowClick` —el componente ya ignora los clics nacidos en un botón, un enlace, un ítem de menú portado o el chevron del árbol—; el detalle desplegable bajo la fila lleva `renderExpanded` (con `getRowId`, o la fila abierta se identifica por posición y salta de registro al reordenar) y convive con la jerarquía: una fila del árbol puede tener detalle además de hijas. Columnas que se ordenan por un valor calculado —una etiqueta traducida, dos campos concatenados, un booleano como número, incluso dentro de un árbol— usan `accessor` en vez de `field`; declarar los dos a la vez es error de compilación.",
      "`preferencesKey` ahora recuerda cuatro cosas —columnas visibles, expansión, tamaño de página y orden— bajo `ui-table:<clave>:prefs`. Las claves anteriores (`:columns`, `:expanded`) se siguen leyendo y NO se borran, así que nadie pierde lo suyo. Si construís `preferencesKey` con algo variable —la empresa activa, el módulo, una pestaña—, pasá `key={preferencesKey}` al `DataTable`: la tabla lee las preferencias una sola vez al montar, y sin remontarla escribiría las de la clave vieja sobre la nueva.",
      "Si tus pruebas localizan el buscador de una tabla por su nombre accesible, pasá `searchLabel`: por defecto todas las tablas se llaman «Buscar en la tabla».",
      "Si encabezabas la tabla con un `<h3>` propio, pasá `title` con `titleAs=\"h3\"` y retirá el tuyo: el componente ya pinta la tarjeta y su cabecera.",
    ],
  },
  {
    version: "0.12.0",
    channel: "maintenance",
    publishedAt: "2026-09-09",
    migration: [
      "Todo es aditivo: subir no requiere cambios. Una `DataTable` sin `getSubRows` se comporta exactamente igual que en 0.11.0, y nada de esto cambia lo que ya usaba la jerarquía.",
      "Tablas jerárquicas: si tenés una tabla de árbol escrita a mano, ya podés retirarla. Pasá `getSubRows` —el interruptor del modo jerárquico—, `getRowId` con el identificador de tus filas, y marcá con `tree` la columna que lleva la sangría y el control de expandir. El resto de columnas se declaran igual que siempre.",
      "Si tus datos vienen planos con `parentId` —lo que sale de una consulta SQL— usá `buildTree(rows, { id, parentId })`, que exporta la librería. No admitimos las dos formas a propósito: una sola entrada en el componente y la conversión probada aparte, incluidos los datos sucios (huérfanas se muestran como raíces, los ciclos se cortan, los ids repetidos descartan la segunda aparición).",
      "Buscar, ordenar y paginar ya funcionan sobre el árbol sin que hagas nada: la búsqueda deja visibles a los ancestros de lo encontrado, ordenar reordena entre hermanos sin aplanar, y paginar reparte por raíz, así que una familia nunca queda partida entre dos páginas. Ojo con esto último: el paginador cuenta raíces, no filas, así que «5 por página» puede pintar bastantes más filas.",
      "`defaultExpandedDepth` fija qué niveles arrancan abiertos; con `preferencesKey` la expansión se recuerda por dispositivo, junto a las columnas. Si querés llevar tú el estado, pasá `expanded` y `onExpandedChange`.",
      "Accesibilidad: cada fila anota `aria-expanded`, `aria-level`, `aria-posinset` y `aria-setsize`. NO es un `treegrid` completo —no hay navegación de rejilla con flechas—, así que no lo anuncies como tal ni construyas encima asumiéndolo.",
      "`getRowId` es nuevo y sirve también en tablas planas: sin él TanStack identifica las filas por índice, y los índices se reasignan al ordenar o filtrar.",
    ],
  },
  {
    version: "0.11.0",
    channel: "maintenance",
    publishedAt: "2026-09-08",
    migration: [
      "Todo es aditivo: subir no requiere cambios. `ProfileForm` sigue en vertical, exactamente como en 0.10.0.",
      "Ancho de la pantalla de ajustes: NO ensanches su `PageContainer` para llenar la ventana. `default` es el correcto, y el tope nuevo de `Field` ya evita que un campo se estire. Reservá `wide` para cuando alguna sección traiga una tabla o una rejilla que de verdad aproveche el ancho.",
      "Disposición horizontal, opcional: si la querés en el perfil —rótulo y ayuda a la izquierda, control acotado a la derecha—, pasá `orientation=\"horizontal\"` **junto con** `descriptions`. Sin las descripciones no la actives: la columna izquierda se queda con solo el rótulo y el bloque se ve descuadrado, como un fallo de alineación. Los textos son tuyos; la librería no los inventa.",
      "Controles compuestos: si armaste una fila propia con `Field` envolviendo algo que no es un único control enfocable —un `AvatarPicker`, un grupo de radios a mano—, pasale `compositeControl`. Sin él, su `<label for>` apunta a un elemento que no existe: al pulsarlo no pasa nada y no hay asociación accesible.",
      "Si parcheaste la fila del avatar de `ProfileForm` porque el rótulo salía encima en vez de al lado, quitá el parche: era un defecto nuestro y está corregido.",
    ],
  },
  {
    version: "0.10.0",
    channel: "maintenance",
    publishedAt: "2026-09-08",
    migration: [
      "Todo es aditivo: subir no requiere cambios. Lo que sigue es cómo adoptar la pantalla estándar de perfil y configuración.",
      "Perfil y configuración: sustituí el armazón de tus dos pantallas por `SettingsPage`, dentro de tu `PageContainer`. Va `title`, `description` y `sections`; cada sección lleva `id` y `content`. Los `id` conocidos —`account`, `appearance`, `security`, `notifications`— ya traen rótulo e icono, así que no les pases `label`; una sección propia tuya sí necesita el suyo.",
      "Guardado: dale a cada sección `onSave`, `dirty` y `saving` y `SettingsPage` le pinta el pie con Guardar y Cancelar. Una sección sin `onSave` no lleva pie. El guardado es por sección, no global: cada una resuelve su error por su cuenta. Ojo, sin `dirty` el botón nunca se habilita.",
      "Cambios sin guardar: con `dirty` puesto, cambiar de pestaña pide confirmación sola (`guardUnsaved`, activo de fábrica) y reutiliza `confirmAlert`, así que necesitás `UiProvider` montado. Cubre solo el cambio de pestaña: si querés proteger también la salida de la pantalla, eso sigue siendo tuyo —tu router o `beforeunload`—.",
      "Datos de la persona: sustituí tu formulario de perfil por `ProfileForm` como contenido de la sección `account`. Trae avatar, nombre, correo, teléfono y cargo; lo tuyo —documento, sede, contraseña— entra por `children` y hereda la rejilla, con `span=\"full\"` si lo querés a lo ancho. Guardá `avatarFile` solo cuando venga: aparece nada más cuando el cambio fue subir o quitar la foto.",
      "Apariencia: no estrena componente. Poné tu `AppearanceSettings` de siempre como contenido de la sección `appearance` y ganás su rótulo, su icono y su sitio.",
      "Sección atada a la URL: si querés que la pestaña abierta viva en la ruta, pasá `section` y `onSectionChange`. Sin ellas `SettingsPage` la lleva sola.",
      "Pestañas: el indicador de la pestaña activa no se pintaba y ahora sí. Si parcheaste eso en tu aplicación, quitá el parche.",
    ],
  },
  {
    version: "0.9.0",
    channel: "maintenance",
    publishedAt: "2026-09-07",
    migration: [
      "Todo es aditivo: subir no requiere cambios. Lo que sigue es cómo adoptar el armazón estándar.",
      "Barra superior: a la izquierda `ScreenSearch` (las pantallas en `groups`, `onSelect` navega con tu router; Ctrl K); a la derecha solo `NotificationsMenu` (tus avisos en `items`) y `UserMenu`. Periodo, buscadores de datos y botones de crear bajan al `PageHeader` de su pantalla.",
      "Cabecera del menú: sustituí `SidebarBrand` por `SidebarIdentity` en `brand`: `system` (nombre y logo), `company` con caption «Compañía», tus opciones y el `badge` de entorno por compañía, y `module` solo si tenés módulos. La empresa se cambia ahí y en ningún otro sitio; la persona vive en `UserMenu`.",
      "Menú: agrupá los enlaces en `SidebarNavGroup` con `collapsible` y `groupId`, y pasá `storageKey` al `AppShell` para que se recuerde.",
      "Forma y color: elegí `layout` en `AppShell` (docked, floating, rail, framed o rail-panel), `sidebarTone` si querés el menú claro, y `data-ui-look` (classic, soft, deep, flat) y `data-ui-palette` (ocho, con cyan y sun) en tu raíz. Si ya tenés `AppearanceSettings`, añadí `look` a `sections`.",
      "Indicadores: dale a cada `Stat` un `icon` del catálogo y un `tone` solo cuando la cifra sea noticia. No pongas botón de ocultar: si una pantalla los muestra lo decide tu configuración técnica.",
      "Tablas: usá la `DataTable` de la librería sin envolverla en `Card` ni en un `div` con borde; columnas numéricas con `align=\"right\"`; badges de estado con las variantes de `Badge`, sin grises crudos.",
      "Paletas: Océano, Esmeralda y Ámbar se oscurecen 4–5 puntos en claro para cumplir AA; si usás una de las tres, tus botones salen un pelo más oscuros. Nada que hacer.",
    ],
  },
  {
    version: "0.8.0",
    channel: "maintenance",
    publishedAt: "2026-09-06",
    migration: [
      "Todo es aditivo: subir no requiere cambios. Lo que sigue es lo que podés retirar de tu aplicación.",
      "Menú de usuario: sustituí tu desplegable de la barra superior por `UserMenu` con `onProfile`, `onSettings`, `onSignOut` y, si querés confirmación, `confirmSignOut`. Va en el `topbar` de `AppShell`.",
      "Perfil: sustituí tu selector de color del avatar por `AvatarPicker`; entrega la foto como `File` y el color en `H S% L%`. Nombre, correo y contraseña siguen siendo tuyos, con `Field`, `Input` y `FormGrid`.",
      "Apariencia: sustituí tu tarjeta de apariencia por `AppearanceSettings`; guardá el objeto que entrega y aplicá `.dark`, `data-ui-palette`, `data-ui-font` y `<UiProvider density>` en tu raíz. Si tu paleta era propia, pasala en `palettes` como `{ id, label, primary }`.",
    ],
  },
  {
    version: "0.7.3",
    channel: "maintenance",
    publishedAt: "2026-09-06",
    migration: [
      "Tema oscuro: el menú lateral baja al nivel `surface` y el grafito pierde el tinte azul. Nada que hacer, salvo que redefinas `--sidebar-*` bajo tu propio `[data-sidebar]`: entonces añade también la versión `.dark`, o heredarás la nuestra.",
    ],
  },
  {
    version: "0.7.2",
    channel: "maintenance",
    publishedAt: "2026-09-06",
    migration: [
      "Iconos: los once que faltaban ya están en el catálogo (`EuroIcon`, `PoundSterlingIcon`, `HotelIcon`, `UserCogIcon`, `ArrowLeftRightIcon`, `ArrowDownLeftIcon`, `FlagIcon`, `PlugIcon`, `ScrollTextIcon`, `ToggleLeftIcon`, `ToggleRightIcon`). Retirá los sustitutos marcados `TODO(app-ui#90)` e importalos de la librería.",
      "`PageContainer`/`Stagger`: un bloque que no pinta nada ya no deja hueco. Retirá la regla `[data-ui-stagger] > [data-ui-stagger-item]:empty { display: none }` marcada `TODO(app-ui#91)` de tu CSS: la trae la librería.",
    ],
  },
  {
    version: "0.7.1",
    channel: "maintenance",
    publishedAt: "2026-09-04",
    migration: [
      "Solo entran 41 iconos al catálogo (docs/ICONS.md). Nada que migrar: si tu app los pedía desde lucide, ya podés importarlos de la librería y retirar lucide-react.",
    ],
  },
  {
    version: "0.7.0",
    channel: "maintenance",
    publishedAt: "2026-09-04",
    migration: [
      "Todo lo de esta versión es aditivo salvo una cosa: `AppVersion` muestra ahora solo la versión de la aplicación. Si en una pantalla de ayuda querés también la de la librería y la fecha de compilación, pasale `details`.",
      "Selector de empresa: sustituí el bloque de marca duplicado por `SidebarBrand` con `onSelect`, y la ventana propia por `AppSwitcher` con `details` y `confirm`. Pasá `onSelect` en `undefined` cuando haya una sola empresa.",
      "Selector de módulos: sustituí la ventana propia por `AppSwitcher` con `groups`, `recent` y `hint`. Las pruebas que localizaban `menuitem` pasan a `option`, y una opción reciente sale dos veces: desambiguá con `.first()`.",
      "Tarjetas de indicadores: retirá el `KpiCard` propio y pasá sus usos a `Stat` con `tone`. La regla entre `warning` y `negative` es el plazo, no la gravedad.",
      "Selector de color del tema: si tu paleta movía `--accent`, dejá de hacerlo, y si no movía `--ring`, empezá. Mejor: construila con `createPalette({ primary })`, que solo admite los siete tokens tematizables. Con tema oscuro, escribila en una regla con `paletteDeclarations`.",
    ],
  },
  {
    version: "0.6.0",
    channel: "maintenance",
    publishedAt: "2026-09-04",
    migration: [
      "Renombra las clases del espaciado con el codemod que trae el paquete: `node node_modules/@piensa-it/ui-library/scripts/codemod-espaciado.mjs \"src/**/*.{ts,tsx,css}\"`. Pasa `--dry` antes para ver qué tocaría. `p-md` pasa a `p-ui-md`, `gap-sm` a `gap-ui-sm`; los nombres por rol (`p-inset`, `space-y-stack`, `gap-field`) no cambian.",
      "IMPORTANTE, y es lo que arregla esta versión: `max-w-xs` … `max-w-2xl` vuelven a valer lo de Tailwind. Si en la 0.5.0 los sustituiste por medidas literales (`max-w-[42rem]`) o por las utilidades `panel-*`, ya puedes devolverlos a su nombre. `w-*`, `min-w-*` y `basis-*` con esos mismos nombres también vuelven.",
      "Las utilidades `panel-xs` … `panel-2xl` desaparecen: existían solo para sortear ese choque de nombres. Usa `max-w-*`.",
      "Si sacaste tu bloque `.dark` de `@layer base` para que ganara al nuestro, devuélvelo a su sitio: el nuestro ya vive en `base` y el tuyo, importado después, gana por orden dentro de la misma capa.",
    ],
  },
  {
    version: "0.5.0",
    channel: "maintenance",
    publishedAt: "2026-09-04",
    migration: [
      "Tailwind 4: si tu aplicación extiende nuestro preset, sustituye `@tailwind base/components/utilities` por `@import \"tailwindcss\";` más `@config \"./tailwind.config.js\";`, y cambia `postcss.config.js` a `@tailwindcss/postcss`. El preset en sí no cambia.",
      "Tailwind 4: quita `autoprefixer` de tus dependencias, que v4 lo trae incorporado.",
      "Tailwind 4: sustituye `outline-none` por `outline-hidden` en tu código. En v4 `outline-none` quita el contorno de verdad, y con él la pista del modo de alto contraste.",
      "Tailwind 4, IMPORTANTE: si usas `max-w-sm|md|lg|xl|2xl`, revísalos. Nuestra escala de espaciado usa esos mismos nombres y en v4 gana sobre los anchos máximos, así que `max-w-lg` pasa a valer 1,5 rem en vez de 32 rem. Usa un valor explícito o las utilidades `panel-*`.",
      "Tailwind 4: si dependías de `button { cursor: pointer }` del reset, ya no viene; la librería lo devuelve para sus propios componentes, pero tu código puede necesitarlo.",
      "React 19: no hay nada que hacer. `peerDependencies` admite 18 y 19, así que puedes quedarte donde estás y subir cuando quieras.",
      "Los botones de icono recuperan su ancho: si parcheaste `w-control-*` en tu aplicación, quita el parche.",
      "Si parcheaste la tipografía o la posición del menú lateral, o el ancho de la marca al plegar, quita esos parches también.",
    ],
  },
  {
    version: "0.4.2",
    channel: "maintenance",
    publishedAt: "2026-09-03",
    migration: [
      "Nada obligatorio: 0.4.2 son correcciones de presentación.",
      "Si tienes pantallas que comparten componente entre rutas, pásale `animateKey={pathname}` a `PageContainer` para que la entrada se repita en todas y no solo en algunas.",
    ],
  },
  {
    version: "0.4.1",
    channel: "maintenance",
    publishedAt: "2026-09-03",
    migration: [
      "Nada obligatorio: 0.4.1 son correcciones. Si parcheaste alguna de estas cosas en tu aplicación, ya puedes quitar el parche.",
      "Quita cualquier regla propia que forzara el tamaño de letra del menú lateral: `cn` ya no descarta la clase de tamaño al combinarla con un color.",
      "Quita la regla que fijaba el menú lateral al desplazar: `AppShell` lo trae fijo y del alto de la ventana.",
      "Quita el envoltorio de `Column` que abría el tipo de `field`: una columna sin campo se declara ahora con `id` y `body`.",
      "Si usas `asChild` en `SidebarNavItem`, envuelve la etiqueta en un elemento (`<NavLink to=\"/x\"><span>Inicio</span></NavLink>`) para que se pueda ocultar al plegar el menú.",
      "El distintivo de entorno ya no va en versales. Pasa `uppercase: true` si lo prefieres como estaba.",
    ],
  },
  {
    version: "0.4.0",
    channel: "maintenance",
    publishedAt: "2026-09-03",
    migration: [
      "Todo lo de esta versión es aditivo: subir desde 0.3.0 no requiere cambios.",
      "Sustituye `className=\"text-right tabular-nums\"` en columnas de cifras por `align=\"right\"`, que lo trae incluido.",
      "Sustituye las tarjetas de indicadores hechas a mano por `Stat` y `StatGroup`; deja de usar un encabezado para la cifra.",
      "Sustituye `grid gap-… sm:grid-cols-2` en formularios por `FormGrid`, y `className=\"sm:col-span-2\"` en un campo por `span=\"full\"`.",
      "Un `Select` dentro de una barra de herramientas ya no necesita un contenedor de ancho fijo: usa `width=\"auto\"`.",
      "Anota el tipo de la fila en las columnas (`<Column<Movimiento> field=\"valor\" />`) para que un campo mal escrito falle al compilar.",
    ],
  },
  {
    version: "0.3.0",
    channel: "maintenance",
    publishedAt: "2026-09-03",
    migration: [
      "El fondo de la página deja de ser blanco: `--background` pasa a ser el nivel `ground` (un gris muy claro) y `--card` el nivel `raised`. Si tu aplicación bajaba el fondo por su cuenta, quita ese parche.",
      "Si un componente propio usa `bg-background` esperando blanco, cámbialo a `bg-raised`. `bg-background` sigue existiendo, pero ahora es el fondo de la página.",
      "Los tokens `--muted`, `--secondary`, `--border` e `--input` bajaron de luminosidad para seguir leyéndose sobre el fondo nuevo. Si los redefines en tu marca, revísalos contra `ground`.",
      "El menú lateral, el selector de empresa y la línea de versión ahora los trae la librería: sustituye tu armazón por `AppShell`, `SidebarBrand` y `AppVersion`, y borra los tuyos.",
      "El espaciado tiene escala publicada. Sustituye los números sueltos (`p-6`, `gap-4`) por los nombres de rol (`p-inset`, `space-y-stack`, `gap-field`) en los componentes que envuelvan a los de la librería.",
      "La densidad se elige una vez con `<UiProvider density>` en vez de por componente.",
      "Quita la dependencia directa de `lucide-react` e importa los iconos desde la librería. La tabla de equivalencias está en `docs/ICONS.md`.",
      "Las fuentes salieron de `styles.css`: si usas alguno de los presets tipográficos, añade `import \"@piensa-it/ui-library/fonts.css\"`. Si usas tu propia tipografía, no hagas nada y te ahorras 180 KB.",
      "Si extiendes el preset de Tailwind, `content` ahora lo exporta el propio preset: `content: [...uiLibraryContent, \"./src/**/*.{ts,tsx}\"]`.",
    ],
  },
  {
    version: "0.2.1",
    channel: "maintenance",
    publishedAt: "2026-09-03",
    migration: [
      "El paginador de `DataTable` pasa a ser automático: desaparece cuando las filas caben en una página. Pasa `paginator` explícito para conservar el comportamiento anterior.",
      "`toast.success` dura 4 segundos en vez de 2, y el resto 4 en vez de 5.",
      "`Dialog` y `Sheet` dejan de cerrarse por cascada de capas y por foco fuera. Si dependías de ese cierre, ciérralos desde tu propio estado.",
    ],
  },
  {
    version: "0.1.0",
    channel: "maintenance",
    publishedAt: "2026-07-31",
    migration: [],
  },
];

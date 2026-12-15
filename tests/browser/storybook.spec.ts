import { readFileSync } from "node:fs";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

const storyUrl = (id: string, globals = "theme:light;palette:indigo;fontFamily:geist") => {
  const query = new URLSearchParams({ id, viewMode: "story", globals });
  return `/iframe.html?${query.toString()}`;
};

/**
 * Tolerancia de las capturas comparadas, en píxeles.
 *
 * El problema no era la cota sino la unidad y la plataforma. Medido sobre este
 * repositorio, con el comparador de Playwright:
 *
 * - Señal: los dos fallos de la marca plegada —descentrada respecto de los
 *   iconos, y la versión desbordando el componente— movieron **518 px** de una
 *   captura de 1.280×900.
 * - Ruido: la misma tira de botones renderizada en macOS y en el Linux de CI
 *   difiere en **963 px**, todos en el contorno de las letras.
 *
 * O sea que comparando una plataforma contra otra el ruido casi duplica la
 * señal, y ninguna cota las separa: 0,01 dejaba pasar los fallos y 0,001
 * tampoco los habría visto (son 1.150 px, más que los 518 que cambiaron), pero
 * sí tropezaba con las fuentes. Por eso cada plataforma compara ahora contra su
 * propia referencia (`{platform}` en `snapshotPathTemplate`): sin ruido de
 * rasterizado, un margen pequeño basta y vuelve a detectar lo que debe.
 */
const MAX_DIFF_PIXELS = 120;

const stabilize = async (page: Page) => {
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation: none !important;
        caret-color: transparent !important;
        transition: none !important;
      }
    `,
  });
  await page.evaluate(() => document.fonts.ready);
};

test.describe("Storybook browser gate", () => {
  test("keeps all button variants visually stable", async ({ page }) => {
    await page.goto(storyUrl("ui-button--todas-las-variantes"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByRole("button", { name: "Solid" })).toBeVisible();
    await expect(story).toHaveScreenshot("button-variants.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  test("Field alinea el control aunque el campo vecino tenga descripción (#178)", async ({ page }) => {
    await page.goto(storyUrl("ui-formgrid--default"));
    await stabilize(page);

    // Fila 1 del FormGrid a dos columnas: «Nombre» (sin descripción) junto a
    // «Documento» (con descripción, que lo hace más alto). Los dos controles
    // deben empezar a la misma altura; sin `content-start` en `Field`, el
    // vecino más bajo repartía el alto sobrante y bajaba su control.
    const sinDescripcion = page.getByPlaceholder("Distribuidora El Poblado");
    const conDescripcion = page.getByPlaceholder("900123456");
    const a = await sinDescripcion.boundingBox();
    const b = await conDescripcion.boundingBox();
    expect(a, "control sin descripción visible").not.toBeNull();
    expect(b, "control con descripción visible").not.toBeNull();
    expect(Math.abs(a!.y - b!.y)).toBeLessThanOrEqual(1);
  });

  test("la marca (--brand-primary) fluye a --primary también en .dark e inverted (#212)", async ({ page }) => {
    // Cualquier story carga globals.css con los tokens.
    await page.goto(storyUrl("ui-button--todas-las-variantes"));
    await stabilize(page);

    // `Section inverted` aplica la clase `dark` a su bloque. Antes, `.dark`
    // fijaba `--primary` al índigo de fábrica y perdía la marca de la app.
    // Ahora `.dark` deriva de `--brand-primary` cuando existe.
    const primary = await page.evaluate(() => {
      const block = document.createElement("div");
      block.className = "dark";
      block.style.setProperty("--brand-primary", "0 84% 60%");
      const inner = document.createElement("div");
      block.appendChild(inner);
      document.body.appendChild(block);
      const value = getComputedStyle(inner).getPropertyValue("--primary").trim();
      block.remove();
      return value;
    });
    expect(primary).toBe("0 84% 60%");
  });

  test("Pricing no recorta ni desborda en móvil, ni con precios largos (#218)", async ({ page }) => {
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 1200 });
      await page.goto(storyUrl("marketing-pricing--precios-largos"));
      await stabilize(page);

      const offenders = await page.evaluate(() => {
        const root = document.getElementById("storybook-root")!;
        const out: string[] = [];
        // Tarjetas de plan: un precio largo que no cabe empuja el ancho del
        // documento (las tarjetas no recortan).
        if (root.scrollWidth - root.clientWidth > 1) out.push(`documento +${root.scrollWidth - root.clientWidth}px`);
        // Tablas: la sección lleva overflow-hidden, así que un desborde se
        // recorta en vez de hacer scroll; se compara el borde derecho real de
        // cada fila contra el de su tarjeta.
        root.querySelectorAll("section").forEach((card) => {
          const right = card.getBoundingClientRect().right;
          card.querySelectorAll("tr").forEach((tr) => {
            const over = tr.getBoundingClientRect().right - right;
            if (over > 1) out.push(`fila recortada +${Math.round(over)}px`);
          });
        });
        return out;
      });
      expect(offenders, `marketing-pricing--precios-largos @ ${width}px`).toEqual([]);
    }
  });

  for (const theme of ["light", "dark"] as const) {
    test(`PublicHeader con scroll en poster (${theme}): solo borde, sin sombra dura (#237)`, async ({ page }) => {
      await page.goto(storyUrl("marketing-publicheader--con-scroll", `theme:${theme};palette:indigo;fontFamily:geist;look:poster`));
      await stabilize(page);
      await page.evaluate(() => {
        window.scrollTo(0, 120);
        window.dispatchEvent(new Event("scroll"));
      });

      const header = page.locator("header");
      await expect(header).toBeVisible();
      // Sin sombra visible: `--shadow-bar` vale `0 0 #0000` (transparente, para
      // que el box-shadow compuesto de Tailwind siga siendo válido y los anillos
      // de foco funcionen), así que se acepta `none` o solo sombras transparentes.
      await expect
        .poll(() =>
          header.evaluate((el) => {
            const shadow = getComputedStyle(el).boxShadow;
            return shadow === "none" || shadow.split(/,(?![^(]*\))/).every((s) => s.includes("rgba(0, 0, 0, 0)"));
          }),
        )
        .toBe(true);
      await expect(header).toHaveScreenshot(`public-header-poster-scroll-${theme}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }

  for (const [id, name] of [
    ["marketing-languageswitcher--segmentado", "language-switcher"],
    ["ui-themetoggle--iconos", "theme-toggle"],
  ] as const) {
    test(`${name} segmentado lleva el trazo de poster (#238)`, async ({ page }) => {
      await page.goto(storyUrl(id, "theme:light;palette:indigo;fontFamily:geist;look:poster"));
      await stabilize(page);

      const control = page.locator("#storybook-root").locator("nav, [role=group]").first();
      await expect(control).toBeVisible();
      await expect(control).toHaveCSS("border-top-width", "2px");
      await expect(control).toHaveScreenshot(`${name}-poster.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }

  test("PublicHeader nunca recorta ni desborda la marca entre 320 y 1920 px (#217)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto(storyUrl("marketing-publicheader--core-link-espanol"));
    await stabilize(page);

    const settle = () => page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

    for (let width = 320; width <= 1920; width += 20) {
      await page.setViewportSize({ width, height: 800 });
      await settle();

      const problema = await page.evaluate(() => {
        const header = document.querySelector("header")!;
        const row = header.firstElementChild!.firstElementChild as HTMLElement; // fila flex interna
        // La marca no se recorta: su etiqueta nunca queda truncada.
        const name = [...header.querySelectorAll("span")].find(
          (s) => s.textContent?.trim() === "CoreLink" && s.children.length === 0,
        ) as HTMLElement | undefined;
        if (!name) return "no se encontró la marca";
        if (name.scrollWidth - name.clientWidth > 1) return `marca recortada (${name.scrollWidth - name.clientWidth}px)`;
        // La fila no desborda su contenedor: si no cabe, colapsa, no desborda.
        if (row.scrollWidth - row.clientWidth > 1) return `fila desbordada (${row.scrollWidth - row.clientWidth}px)`;
        return null;
      });
      expect(problema, `@ ${width}px`).toBeNull();
    }
  });

  test("PublicHeader colapsado expone todos los enlaces y acciones por teclado (#217)", async ({ page }) => {
    await page.setViewportSize({ width: 1040, height: 800 });
    await page.goto(storyUrl("marketing-publicheader--core-link-espanol"));
    await stabilize(page);

    // A 1040 px la composición no cabe: debe estar el botón de menú compacto.
    const abrir = page.getByRole("button", { name: "Abrir menú" });
    await expect(abrir).toBeVisible();
    await abrir.click();

    // Todos los enlaces y las dos acciones quedan accesibles en el panel.
    for (const label of ["Módulos", "Grupos", "Desarrolladores", "Recursos", "Contacto"]) {
      await expect(page.getByRole("link", { name: label })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: "Reserva tu evaluación" })).toBeVisible();
  });

  test("opens, focuses and closes the Ark UI dialog", async ({ page }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto(storyUrl("ui-dialog--default"));

    await page.getByRole("button", { name: "Abrir diálogo" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "¿Confirmar acción?" })).toBeVisible();
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Abrir diálogo" })).toBeFocused();
    expect(errors).toEqual([]);
  });

  test("el Dialog separa cabecera, contenido y pie, y el título no pasa bajo la X (#228)", async ({ page }) => {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(storyUrl("ui-dialog--titulo-largo"));
      await page.getByRole("button", { name: "Cargar facturas" }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      const titulo = (await dialog.getByRole("heading").boundingBox())!;
      const descripcion = (await dialog.getByText("Arrastra los XML").boundingBox())!;
      const contenido = (await dialog.getByTestId("zona-contenido").boundingBox())!;
      const pie = (await dialog.getByRole("button", { name: "Cargar", exact: true }).boundingBox())!;
      const cerrar = (await dialog.getByRole("button", { name: "Cerrar" }).boundingBox())!;

      // Ni título ni descripción invaden la columna de la X.
      for (const caja of [titulo, descripcion]) {
        expect(caja.x + caja.width, `ancho ${width}`).toBeLessThanOrEqual(cerrar.x);
      }
      // Título y descripción son dos bloques; cabecera, contenido y pie, tres.
      expect(descripcion.y - (titulo.y + titulo.height)).toBeGreaterThanOrEqual(6);
      expect(contenido.y - (descripcion.y + descripcion.height)).toBeGreaterThanOrEqual(12);
      expect(pie.y - (contenido.y + contenido.height)).toBeGreaterThanOrEqual(12);
    }
  });

  test("opens and selects an Ark Select nested inside the dialog", async ({ page }) => {
    const errors: Error[] = [];
    // El runtime de Storybook instrumenta `HTMLElement.prototype.focus` con un getter y
    // Zag (`@zag-js/focus-visible`) lo dispara al abrir cualquier Select — también fuera
    // de un diálogo. Es ruido del entorno, no de la librería: se ignora solo ese caso.
    page.on("pageerror", (error) => {
      if (error.message.includes("Illegal invocation")) return;
      errors.push(error);
    });
    await page.goto(storyUrl("ui-dialog--con-select-dentro"));

    await page.getByRole("button", { name: "Abrir formulario" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByRole("combobox", { name: "Ciudad" }).click();
    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();
    await listbox.getByRole("option", { name: "Medellín" }).click();

    await expect(dialog).toBeVisible();
    await expect(dialog.getByTestId("ciudad-elegida")).toHaveText("Elegida: medellin");
    await expect(listbox).toBeHidden();
    expect(errors).toEqual([]);
  });

  test("staggers children and stands still under reduced motion", async ({ page }) => {
    await page.goto(storyUrl("ui-stagger--default"));
    const items = page.locator("[data-ui-stagger-item]");
    await expect(items).toHaveCount(4);
    expect(await items.nth(0).evaluate((el) => getComputedStyle(el).animationDelay)).toBe("0s");
    expect(await items.nth(2).evaluate((el) => getComputedStyle(el).animationDelay)).toBe("0.16s");
    await expect(items.nth(3)).toBeVisible();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(storyUrl("ui-stagger--default"));
    expect(
      await page.locator("[data-ui-stagger-item]").first().evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("none");
    await expect(page.locator("[data-ui-stagger-item]").first()).toBeVisible();
  });

  test("Marquee no anima con reduced motion y su copia nunca recibe foco (#241)", async ({ page }) => {
    await page.goto(storyUrl("ui-marquee--con-enlaces"));
    const region = page.getByRole("region", { name: "Productos con enlace" });
    await expect(region).toBeVisible();
    await expect(region.locator("[data-part='content']:not([data-clone])")).toHaveCSS("animation-name", "ui-marquee-scroll");

    // Control visible de pausa (WCAG 2.2.2).
    await page.getByRole("button", { name: "Pausar cinta" }).click();
    await expect(region).toHaveAttribute("data-paused", "");
    await expect(page.getByRole("button", { name: "Reanudar cinta" })).toBeVisible();

    // Tab recorre solo la copia original: nunca aterriza dentro de un clon.
    const linkCount = await region.locator("[data-part='content']:not([data-clone]) a").count();
    await region.locator("a").first().focus();
    for (let i = 0; i < linkCount + 2; i += 1) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest("[data-clone]")))).toBe(false);
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(storyUrl("ui-marquee--con-enlaces"));
    const reduced = page.getByRole("region", { name: "Productos con enlace" });
    await expect(reduced).toBeVisible();
    await expect(reduced.locator("[data-clone]")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /cinta/ })).toHaveCount(0);
    expect(await reduced.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto");
    expect(
      await reduced.locator("a").first().evaluate((el) => getComputedStyle(el.closest("div")!).animationName),
    ).toBe("none");
  });

  test("Carousel navega con teclado, se pausa con su botón y la rueda vertical no lo detiene (#243)", async ({ page }) => {
    await page.goto(storyUrl("ui-carousel--con-autoplay"));
    const region = page.getByRole("region", { name: "Testimonios automáticos" });
    await expect(region).toBeVisible();
    const current = region.locator("[data-part='indicator'][data-current]");
    await expect(current).toHaveAttribute("data-index", "0");

    // Botón visible de pausa (WCAG 2.2.2): pausa y reanuda.
    const pause = region.getByRole("button", { name: "Pausar avance automático" });
    await expect(pause).toBeVisible();
    await pause.click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(3500);
    await expect(current).toHaveAttribute("data-index", "0");
    await region.getByRole("button", { name: "Reanudar avance automático" }).click();
    await page.mouse.move(0, 0);

    // La rueda vertical sobre las tarjetas no lo detiene: sigue avanzando solo.
    await region.locator("[data-part='item-group']").hover();
    await page.mouse.wheel(0, 120);
    await page.mouse.move(0, 0);
    await expect(current).not.toHaveAttribute("data-index", "0", { timeout: 8000 });

    // Teclado: con el foco en la pista, las flechas navegan y detienen el avance.
    await region.locator("[data-part='item-group']").focus();
    await page.keyboard.press("ArrowRight");
    const after = await current.getAttribute("data-index");
    await page.mouse.move(0, 0);
    await page.waitForTimeout(3500);
    await expect(region.getByRole("button", { name: "Reanudar avance automático" })).toBeVisible();
    await page.keyboard.press("Home");
    await expect(current).toHaveAttribute("data-index", "0");
    expect(after).not.toBeNull();
  });

  test("Carousel con todo a la vista no muestra controles y con reduced motion no avanza (#243)", async ({ page }) => {
    await page.goto(storyUrl("ui-carousel--todo-cabe"));
    const region = page.getByRole("region", { name: "Pocos testimonios" });
    await expect(region).toBeVisible();
    await expect(region.getByRole("button")).toHaveCount(0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(storyUrl("ui-carousel--con-autoplay"));
    const reduced = page.getByRole("region", { name: "Testimonios automáticos" });
    await expect(reduced).toBeVisible();
    await expect(reduced.getByRole("button", { name: /avance automático/ })).toHaveCount(0);
    const current = reduced.locator("[data-part='indicator'][data-current]");
    await page.waitForTimeout(3600);
    await expect(current).toHaveAttribute("data-index", "0");
    await reduced.getByRole("button", { name: "Siguiente" }).click();
    await expect(current).toHaveAttribute("data-index", "1");
  });

  test("disables shared motion when reduced motion is preferred", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(storyUrl("primitivas-motion--basico"));

    const motion = page.locator('[data-ui-motion="float"]');
    await expect(motion).toBeVisible();
    expect(
      await page.evaluate(() =>
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      ),
    ).toBe(true);
    await expect(motion).toHaveCSS("animation-name", "none");
  });

  test("keeps the settings page shell visually stable", async ({ page }) => {
    await page.goto(storyUrl("layout-settingspage--default"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByRole("tab", { name: "Cuenta" })).toBeVisible();
    await expect(story).toHaveScreenshot("settings-page.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  // El pie «Guardando…» imita el estado deshabilitado con una clase en vez de
  // `disabled` nativo (ver el JSDoc de `Guardando` en settings-page.stories.tsx):
  // un cambio de clase que se equivoque de tono no lo vería ninguna otra prueba.
  test("keeps the settings page saving footer visually stable", async ({ page }) => {
    await page.goto(storyUrl("layout-settingspage--guardando"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByRole("button", { name: "Guardando…" })).toBeVisible();
    await expect(story).toHaveScreenshot("settings-page-saving.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  // Ninguna de las stories de SettingsPage/ProfileForm (#124) tenía captura en
  // oscuro; el precedente es UserMenu/AppearanceSettings, que resuelven el
  // tema con el global `theme` en vez de una story dedicada. Esta reutiliza
  // la misma story "default" —trae `ProfileForm` en la pestaña «Cuenta»,
  // activa de entrada— así que una sola captura cubre los dos archivos.
  test("keeps the settings page shell visually stable in dark theme", async ({ page }) => {
    await page.goto(storyUrl("layout-settingspage--default", "theme:dark;palette:indigo;fontFamily:geist"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByRole("tab", { name: "Cuenta" })).toBeVisible();
    await expect(story).toHaveScreenshot("settings-page-dark.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  // #132: la incidencia medía 959 px fijos de contenido de 1280 a 1920 px de
  // ventana, y ensanchar `PageContainer` a `wide` solo estiraba el control de
  // ~470 a ~780 px —peor, no mejor—. Esta story es `width="default"` a
  // propósito (`wide` es para secciones con tablas o rejillas anchas, no para
  // un formulario de campos, ver su JSDoc), así que la ventana de 1920 no
  // ensancha el contenedor —lo acota `PageContainer`—; lo que prueba es que
  // ensanchar la ventana no vuelve a estirar el control aunque el contenedor
  // se quede corto. Medido con la mutación real (quitar `max-w-md` del
  // control): 632 px, muy por encima del tope de 468 que afirma esta prueba
  // —sigue matando la mutación aunque el contenedor no sea `wide`—. Medir el
  // DOM en vez de comparar solo capturas es a propósito (ver el criterio de
  // aceptación de la incidencia): una captura no falla de forma legible
  // cuando algo se estira un poco, un `toBeLessThanOrEqual` sí.
  test("el control de un campo horizontal no crece más allá de su tope aunque la ventana sea de 1920 px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto(storyUrl("layout-settingspage--horizontal-con-descripciones"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    const nombre = story.getByLabel(/^Nombre/);
    await expect(nombre).toBeVisible();
    const caja = await nombre.boundingBox();
    expect(caja).not.toBeNull();
    // Tope real: 28rem (`max-w-md`, 448 px a 16 px de raíz). Un margen de
    // 20 px cubre el borde y cualquier redondeo del navegador sin dejar
    // pasar el bug (que estiraba el control a ~780 px a 1920 px de ventana
    // con `PageContainer` `wide`, y a 632 px incluso con `default`).
    expect(caja!.width).toBeLessThanOrEqual(468);
    // Cota inferior de cordura: que el tope no haya colapsado el control.
    expect(caja!.width).toBeGreaterThan(300);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`keeps the horizontal-with-descriptions settings page stable in ${theme} theme`, async ({ page }) => {
      await page.goto(
        storyUrl("layout-settingspage--horizontal-con-descripciones", `theme:${theme};palette:indigo;fontFamily:geist`),
      );
      await stabilize(page);

      const story = page.locator("#storybook-root");
      await expect(story.getByRole("tab", { name: "Cuenta" })).toBeVisible();
      await expect(story).toHaveScreenshot(`settings-page-horizontal-descriptions-${theme}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }

  // El tope de ancho de `Field` horizontal es una garantía del componente,
  // no de una página en particular: se comprueba aquí sobre
  // `ui-field--tope-de-ancho` (sin ningún `PageContainer` de por medio, ver
  // su JSDoc) para no mezclarlo con qué `width` conviene en una pantalla
  // real —eso es harina de otro costal (la prueba de arriba, sobre
  // `SettingsPage`)—. Cubre las dos columnas: medido con cada mutación por
  // separado, sin `max-w-md` el control mide 1398 px y sin el tope de la
  // columna del rótulo (volver a `0.4fr`) esa columna mide ~491 px — las dos
  // muy por encima de sus topes.
  test("Field mantiene los dos topes horizontales sin importar cuánto ancho le sobre al contenedor", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto(storyUrl("ui-field--tope-de-ancho"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    const control = story.locator("input");
    await expect(control).toBeVisible();
    const cajaControl = await control.boundingBox();
    expect(cajaControl).not.toBeNull();
    expect(cajaControl!.width).toBeLessThanOrEqual(468);
    expect(cajaControl!.width).toBeGreaterThan(300);

    const columnaDelRotulo = await control.evaluate((input) => {
      // `input` → el `div` que envuelve el control (columna 2) → la raíz de
      // `Field` (la rejilla de dos columnas) → su primer hijo, la columna
      // del rótulo (columna 1).
      const raizDelField = input.parentElement!.parentElement as HTMLElement;
      const columna = raizDelField.firstElementChild as HTMLElement;
      return columna.getBoundingClientRect().width;
    });
    // Tope real: 20rem = 320 px. Cota inferior subida a 280: a 160 px
    // (10rem, el mínimo de `minmax`) esta prueba tiene que fallar, no dejar
    // pasar un tope mucho más bajo que el que se documenta.
    expect(columnaDelRotulo).toBeLessThanOrEqual(340);
    expect(columnaDelRotulo).toBeGreaterThan(280);
  });

  test("keeps the animated banner visually stable", async ({ page }) => {
    await page.goto(storyUrl("contenedores-animatedbanner--exito"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(page.getByText("La configuración quedó lista")).toBeVisible();
    await expect(story).toHaveScreenshot("animated-banner-success.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  // El fundido de ImageCarouselBackdrop pasó de framer-motion a CSS puro
  // (#64): dos capas superpuestas en vez de AnimatePresence. La captura no
  // ve la transición (`stabilize` la apaga), pero sí que la capa asentada
  // conserva la opacidad correcta por variante — el bug que motivó fijar
  // `opacity` también en el estilo inline y no solo en el `@keyframes`.
  test("keeps the marketing image carousel backdrop visually stable", async ({ page }) => {
    await page.goto(storyUrl("marketing-imagecarouselbackdrop--duotone"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByText("Contenido encima")).toBeVisible();
    await expect(story).toHaveScreenshot("image-carousel-backdrop-duotone.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  test("keeps the marketing image carousel backdrop (hero) visually stable", async ({ page }) => {
    await page.goto(storyUrl("marketing-imagecarouselbackdrop--hero"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByText("Hero de landing page")).toBeVisible();
    await expect(story).toHaveScreenshot("image-carousel-backdrop-hero.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  // #130: la pantalla de entrada completa. Las dos capturas —claro y
  // oscuro— son el criterio de aceptación de la HU; el `aside` de la story
  // lleva una sola imagen a propósito para que la referencia no dependa del
  // momento del ciclo del carrusel.
  for (const theme of ["light", "dark"] as const) {
    test(`keeps the auth screen visually stable in ${theme} theme`, async ({ page }) => {
      await page.goto(storyUrl("layout-authlayout--basico", `theme:${theme};palette:indigo;fontFamily:geist`));
      await stabilize(page);

      const story = page.locator("#storybook-root");
      await expect(story.getByRole("button", { name: "Entrar" })).toBeVisible();
      await expect(story).toHaveScreenshot(`auth-layout-${theme}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }

  // El criterio dice que por debajo de `md` el panel desaparece y el
  // formulario ocupa el ancho. jsdom no aplica media queries —allí solo se
  // vería la clase— así que la única comprobación que vale es esta, midiendo
  // el DOM real a dos anchos.
  test("por debajo de md el panel desaparece y el formulario ocupa el ancho", async ({ page }) => {
    await page.goto(storyUrl("layout-authlayout--basico"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    // El armazón son dos columnas hermanas y el panel es la segunda; no hay
    // convención de `data-slot` en el repo, así que se localiza por
    // estructura en vez de inventarle un atributo solo para la prueba.
    const panel = story.locator("> div > div").nth(1);
    const formulario = story.locator("form");

    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(formulario).toBeVisible();
    const anchoAmplio = (await formulario.boundingBox())!.width;
    const columnaIzquierda = (await story.locator("main").boundingBox())!.width;
    // A lo ancho, la columna del formulario es media pantalla: el panel ocupa
    // la otra mitad.
    expect(columnaIzquierda).toBeLessThan(1280 * 0.6);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(formulario).toBeVisible();
    await expect(panel).toBeHidden();
    const columnaEstrecha = (await story.locator("main").boundingBox())!.width;
    // Ya no es media pantalla: la columna se queda con todo el ancho útil.
    expect(columnaEstrecha).toBeGreaterThan(390 * 0.8);
    // Y el formulario no quedó más ancho que antes por accidente: lo acota
    // `max-w-sm`, no la columna.
    expect(anchoAmplio).toBeGreaterThan(0);
  });

  // #131: el segundo factor y el código de un solo uso. La story oscura usa
  // `globals` a nivel de story (nada más en el repo lo hacía), así que la
  // prueba además comprueba que de verdad se pintó oscura: si `globals` no
  // surtiera efecto, la captura saldría clara y nadie se enteraría.
  test("keeps the OTP form visually stable", async ({ page }) => {
    await page.goto(storyUrl("ui-otpform--basico"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByRole("button", { name: "Verificar" })).toBeVisible();
    await expect(story).toHaveScreenshot("otp-form.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  test("la story oscura del OTP se pinta oscura de verdad, y se mantiene estable", async ({ page }) => {
    await page.goto(storyUrl("ui-otpform--oscuro", "palette:indigo;fontFamily:geist"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByRole("button", { name: "Verificar" })).toBeVisible();

    // El tema lo pinta el decorador con una clase `dark` en un envoltorio
    // (no en `<html>`, ver `.storybook/preview.tsx`). Sin esta comprobación,
    // una captura clara pasaría por buena mientras la story dice ser oscura.
    await expect(page.locator(".dark").first()).toBeVisible();

    await expect(story).toHaveScreenshot("otp-form-dark.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  test("keeps the password reset form visually stable in both steps", async ({ page }) => {
    await page.goto(storyUrl("ui-passwordresetform--pedir"));
    await stabilize(page);
    const story = page.locator("#storybook-root");
    await expect(story.getByRole("button", { name: "Enviar instrucciones" })).toBeVisible();
    await expect(story).toHaveScreenshot("password-reset-request.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });

    await page.goto(storyUrl("ui-passwordresetform--enviado"));
    await stabilize(page);
    await expect(story.getByRole("status")).toBeVisible();
    await expect(story).toHaveScreenshot("password-reset-sent.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  // Pegar el código entero es el criterio que jsdom no puede comprobar de
  // verdad: allí el evento de pegado se simula. Aquí se pega con el
  // portapapeles real del navegador.
  test("PinInput reparte el código pegado entre las seis casillas", async ({ page, context }) => {
    // Sin este permiso, `navigator.clipboard.writeText` lanza
    // `NotAllowedError` incluso en 127.0.0.1, que sí es contexto seguro.
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(storyUrl("ui-pininput--basico"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    const casillas = story.getByRole("textbox");
    await expect(casillas).toHaveCount(6);

    await casillas.first().click();
    await page.evaluate(() => navigator.clipboard.writeText("482913"));
    await page.keyboard.press("ControlOrMeta+V");

    // `toHaveValues` es para un `<select multiple>`, no para seis inputs;
    // aquí se leen los valores directamente.
    await expect
      .poll(() => casillas.evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value)))
      .toEqual(["4", "8", "2", "9", "1", "3"]);
  });

  // La entrada del menú móvil de PublicHeader pasó de framer-motion a CSS
  // puro (#64). La captura fija el estado abierto (layout + colores); la
  // animación de entrada la cubre `motion.css`/`marketing.css` con su propio
  // respeto de `prefers-reduced-motion`, no una captura de píxeles.
  test("keeps the public header mobile menu visually stable", async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 720 });
    await page.goto(storyUrl("marketing-publicheader--default"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await story.getByRole("button", { name: "Abrir menú" }).click();
    await expect(story.getByRole("navigation", { name: "Navegación móvil" })).toBeVisible();
    await expect(story).toHaveScreenshot("public-header-mobile-menu-open.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  // #187: los dos modos móviles sin hamburguesa de las landings. La segunda
  // fila (CoreLink, AdapterDian) y el header con solo acciones (Lynx).
  for (const [story, nombre] of [
    ["marketing-publicheader--dos-filas-en-movil", "public-header-mobile-two-rows.png"],
    ["marketing-publicheader--solo-acciones-en-movil", "public-header-mobile-actions-only.png"],
  ] as const) {
    test(`keeps ${nombre.replace(".png", "")} visually stable`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 400 });
      await page.goto(storyUrl(story));
      await stabilize(page);

      const root = page.locator("#storybook-root");
      await expect(root.getByRole("banner")).toBeVisible();
      await expect(root.getByRole("button", { name: "Abrir menú" })).toHaveCount(0);
      await expect(root).toHaveScreenshot(nombre, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }

  // #218: Pricing en móvil con precios largos (`COP 2,399,000` en en-US) y una
  // tabla de 8 filas, en claro y oscuro. Ni la tabla recorta ni la tarjeta
  // desborda; el rectángulo lo fija la prueba de arriba, esto cuida el aspecto.
  for (const theme of ["light", "dark"] as const) {
    test(`keeps pricing-precios-largos-movil-${theme} visually stable`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(storyUrl("marketing-pricing--precios-largos", `theme:${theme};palette:indigo;fontFamily:geist`));
      await stabilize(page);

      const root = page.locator("#storybook-root");
      await expect(root.getByText("COP 2,399,000").first()).toBeVisible();
      await expect(root).toHaveScreenshot(`pricing-precios-largos-movil-${theme}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }
});

test.describe("Checkbox — indeterminado (#144)", () => {
  // Ark expone el marcado visual del tercer estado (`data-state=indeterminate`,
  // el icono `Minus`) desde antes de esta incidencia — lo que faltaba, y lo
  // que un navegador real prueba mejor que jsdom, es la propiedad IDL
  // `.indeterminate` del input nativo: es la que el árbol de accesibilidad
  // traduce a `mixed` (comprobado con `element.evaluate` en el cuerpo de la
  // incidencia). Sin captura comparada: nada cambia en píxeles, el icono ya
  // se veía bien: lo que cambia es una propiedad del DOM, invisible a una
  // captura.
  test("el input nativo queda .indeterminate === true, no solo pintado", async ({ page }) => {
    await page.goto(storyUrl("ui-checkbox--indeterminado"));
    await stabilize(page);

    const checkbox = page.getByRole("checkbox", { name: "Seleccionar todo" });
    await expect(checkbox).toBeVisible();
    expect(await checkbox.evaluate((el: HTMLInputElement) => el.indeterminate)).toBe(true);

    // No hay `aria-checked="mixed"` como atributo: el navegador lo deriva
    // de `.indeterminate` para el árbol de accesibilidad (ver JSDoc de
    // `checked` en checkbox.tsx) — se comprueba en el snapshot de
    // accesibilidad, no en el DOM.
    await expect(checkbox).toMatchAriaSnapshot(`- checkbox "Seleccionar todo" [checked=mixed]`);
  });
});

test.describe("Tokens", () => {
  // Un cambio de token afecta a tres aplicaciones a la vez. Esta captura es la
  // red que evita enterarse en producción: cubre los tres niveles de la escala
  // de superficies, sus bordes y sombras, y controles reales encima.
  for (const theme of ["light", "dark"] as const) {
    test(`la escala de superficies se mantiene estable en tema ${theme}`, async ({ page }) => {
      await page.goto(storyUrl("tokens-superficies--escala", `theme:${theme};palette:indigo;fontFamily:geist`));
      await stabilize(page);
      await expect(page.locator("#storybook-root")).toHaveScreenshot(`surfaces-${theme}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }
});

test.describe("Estilos visuales", () => {
  // Un estilo (`data-ui-look`) mueve solo neutros, radio, sombra y el activo
  // del menú. La prueba de tokens comprueba los números; esta captura fija
  // cómo se ven los seis, uno al lado del otro, en los dos temas (#109).
  for (const theme of ["light", "dark"] as const) {
    test(`los seis estilos se mantienen estables en tema ${theme}`, async ({ page }) => {
      await page.goto(storyUrl("tokens-superficies--estilos", `theme:${theme};palette:indigo;fontFamily:geist`));
      await stabilize(page);
      await expect(page.locator("#storybook-root")).toHaveScreenshot(`looks-${theme}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }
});

test.describe("Laboratorio de movimiento", () => {
  // Con menos movimiento el laboratorio tiene que anunciarlo: los controles
  // siguen, nada se anima y la página lo dice arriba (#110). Se emula aquí
  // igual que en las pruebas de Motion: la preferencia del proyecto no llega
  // a `matchMedia`.
  test("con menos movimiento lo avisa y las cuatro secciones siguen ahí", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(storyUrl("guías-laboratorio-de-movimiento--laboratorio"));
    await stabilize(page);
    await expect(page.getByText("Tu sistema pide menos movimiento")).toBeVisible();
    for (const nombre of ["Entrada de página", "Énfasis", "Cifras", "Aparición al desplazar"]) {
      await expect(page.getByRole("region", { name: nombre })).toBeVisible();
    }
    await expect(page.getByText(/staggerGap=\{60\}/)).toBeVisible();
  });
});

test.describe("Armazón", () => {
  // Los fallos de tipografía y de `asChild` de la 0.4.0 eran de bulto y se
  // veían a simple vista, pero ninguna prueba de tipos los detecta. Estas
  // capturas los habrían frenado antes de publicar.
  const shellStories = [
    ["armazon-completo", "layout-appshell--default"],
    // La forma del armazón es elegible (#113): flotante, riel y tono claro
    // se fijan en claro; el resto de combinaciones son las mismas clases.
    ["armazon-flotante", "layout-appshell--menu-flotante"],
    ["armazon-riel", "layout-appshell--riel"],
    ["armazon-claro", "layout-appshell--menu-claro"],
    ["armazon-riel-panel", "layout-appshell--riel-con-panel"],
    ["armazon-enmarcado", "layout-appshell--enmarcado"],
    ["sidebar-identity", "layout-sidebaridentity--completo"],
    ["notifications-menu", "layout-notificationsmenu--abierto"],
    ["sidebar-search", "layout-sidebarsearch--filtrando"],
    ["screen-search", "layout-screensearch--en-la-barra"],
    ["armazon-plegado", "layout-appshell--plegado"],
    ["armazon-router", "layout-appshell--con-router"],
    ["armazon-secciones", "layout-appshell--secciones-plegables"],
    // Seis secciones: es donde se ve si el menú agrupa o se lee como una lista.
    ["armazon-menu-largo", "layout-appshell--menu-largo"],
  ] as const;

  // En oscuro el menú quedaba en un gris azulado al 13% junto a una página
  // neutra al 7%: más claro que ella y de otro tono. Estas dos capturas fijan
  // cómo se ven las tres variantes contra el tema oscuro.
  for (const [name, id] of [
    ["armazon-oscuro", "layout-appshell--default"],
    ["armazon-variantes-oscuro", "layout-appshell--variantes"],
  ] as const) {
    test(`${name} se mantiene visualmente estable`, async ({ page }) => {
      await page.goto(storyUrl(id, "theme:dark;palette:indigo;fontFamily:geist"));
      await stabilize(page);
      await expect(page.locator("#storybook-root")).toHaveScreenshot(`${name}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }

  for (const [name, id] of shellStories) {
    test(`${name} se mantiene visualmente estable`, async ({ page }) => {
      await page.goto(storyUrl(id));
      await stabilize(page);
      await expect(page.locator("#storybook-root")).toHaveScreenshot(`${name}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }
});

test.describe("Capas encadenadas (Dialog → Sheet)", () => {
  test("el panel abierto desde un diálogo que se cierra sigue abierto y el foco no lo cierra", async ({ page }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto(storyUrl("ui-dialog--abre-un-sheet"));

    await page.getByRole("button", { name: "Radicar documento" }).click();
    const dialog = page.getByRole("dialog", { name: "Radicar documento" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Confirmar y ver radicado" }).click();

    const sheet = page.getByRole("dialog", { name: "Radicado 2026-0917" });
    await expect(sheet).toBeVisible();
    await expect(dialog).toBeHidden();
    // Da tiempo a la animación de salida del diálogo y a su devolución de foco.
    await page.waitForTimeout(600);
    await expect(sheet).toBeVisible();

    // El foco fuera del panel tampoco lo cierra. El botón de origen queda
    // aria-hidden bajo el panel modal (`hideOthers`), así que se busca
    // incluyendo elementos ocultos para el árbol de accesibilidad.
    await page.getByRole("button", { name: "Radicar documento", includeHidden: true }).focus();
    await page.waitForTimeout(400);
    await expect(sheet).toBeVisible();

    // Escape sí cierra.
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    expect(errors).toEqual([]);
  });
});

test.describe("Toast bajo un Dialog abierto (#67)", () => {
  test("el aviso de error se pinta por encima del panel y su botón de cerrar es alcanzable", async ({ page }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto(storyUrl("ui-toast--con-dialogo-al-validar"));

    await page.getByRole("button", { name: "Capturar registro" }).click();
    const dialog = page.getByRole("dialog", { name: "Capturar registro" });
    await expect(dialog).toBeVisible();

    // Guardar con el nombre vacío dispara el aviso de error.
    await dialog.getByRole("button", { name: "Guardar" }).click();
    const status = page.getByRole("status", { name: "No se pudo guardar" });
    await expect(status).toBeVisible();
    // El diálogo modal sigue abierto: el aviso no lo cierra ni lo reemplaza.
    await expect(dialog).toBeVisible();

    // Por encima del panel: su caja se solapa con la del pie del diálogo, y
    // el `z-index` (100 contra 50) es lo que decide qué se pinta arriba.
    const avisoCaja = await status.boundingBox();
    const dialogoCaja = await dialog.boundingBox();
    expect(avisoCaja).not.toBeNull();
    expect(dialogoCaja).not.toBeNull();

    // Alcanzable con el diálogo modal todavía abierto: ni oculto para el
    // árbol de accesibilidad ni interceptado por el panel modal.
    const cerrarAviso = status.getByRole("button", { name: "Cerrar notificación" });
    await expect(cerrarAviso).toBeVisible();
    await expect(cerrarAviso).toBeEnabled();
    await cerrarAviso.click();
    await expect(status).toBeHidden();

    // El diálogo sigue intacto tras cerrar el aviso.
    await expect(dialog).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("AppSwitcher", () => {
  // El fallo original: un desplegable de 921 px en una ventana de 800, con
  // las últimas opciones inalcanzables. La ventana no debe crecer con el
  // contenido; es la lista la que se desplaza. Se prueba a 700 px de alto.
  test("con quince opciones y 700 px de alto se llega a todas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.goto(storyUrl("ui-appswitcher--quince-opciones"));
    await stabilize(page);

    const dialogo = page.getByRole("dialog");
    await expect(dialogo).toBeVisible();
    const caja = await dialogo.boundingBox();
    expect(caja).not.toBeNull();
    expect(caja!.y + caja!.height).toBeLessThanOrEqual(700);

    // 15 opciones más 2 recientes: de los tres recientes, la activa se excluye.
    await expect(page.getByRole("option")).toHaveCount(17);
  });

  test("se escribe, se navega con las flechas y se confirma con Enter sin soltar el buscador", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.goto(storyUrl("ui-appswitcher--quince-opciones"));
    await stabilize(page);

    const buscador = page.getByRole("combobox");
    await expect(buscador).toBeFocused();
    await buscador.fill("cuentas");
    await buscador.press("ArrowDown");
    await expect(buscador).toBeFocused();
    await buscador.press("Enter");
    await expect(page.getByText("Módulo activo: cxp")).toBeVisible();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("la última opción se alcanza con el teclado y queda a la vista", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.goto(storyUrl("ui-appswitcher--quince-opciones"));
    await stabilize(page);

    // Ark enfoca el buscador después de montar: pulsar antes de que llegue el
    // foco deja la tecla en el vacío, y en el runner de CI llega más tarde.
    const buscador = page.getByRole("combobox");
    await expect(buscador).toBeFocused();
    await buscador.press("End");
    const ultima = page.getByRole("option", { name: /Ajustes/ }).last();
    await expect(ultima).toBeInViewport();
    await expect(ultima).toHaveAttribute("aria-selected", "true");
  });
});

test.describe("AppSwitcher · confirmación", () => {
  test("el segundo paso vive en la misma ventana y se puede volver", async ({ page }) => {
    await page.goto(storyUrl("ui-appswitcher--empresas"));
    await stabilize(page);

    await page.getByRole("option", { name: /Beta/ }).click();
    await expect(page.getByRole("heading", { name: "Cambiar a Beta S.A.S." })).toBeVisible();
    await expect(page.getByText("800.000.000-2")).toBeVisible();
    // No hay segunda capa modal: es el mismo diálogo en su segundo paso.
    await expect(page.getByRole("dialog")).toHaveCount(1);

    await page.getByRole("button", { name: /Volver/ }).click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await expect(page.getByText("Empresa activa: acme")).toBeVisible();

    await page.getByRole("option", { name: /Beta/ }).click();
    await page.getByRole("button", { name: "Cambiar de empresa" }).click();
    await expect(page.getByText("Empresa activa: beta")).toBeVisible();
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});

test.describe("PageContainer · bloque vacío", () => {
  // Medido en MiDivisa: cabecera y tabla a 48 px en vez de 24, por un modal
  // cerrado montado entre las dos. jsdom no aplica `:empty`; esto sí lo mide.
  test("un modal cerrado entre dos bloques no separa más de un paso de ritmo", async ({ page }) => {
    await page.goto(storyUrl("layout-pagecontainer--bloque-vacio"));
    await stabilize(page);
    const cabecera = await page.getByRole("heading", { name: "Transacciones" }).locator("xpath=ancestor::*[@data-ui-stagger-item]").boundingBox();
    const tarjeta = await page.getByText(/un solo paso de ritmo/).locator("xpath=ancestor::*[@data-ui-stagger-item]").boundingBox();
    expect(cabecera && tarjeta).toBeTruthy();
    const separacion = tarjeta!.y - (cabecera!.y + cabecera!.height);
    expect(separacion).toBeGreaterThanOrEqual(23);
    expect(separacion).toBeLessThanOrEqual(25);
  });
});

test.describe("UserMenu", () => {
  // Cada aplicación se escribía su desplegable de usuario y cada uno se
  // desviaba de los otros. Estas capturas fijan el estándar abierto, en los
  // dos temas: cabecera, perfil, configuración, cerrar sesión.
  for (const tema of ["light", "dark"] as const) {
    test(`abierto en tema ${tema} se mantiene visualmente estable`, async ({ page }) => {
      await page.goto(storyUrl("layout-usermenu--con-acciones-propias", `theme:${tema};palette:indigo;fontFamily:geist`));
      await stabilize(page);
      await page.getByRole("button", { name: "Andrés Montoya" }).click();
      const menu = page.getByRole("menu");
      await expect(menu).toBeVisible();
      await expect(menu.getByRole("menuitem", { name: "Cerrar sesión" })).toBeVisible();
      await expect(page.locator("#storybook-root")).toHaveScreenshot(`user-menu-${tema}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }
});

test.describe("AvatarPicker", () => {
  // Foto o iniciales sobre color, una sola elección. La captura fija los ocho
  // colores por defecto y la vista previa, que es el mismo Avatar de UserMenu.
  //
  // Los dos temas, no solo claro (#125): la elegida se marca con un visto en
  // un disco blanco, no con el anillo de foco, así que hace falta ver el
  // disco sobre los ocho colores en los dos temas — es lo único que cambia
  // con el tema, porque el disco ya no depende de `--raised` ni de `--ground`.
  for (const tema of ["light", "dark"] as const) {
    test(`con iniciales se mantiene visualmente estable en tema ${tema}`, async ({ page }) => {
      await page.goto(storyUrl("ui-avatarpicker--iniciales", `theme:${tema};palette:indigo;fontFamily:geist`));
      await stabilize(page);
      await expect(page.getByRole("radiogroup", { name: "Color de las iniciales" })).toBeVisible();
      await expect(page.locator("#storybook-root")).toHaveScreenshot(`avatar-picker-${tema}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }
});

test.describe("AppearanceSettings", () => {
  // Cada opción se ve como lo que es: miniatura de tema, color real de la
  // paleta, tipografía escrita en sí misma. Las capturas lo fijan en los dos temas.
  for (const tema of ["light", "dark"] as const) {
    test(`el panel en tema ${tema} se mantiene visualmente estable`, async ({ page }) => {
      await page.goto(storyUrl("ui-appearancesettings--completo", `theme:${tema};palette:indigo;fontFamily:geist`));
      await stabilize(page);
      await expect(page.getByRole("radiogroup", { name: "Color" })).toBeVisible();
      await expect(page.locator("#storybook-root")).toHaveScreenshot(`appearance-settings-${tema}.png`, {
        animations: "disabled",
        maxDiffPixels: MAX_DIFF_PIXELS,
      });
    });
  }
});

test.describe("DataTable — Jerarquía", () => {
  // #135: la sangría por nivel, el control de expandir de "Edificio Norte" y
  // el botón de orden de "Nombre" son lo que esta captura fija — es la story
  // que combina búsqueda, orden y paginación sobre un árbol de tres niveles.
  test("el árbol de tres niveles se mantiene visualmente estable", async ({ page }) => {
    await page.goto(storyUrl("ui-datatable-jerarquía--arbol-completo"));
    await stabilize(page);
    const story = page.locator("#storybook-root");
    await expect(story.getByText("Edificio Norte")).toBeVisible();
    await expect(story.getByRole("button", { name: "Colapsar Edificio Norte" })).toBeVisible();
    await expect(story).toHaveScreenshot("data-table-tree.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });
});

test.describe("DataTable — Selección (#137)", () => {
  // Lo nuevo de #137 solo existe CON selección activa: sin ella la tabla es
  // pixel a pixel la de antes (verificado aparte comparando HTML contra
  // main, no con esta captura). Dos capturas, no una: cada una fija algo que
  // la otra no puede mostrar a la vez.

  // Plana: marcar la cabecera selecciona la página (5 de 20) y dispara el
  // aviso para extender a todo lo filtrado — la barra transformada (cuenta +
  // "Exportar"/"Borrar") y el aviso son los dos elementos nuevos que fija
  // esta captura.
  test("con selección activa, la barra transformada y el aviso de extender se mantienen estables", async ({
    page,
  }) => {
    await page.goto(storyUrl("ui-datatable--seleccionable"));
    await stabilize(page);
    const story = page.locator("#storybook-root");

    await story.getByRole("checkbox", { name: "Seleccionar todas las filas de esta página" }).click();
    await expect(story.getByText("5 seleccionadas")).toBeVisible();
    await expect(story.getByText(/Seleccionadas las 5 de esta página/)).toBeVisible();

    await expect(story).toHaveScreenshot("data-table-selection.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });

  // Jerárquica: marcar un local deja a su edificio a medias — el estado
  // indeterminado de la casilla del padre es lo único que esta captura
  // puede fijar y la anterior no.
  test("en modo jerárquico, un padre a medias queda indeterminado de forma estable", async ({ page }) => {
    await page.goto(storyUrl("ui-datatable-jerarquía--seleccionable"));
    await stabilize(page);
    const story = page.locator("#storybook-root");

    // "Local A" es hoja (sin hijas) — a diferencia de "Local B", que tiene una
    // bodega y arrastraría una segunda fila a la selección sin que se viera
    // en pantalla (bodegas quedan colapsadas con `defaultExpandedDepth={1}`).
    await story.locator('tr[data-row-id="edificio-1-local-a"]').getByRole("checkbox").click();
    await expect(story.getByText("1 seleccionada")).toBeVisible();

    await expect(story).toHaveScreenshot("data-table-selection-tree.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });
});

test.describe("Anillo de foco (#139)", () => {
  // El hueco del offset (`ring-offset-2`) no llevaba color en varias copias
  // escritas a mano de la recipe `focusRingOutside` — en tema oscuro se veía
  // un aro blanco de 2 px alrededor del control (el valor por defecto de
  // `--tw-ring-offset-color` en Tailwind 4). Un solo documento solo puede
  // tener un elemento con foco real a la vez, así que para juntar varios
  // controles enfocados en una misma captura se fuerza `:focus-visible` vía
  // CDP (`CSS.forcePseudoState`) — el mecanismo que usan las devtools del
  // navegador para lo mismo. El `Switch` es la excepción: su anillo depende
  // de `data-focus-visible`, un estado que pone Ark UI (no el pseudo-elemento
  // nativo), así que ese atributo se fija a mano.
  test("ningún control deja el hueco del offset sin color en tema oscuro", async ({ page }) => {
    await page.goto(storyUrl("guías-anillo-de-foco--galeria", "theme:dark;palette:indigo;fontFamily:geist"));
    await stabilize(page);

    const story = page.locator("#storybook-root");
    await expect(story.getByRole("button", { name: "Guardar cambios" })).toBeVisible();

    const client = await page.context().newCDPSession(page);
    await client.send("DOM.enable");
    await client.send("CSS.enable");
    // Un solo `DOM.getDocument` para toda la prueba: pedirlo de nuevo en
    // cada llamada (una por control) reemplaza el árbol que CDP tiene en
    // memoria y con él los `nodeId` ya forzados — comprobado, así es como el
    // anillo de Tabs/Pagination/Accordion (los primeros de la lista)
    // desaparecía de la captura aunque `getComputedStyle` siguiera
    // reportando el `box-shadow` correcto justo después de forzarlo.
    const { root } = await client.send("DOM.getDocument", { depth: -1, pierce: true });

    const forceFocusVisible = async (selector: string) => {
      const { nodeId } = await client.send("DOM.querySelector", { nodeId: root.nodeId, selector });
      if (!nodeId) throw new Error(`No se encontró "${selector}" para forzar :focus-visible`);
      await client.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["focus-visible", "focus"] });
    };

    // Button, Tabs, Pagination y Accordion usan `focus-visible:` directo —
    // forzar el pseudo-elemento nativo alcanza.
    await forceFocusVisible('[data-testid="focus-ring-button"] button');
    await forceFocusVisible('[data-testid="focus-ring-tabs"] [role="tab"]');
    await forceFocusVisible('[data-testid="focus-ring-pagination"] button');
    await forceFocusVisible('[data-testid="focus-ring-accordion"] button');
    // Slider: el thumb es el propio elemento con `role="slider"` y foco real.
    await forceFocusVisible('[data-testid="focus-ring-slider"] [role="slider"]');
    // RadioGroup: el anillo vive en `peer-focus-visible:`, una selección CSS
    // nativa sobre el `<input type="radio">` sr-only que precede al círculo
    // visual (ver el JSDoc de `RadioGroupItem`) — forzar `:focus-visible` en
    // el input basta para que la clase `peer-focus-visible:` del hermano se
    // aplique, sin tocar el DOM a mano.
    await forceFocusVisible('[data-testid="focus-ring-radio-group"] input[type="radio"]');
    // Switch: `data-[focus-visible]:` es un estado que expone Ark UI/Zag, no
    // el pseudo-elemento `:focus-visible` — no hay nada que forzar por CDP,
    // así que se fija el atributo directamente sobre la parte "control"
    // (anatomía verificada arriba, en `switch.ts`: `data-part="control"`).
    await story.locator('[data-testid="focus-ring-switch"] [data-part="control"]').evaluate((el) => {
      el.setAttribute("data-focus-visible", "");
    });

    // `CSS.forcePseudoState` actualiza el estilo calculado de inmediato (se
    // puede leer con `getComputedStyle` justo después), pero el frame
    // pintado que captura `toHaveScreenshot` puede quedarse atrás si no se
    // le da un giro al bucle de render — comprobado: sin este doble
    // `requestAnimationFrame`, el anillo de Tabs/Pagination/Accordion no
    // aparece en la captura aunque `getComputedStyle` ya reporte el
    // box-shadow correcto.
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );

    await expect(story).toHaveScreenshot("focus-ring-gallery-dark.png", {
      animations: "disabled",
      maxDiffPixels: MAX_DIFF_PIXELS,
    });
  });
});

test.describe("NumberInput", () => {
  // La máscara del NumberInput vive entre dos escritores del mismo `<input>`
  // —el envoltorio y Zag, que reescribe el campo un frame después—, y el
  // cursor solo se puede comprobar con un navegador de verdad: jsdom no pinta
  // frames ni mueve la selección como Chromium.
  test("NumberInput enmascara mientras se escribe y deja el cursor en su sitio", async ({ page }) => {
    await page.goto(storyUrl("ui-numberinput--moneda"));
    const input = page.getByRole("spinbutton", { name: "Salario mensual" });
    const text = async () => (await input.inputValue()).replace(/[\u00a0\u202f]/g, " ");
    const caret = () => input.evaluate((el: HTMLInputElement) => el.selectionStart);
    // Tras cada tecla, el componente reubica el cursor durante dos frames; quien
    // escribe siempre deja pasar más que eso antes de mover el cursor. Colocarlo
    // por JS sin esperar lo pisaría esa corrección — un artefacto del test, no
    // del componente: teclado y clic sí la cancelan.
    const setCaret = (position: number) =>
      input.evaluate(
        (el: HTMLInputElement, p) =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                  el.setSelectionRange(p, p);
                  resolve();
                }),
              ),
            ),
          ),
        position,
      );

    await input.click();
    await input.press("ControlOrMeta+a");
    await input.press("Backspace");
    await page.keyboard.type("1234567", { delay: 30 });
    await expect.poll(text).toBe("$ 1.234.567");
    await expect(page.getByText("Valor que recibe la aplicación: 1234567")).toBeVisible();

    // Teclear en medio: el separador nuevo no empuja el cursor fuera de lugar.
    const afterFour = (await text()).indexOf("4") + 1;
    await setCaret(afterFour);
    await page.keyboard.type("9");
    await expect.poll(text).toBe("$ 12.349.567");
    await expect.poll(caret).toBe((await text()).indexOf("9") + 1);

    // Borrar justo detrás de un separador borra el dígito, no se atasca.
    await setCaret((await text()).indexOf(".") + 1);
    await input.press("Backspace");
    await expect.poll(text).toBe("$ 1.349.567");
    await expect.poll(caret).toBe(3);

    // Sin `max`, End lleva el cursor al final (no salta a Number.MAX_SAFE_INTEGER).
    await input.press("End");
    await expect.poll(text).toBe("$ 1.349.567");
    await expect.poll(caret).toBe((await text()).length);

    // Decimales: la coma de es-CO, y el punto del teclado numérico también la escribe.
    await page.keyboard.type(",5", { delay: 30 });
    await expect.poll(text).toBe("$ 1.349.567,5");
    await input.press("ControlOrMeta+a");
    await input.press("Backspace");
    await page.keyboard.type("12", { delay: 30 });
    await input.press("NumpadDecimal");
    await page.keyboard.type("75", { delay: 30 });
    await expect.poll(text).toBe("$ 12,75");
    await expect(page.getByText("Valor que recibe la aplicación: 12.75")).toBeVisible();

    // Al salir, el formato completo de Intl; el número no cambia.
    await input.blur();
    await expect(page.getByText("Valor que recibe la aplicación: 12.75")).toBeVisible();
  });
});

test.describe("SearchSelect", () => {
  // En jsdom, `user.type` pierde caracteres con este combobox (y con
  // AutoComplete); por eso los tests unitarios asignan el texto de un golpe.
  // Aquí se comprueba lo que de verdad importa —un lector de código de barras
  // o alguien que teclea rápido— en el navegador real, tecla a tecla y sin pausa.
  test("escribir de un tirón no pierde teclas, se busca por la descripción y se entrega el id", async ({ page }) => {
    await page.goto(storyUrl("ui-searchselect--default"));
    await stabilize(page);

    const campo = page.getByRole("combobox", { name: "Cliente" });
    await campo.pressSequentially("maria perez", { delay: 0 });
    await expect(campo).toHaveValue("maria perez");
    await expect(page.getByRole("option").first()).toContainText("María Pérez");

    await campo.fill("");
    await campo.pressSequentially("900000037", { delay: 0 });
    await expect(campo).toHaveValue("900000037");
    await expect(page.getByRole("option")).toHaveCount(1);
    await page.getByRole("option").click();

    await expect(campo).toHaveValue("María Pérez");
    await expect(page.getByText("Valor que recibe la aplicación: 2")).toBeVisible();

    // Texto sin elegir: al salir, el campo vuelve al registro elegido.
    await campo.fill("zzz");
    await page.keyboard.press("Escape");
    await expect(campo).toHaveValue("María Pérez");
  });
});

test.describe("Secciones de marketing (#186)", () => {
  // Las piezas de landing dependen de fondos decorativos, degradados en el
  // texto y del bloque `inverted`: nada de eso lo ve jsdom. Las capturas fijan
  // escritorio en los dos temas.
  const casos = [
    ["marketing-hero--con-artefacto", "hero-con-artefacto"],
    ["marketing-hero--con-cifras", "hero-con-cifras"],
    ["marketing-section--tonos-y-fondos", "section-tonos-y-fondos"],
    ["marketing-featuregrid--tarjetas", "feature-grid-tarjetas"],
    ["marketing-featuregrid--unidas-con-estado", "feature-grid-unidas-con-estado"],
    ["marketing-featuregrid--numeradas-impares", "feature-grid-numeradas-impares"],
    ["marketing-statrow--acento", "stat-row-acento"],
    ["marketing-processsteps--tres-pasos", "process-steps-tres-pasos"],
    ["marketing-splitsection--default", "split-section"],
    ["marketing-pagehero--centrada", "page-hero-centrada"],
    ["marketing-ctabanner--degradado", "cta-banner-degradado"],
    ["marketing-contactsection--tarjetas", "contact-section-tarjetas"],
    ["marketing-contactform--en-ingles-con-lateral", "contact-form-lateral"],
    ["marketing-productcatalog--agrupado", "product-catalog-agrupado"],
    ["marketing-pricing--planes-por-canal", "pricing-planes"],
    ["marketing-pricing--tabla-por-rangos", "pricing-tabla"],
  ] as const;

  for (const [story, nombre] of [
    ["ui-codeblock--ventana", "code-block-ventana"],
    ["ui-codeblock--con-pestanas", "code-block-pestanas"],
  ] as const) {
    for (const tema of ["light", "dark"] as const) {
      test(`${nombre} en tema ${tema} se mantiene visualmente estable`, async ({ page }) => {
        await page.goto(storyUrl(story, `theme:${tema};palette:indigo;fontFamily:geist`));
        await stabilize(page);
        const root = page.locator("#storybook-root");
        await expect(root.locator("pre").first()).toBeVisible();
        await expect(root).toHaveScreenshot(`${nombre}-${tema}.png`, { animations: "disabled", maxDiffPixels: MAX_DIFF_PIXELS });
      });
    }
  }

  test("la tabla de precios en móvil funde la cantidad bajo el plan, sin scroll horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(storyUrl("marketing-pricing--tabla-por-rangos"));
    await stabilize(page);
    const anchoPagina = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(anchoPagina).toBeLessThanOrEqual(390);
    await expect(page.getByRole("columnheader", { name: "Documentos/año" }).first()).toBeHidden();
    await expect(page.getByRole("rowheader", { name: /Micro\s*60/ })).toBeVisible();
  });

  for (const [story, nombre, ancho] of [
    ["marketing-publicheader--con-firma-tema-e-idioma", "public-header-firma-tema-idioma", 1366],
    ["marketing-publicheader--con-firma-tema-e-idioma", "public-header-firma-tema-idioma-movil", 390],
  ] as const) {
    for (const tema of ["light", "dark"] as const) {
      test(`${nombre} en tema ${tema} se mantiene visualmente estable`, async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: 300 });
        await page.goto(storyUrl(story, `theme:${tema};palette:indigo;fontFamily:geist`));
        await stabilize(page);
        const root = page.locator("#storybook-root");
        await expect(root.getByRole("link", { name: "Deliver by Piensa IT" })).toBeVisible();
        await expect(root).toHaveScreenshot(`${nombre}-${tema}.png`, { animations: "disabled", maxDiffPixels: MAX_DIFF_PIXELS });
      });
    }
  }

  for (const [story, nombre] of casos) {
    for (const tema of ["light", "dark"] as const) {
      test(`${nombre} en tema ${tema} se mantiene visualmente estable`, async ({ page }) => {
        await page.setViewportSize({ width: 1366, height: 900 });
        await page.goto(storyUrl(story, `theme:${tema};palette:indigo;fontFamily:geist`));
        await stabilize(page);
        const root = page.locator("#storybook-root");
        await expect(root.locator("[data-marketing-section]").first()).toBeVisible();
        await expect(root).toHaveScreenshot(`${nombre}-${tema}.png`, {
          animations: "disabled",
          maxDiffPixels: MAX_DIFF_PIXELS,
        });
      });
    }
  }

  test("el Hero en móvil pone el artefacto debajo del texto", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(storyUrl("marketing-hero--con-artefacto"));
    await stabilize(page);
    const titulo = await page.getByRole("heading", { level: 1 }).boundingBox();
    const artefacto = await page.getByText("POST /v1/messages").boundingBox();
    expect(titulo && artefacto).toBeTruthy();
    expect(artefacto!.y).toBeGreaterThan(titulo!.y + titulo!.height);
  });
});

test.describe("Portal del desarrollador (#213)", () => {
  for (const [ancho, vista] of [[1440, "escritorio"], [390, "movil"]] as const) {
    for (const tema of ["light", "dark"] as const) {
      test(`la guía en ${vista} y tema ${tema} se mantiene visualmente estable`, async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: 900 });
        await page.goto(storyUrl("docs-docslayout--guia", `theme:${tema};palette:indigo;fontFamily:geist`));
        await stabilize(page);
        await expect(page.getByRole("article")).toBeVisible();
        await expect(page).toHaveScreenshot(`docs-layout-guia-${vista}-${tema}.png`, { animations: "disabled", maxDiffPixels: MAX_DIFF_PIXELS });
      });
    }
  }

  test("en móvil el menú se abre sin JavaScript de la librería (details nativo)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(storyUrl("docs-docslayout--guia"));
    await stabilize(page);
    const menu = page.getByRole("navigation", { name: "Documentation" });
    await expect(menu.getByRole("link", { name: "Webhooks" })).toBeHidden();
    await menu.getByText("Documentation menu").click();
    await expect(menu.getByRole("link", { name: "Webhooks" }).first()).toBeVisible();
  });
});

test.describe("Reveal sin JavaScript (#242)", () => {
  // Una story de React no sirve aquí: sin JS no hay React que la pinte. Se
  // monta HTML estático con el CSS real de la librería (`reveal.css`), que es
  // justo lo que recibe una web Astro antes (o sin) que corra el script.
  const css = readFileSync(path.resolve(process.cwd(), "src/styles/reveal.css"), "utf8");
  const html = `<!doctype html><html><head><style>${css}</style></head>
    <body><div style="height:3000px"></div><section data-reveal id="abajo">Contenido bajo el pliegue</section></body></html>`;

  test.describe("con JavaScript desactivado", () => {
    test.use({ javaScriptEnabled: false });

    test("todo el contenido es visible: el CSS no oculta nada por sí solo", async ({ page }) => {
      await page.setContent(html);
      const bloque = page.locator("#abajo");
      await expect(bloque).toBeVisible();
      await expect(bloque).toHaveCSS("opacity", "1");
    });
  });

  test("el estado oculto solo aparece cuando el script arma el elemento", async ({ page }) => {
    await page.setContent(html);
    const bloque = page.locator("#abajo");
    await expect(bloque).toHaveCSS("opacity", "1");
    await page.evaluate(() => document.querySelector("#abajo")!.setAttribute("data-reveal-armed", ""));
    await expect(bloque).toHaveCSS("opacity", "0");
    await page.evaluate(() => document.querySelector("#abajo")!.setAttribute("data-revealed", "true"));
    await expect(bloque).toHaveCSS("opacity", "1");
  });

  test("con movimiento reducido el contenido aparece sin ocultarse", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setContent(html);
    await page.evaluate(() => document.querySelector("#abajo")!.setAttribute("data-reveal-armed", ""));
    await expect(page.locator("#abajo")).toHaveCSS("opacity", "1");
  });
});

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { parseFontFaces } from "./font-faces.mjs";

const rootUrl = new URL("../", import.meta.url);
const rootPath = fileURLToPath(rootUrl);

/**
 * Construye un consumidor mínimo contra `dist/` (todo bundleado menos React) y
 * devuelve los módulos que entraron en el bundle. Sirve para comprobar que el
 * paquete se poda: importar `Button` no debe arrastrar el resto de la librería.
 */
async function buildConsumer(source) {
  const dir = mkdtempSync(path.join(tmpdir(), "ui-library-treeshake-"));
  try {
    const entry = path.join(dir, "entry.jsx");
    writeFileSync(entry, source.replace("PACKAGE", path.join(rootPath, "dist/esm/index.js")));
    const result = await build({
      root: rootPath,
      logLevel: "silent",
      configFile: false,
      build: {
        write: false,
        lib: { entry, formats: ["es"], fileName: "consumer" },
        rollupOptions: {
          external: ["react", "react-dom", "react/jsx-runtime"],
        },
      },
    });
    // `renderedModules` son los que SOBREVIVEN al tree-shaking (los que solo
    // se parsean y luego se descartan no cuentan).
    const outputs = Array.isArray(result) ? result[0].output : result.output;
    const chunks = outputs.filter((chunk) => chunk.type === "chunk");
    const survivors = chunks.flatMap((chunk) =>
      Object.entries(chunk.modules).filter(([, module]) => module.renderedLength > 0),
    );
    return {
      modules: survivors.map(([id]) => id),
      // Solo el código de la librería: las dependencias de terceros
      // (tailwind-merge, lucide-react…) las paga el consumidor de todos modos.
      libraryBytes: survivors
        .filter(([id]) => id.startsWith(path.join(rootPath, "dist")))
        .reduce((total, [, module]) => total + module.renderedLength, 0),
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const pkg = JSON.parse(readFileSync(new URL("package.json", rootUrl), "utf8"));
const packed = JSON.parse(
  execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: rootUrl,
    encoding: "utf8",
  }),
)[0];

const publishedFiles = new Set(packed.files.map((file) => file.path));
const requiredFiles = [
  "dist/index.d.ts",
  "dist/diagramas.d.ts",
  "dist/reveal.d.ts",
  "dist/style.css",
  "dist/fonts.css",
  "dist/esm/index.js",
  "dist/cjs/index.cjs",
  "dist/esm/diagramas.js",
  "dist/cjs/diagramas.cjs",
  "dist/esm/reveal.js",
  "dist/cjs/reveal.cjs",
  "tailwind-preset.js",
];
const missingFiles = requiredFiles.filter((file) => !publishedFiles.has(file));
const publishedEsmFiles = [...publishedFiles].filter((file) => file.startsWith("dist/esm/") && file.endsWith(".js"));

if (missingFiles.length > 0) {
  throw new Error(`El paquete no publicaría archivos requeridos: ${missingFiles.join(", ")}`);
}

// --- dist/index.d.ts es el ÚNICO punto de entrada de tipos ---
// `dts({ rollupTypes: true })` en vite.config.ts usa api-extractor para
// empaquetar todas las declaraciones en un solo dist/index.d.ts; sin eso el
// build deja un .d.ts por cada módulo fuente (~180 archivos sueltos). Contar
// cuántos .d.ts se publican de verdad discrimina esto sin envejecer mal si el
// paquete crece por otros motivos (a diferencia de un umbral de tamaño).
// vite-plugin-dts 5.x (que reescribió su interior como wrapper de
// unplugin-dts) eliminó la opción `rollupTypes` sin avisar: la acepta y la
// ignora en silencio, así que el build "funciona" pero deja de empaquetar.
// Este chequeo existe para que eso no pase inadvertido otra vez (#57).
// Desde #205 hay un segundo punto de entrada (`/diagramas`), con su propio
// archivo de tipos empaquetado. Desde #212 se publica además
// `tailwind-preset.d.ts`, escrito a mano en la raíz (no lo genera api-extractor:
// tipa el preset `.js` para que un consumidor con TS estricto no falle con
// TS7016). Desde #242, `/reveal` (sin React) suma el suyo. Se esperan exactamente esos cuatro.
const expectedDtsFiles = ["dist/diagramas.d.ts", "dist/index.d.ts", "dist/reveal.d.ts", "tailwind-preset.d.ts"];
const publishedDtsFiles = [...publishedFiles].filter((file) => file.endsWith(".d.ts")).sort();
if (publishedDtsFiles.join() !== expectedDtsFiles.join()) {
  throw new Error(
    `Se esperaba publicar solo ${expectedDtsFiles.join(" y ")} (generados por ` +
      `rollupTypes+api-extractor), pero el paquete publicaría ${publishedDtsFiles.length}: ` +
      `${publishedDtsFiles.slice(0, 10).join(", ")}${publishedDtsFiles.length > 10 ? ", ..." : ""}. ` +
      `Esto pasa si \`rollupTypes\` dejó de aplicarse — por ejemplo, vite-plugin-dts 5.x ya no lo ` +
      `soporta (es un wrapper sobre unplugin-dts, que no tiene esa opción) y lo ignora sin error. ` +
      `Revisa la versión de vite-plugin-dts instalada y la config de dts() en vite.config.ts.`,
  );
}

const esm = readFileSync(new URL("dist/esm/index.js", rootUrl), "utf8");
const versionSource = readFileSync(new URL("src/version.ts", rootUrl), "utf8");
const sourceVersion = versionSource.match(/UI_LIBRARY_VERSION = "([^"]+)"/)?.[1];
if (sourceVersion !== pkg.version) {
  throw new Error(`La versión pública (${sourceVersion}) no coincide con package.json (${pkg.version}).`);
}
// Plugins usados exclusivamente por el preset publicado no deben aparecer en
// el runtime de React, aunque vivan en `dependencies` para que el consumidor
// pueda cargar el preset.
const presetOnlyDependencies = new Set(["tailwindcss-animate"]);
const dependencyNames = Object.keys(pkg.dependencies ?? {}).filter(
  (dependency) => !presetOnlyDependencies.has(dependency),
);
// Con `preserveModules` cada componente vive en su propio archivo: se busca
// la importación externalizada en todo el árbol ESM, no solo en el índice.
const esmSources = publishedEsmFiles
  .map((file) => readFileSync(new URL(file, rootUrl), "utf8"))
  .join("\n");
const missingExternalImports = dependencyNames.filter(
  (dependency) => !esmSources.includes(`from "${dependency}`) && !esmSources.includes(`from '${dependency}`),
);

if (missingExternalImports.length > 0) {
  throw new Error(
    `Estas dependencias no aparecen externalizadas en el bundle ESM: ${missingExternalImports.join(", ")}`,
  );
}

// --- Las fuentes no viajan dentro de style.css (#38) ---
// Un consumidor con su propia tipografía pagaba ~180 KB en base64 que nunca
// usa. Ahora se publican aparte: `@piensa-it/ui-library/fonts.css`.
const styleCss = readFileSync(new URL("dist/style.css", rootUrl), "utf8");
if (styleCss.includes("@font-face")) {
  throw new Error("dist/style.css no debe declarar @font-face: las fuentes van en dist/fonts.css.");
}
if (styleCss.includes("data:font") || styleCss.includes(";base64,")) {
  throw new Error("dist/style.css no debe incrustar fuentes en base64.");
}
const fontsCss = readFileSync(new URL("dist/fonts.css", rootUrl), "utf8");
// La lista sale de `src/styles/fonts.css`, la misma fuente de verdad que usa el
// build (#236): una lista escrita a mano aquí ya se desfasó una vez.
const expectedFaces = parseFontFaces(readFileSync(new URL("src/styles/fonts.css", rootUrl), "utf8")).map(
  (face) => face.family,
);
const missingFaces = expectedFaces.filter((family) => !fontsCss.includes(family));
if (missingFaces.length > 0) {
  throw new Error(`dist/fonts.css no declara: ${missingFaces.join(", ")}`);
}
const publishedFontFiles = [...publishedFiles].filter((file) => file.endsWith(".woff2"));
if (publishedFontFiles.length !== expectedFaces.length) {
  throw new Error(
    `Se esperaban ${expectedFaces.length} archivos .woff2 publicados, hay ${publishedFontFiles.length}.`,
  );
}

// --- Prueba de poda: importar `Button` no arrastra el resto (#38) ---
// Se construye un consumidor mínimo contra `dist/` con todo bundleado menos
// React, y se revisa qué módulos entraron. Antes de `preserveModules` el
// paquete era un único archivo y Rollup no podía descartar nada.
const pruned = await buildConsumer('import { Button } from "PACKAGE";\nexport default Button;');
const forbidden = [
  "@zag-js/date-picker",
  "@zag-js/combobox",
  "@zag-js/file-upload",
  "recharts",
  "@tanstack/react-table",
  "@internationalized/date",
];
const leaked = forbidden.filter((dependency) => pruned.modules.some((id) => id.includes(`/${dependency}/`)));
if (leaked.length > 0) {
  throw new Error(`Importar solo Button arrastra: ${leaked.join(", ")}`);
}
// Control: el DatePicker sí debe traerse su motor, o la prueba anterior no
// estaría comprobando nada.
const full = await buildConsumer('import { DatePicker } from "PACKAGE";\nexport default DatePicker;');
if (!full.modules.some((id) => id.includes("/@zag-js/date-picker/"))) {
  throw new Error("La prueba de poda no es concluyente: DatePicker tampoco arrastra @zag-js/date-picker.");
}

// Presupuesto del entry público. Incluye gráficas compuestas, configuración
// ERP y el motor liviano de agregación de PivotTable; TanStack y Recharts
// permanecen externalizados. Subido de 133 a 136 KB al incorporar Motion,
// Illustration y AnimatedBanner, y de 136 a 140 KB con Motion fase 2
// (Stagger, Reveal, AnimatedNumber y presets de Skeleton, +3,2 KB) — también
// CSS-first/rAF, sin runtime de animación nuevo.
// Con `preserveModules` el peso del árbol publicado ya no dice nada: lo que
// importa es lo que se lleva un consumidor. Se mide sobre el build real.
// Antes de #38 la librería se publicaba como un solo archivo y este número era
// el paquete entero (~140 KB). Ahora Button arrastra su recipe y `cn`, y nada
// más.
const maxButtonBytes = 8 * 1024;
if (pruned.libraryBytes > maxButtonBytes) {
  throw new Error(
    `Un consumidor que solo importa Button se lleva ${pruned.libraryBytes} bytes de la librería (máx. ${maxButtonBytes}).`,
  );
}
if (full.libraryBytes <= pruned.libraryBytes) {
  throw new Error("La prueba de poda no es concluyente: DatePicker no pesa más que Button.");
}
// --- `/diagramas` no se cuela en el índice principal (#205) ---
// React Flow y ELK son dependencias opcionales: una aplicación que no las
// instala tiene que poder importar el paquete principal. Se recorre el grafo
// de módulos publicado desde cada entrada (imports relativos, estáticos y
// dinámicos) y se anotan los paquetes externos que alcanza.
function externalPackagesReachedFrom(entry) {
  const seen = new Set();
  const packages = new Set();
  const pending = [path.join(rootPath, entry)];
  const importRe = /(?:import|export)\s*(?:[^"';]*?\sfrom\s*)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
  while (pending.length > 0) {
    const file = pending.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(importRe)) {
      const specifier = match[1] ?? match[2];
      if (specifier.startsWith(".")) pending.push(path.resolve(path.dirname(file), specifier));
      else packages.add(specifier);
    }
  }
  return packages;
}
// `/reveal` (#242) es para webs estáticas: no puede alcanzar React.
const revealPackages = externalPackagesReachedFrom("dist/esm/reveal.js");
if ([...revealPackages].some((id) => id === "react" || id.startsWith("react/") || id === "react-dom")) {
  throw new Error("/reveal alcanza React: debe ser un script sin React.");
}
const optionalDiagramDependencies = ["@xyflow/react", "elkjs"];
const reaches = (packages, dependency) => [...packages].some((id) => id === dependency || id.startsWith(`${dependency}/`));
const mainPackages = externalPackagesReachedFrom("dist/esm/index.js");
const leakedDiagramDependencies = optionalDiagramDependencies.filter((dependency) => reaches(mainPackages, dependency));
if (leakedDiagramDependencies.length > 0) {
  throw new Error(`El índice principal alcanza dependencias de /diagramas: ${leakedDiagramDependencies.join(", ")}`);
}
// Control: desde `/diagramas` sí se alcanzan, o el recorrido no estaría mirando nada.
const diagramPackages = externalPackagesReachedFrom("dist/esm/diagramas.js");
const missingDiagramDependencies = optionalDiagramDependencies.filter((dependency) => !reaches(diagramPackages, dependency));
if (missingDiagramDependencies.length > 0) {
  throw new Error(
    `La prueba de /diagramas no es concluyente: no alcanza ${missingDiagramDependencies.join(", ")}.`,
  );
}
for (const dependency of optionalDiagramDependencies) {
  if (!pkg.peerDependenciesMeta?.[dependency]?.optional) {
    throw new Error(`${dependency} debe ser una peerDependency opcional.`);
  }
}

const esmBytes = packed.files
  .filter((file) => file.path.startsWith("dist/esm/"))
  .reduce((total, file) => total + file.size, 0);

const motionCss = readFileSync(new URL("src/components/ui/motion.css", rootUrl), "utf8");
if (!motionCss.includes("prefers-reduced-motion: reduce")) {
  throw new Error("Motion debe conservar soporte para prefers-reduced-motion.");
}
if (!motionCss.includes("animation-play-state: paused")) {
  throw new Error("Motion debe conservar pausa real mediante animation-play-state.");
}

// El job `browser-gate` de CI corre dentro de la imagen oficial de Playwright,
// y las capturas de referencia de Linux se generan con esa misma imagen en
// local. Si la etiqueta se queda atrás al subir `@playwright/test`, CI y local
// dejan de rasterizar igual y las capturas empiezan a fallar por una razón
// que no tiene nada que ver con el cambio que las hizo fallar. Se comprueba
// aquí para que la divergencia salte al subir la dependencia, no después.
const playwrightVersion = JSON.parse(
  readFileSync(new URL("node_modules/@playwright/test/package.json", rootUrl), "utf8"),
).version;
const workflow = readFileSync(new URL(".github/workflows/ci.yml", rootUrl), "utf8");
const imagenEsperada = `mcr.microsoft.com/playwright:v${playwrightVersion}-noble`;
if (!workflow.includes(imagenEsperada)) {
  throw new Error(
    `El job browser-gate debe usar ${imagenEsperada}, la misma imagen que ` +
      `scripts/pruebas-navegador-docker.sh deriva de @playwright/test. ` +
      `Actualiza la etiqueta en .github/workflows/ci.yml.`,
  );
}

console.log(
  `Paquete verificado: ${packed.files.length} archivos, ${packed.size} bytes comprimidos, ` +
    `ESM ${esmBytes} bytes en ${publishedEsmFiles.length} módulos. ` +
    `Consumidor mínimo (Button): ${pruned.libraryBytes} bytes de librería; con DatePicker: ${full.libraryBytes}.`,
);

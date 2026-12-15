import { defineConfig, type PluginOption } from "vite";
import react from "@vitejs/plugin-react-swc";
import dts from "vite-plugin-dts";
import path from "path";
import { fileURLToPath } from "url";
import { readFileSync } from "fs";
import { parseFontFaces } from "./scripts/font-faces.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.resolve(__dirname, "package.json"), "utf-8"));

// Cualquier dependency/peerDependency del package.json se externaliza: la
// librería no debe empaquetar React ni sus propias dependencias (Radix,
// framer-motion, etc.) dentro del bundle — cada repo consumidor las
// resuelve desde su propio node_modules. Esto mantiene el paquete liviano
// y evita duplicados/versiones cruzadas en runtime.
const externalDeps = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
];

// Rollup compara strings de `external` de forma exacta. Ark UI y otros
// paquetes se importan mediante subpaths (`@ark-ui/react/dialog`), así que
// externalizar solo el nombre raíz terminaría incluyendo esos módulos en el
// bundle. Esta función cubre tanto el paquete como cualquiera de sus subpaths.
const isExternalDependency = (id: string) =>
  externalDeps.some((dependency) => id === dependency || id.startsWith(`${dependency}/`));

/**
 * Las tres fuentes variables pesan ~180 KB en base64 y viajaban dentro de
 * `dist/style.css`, aunque el consumidor use su propia tipografía (#38). Este
 * plugin las publica aparte: los `.woff2` como archivos y `dist/fonts.css`
 * apuntando a ellos, para importar a voluntad
 * (`@piensa-it/ui-library/fonts.css`). La lista se lee de `src/styles/fonts.css`
 * (única fuente de verdad, #236): no se mantiene a mano.
 */
const FONT_FACES = parseFontFaces(
  readFileSync(path.resolve(__dirname, "src/styles/fonts.css"), "utf-8"),
);
const fontsStylesheet = (): PluginOption => ({
  name: "ui-library-fonts-stylesheet",
  apply: "build",
  generateBundle() {
    const rules = FONT_FACES.map(({ family, weight, file, format }) => {
      const source = path.resolve(__dirname, "node_modules", file);
      const fileName = `fonts/${path.basename(file)}`;
      this.emitFile({ type: "asset", fileName, source: readFileSync(source) });
      return [
        "@font-face {",
        `  font-family: "${family}";`,
        "  font-style: normal;",
        "  font-display: swap;",
        `  font-weight: ${weight};`,
        `  src: url("./${fileName}") format("${format}");`,
        "}",
      ].join("\n");
    });
    this.emitFile({
      type: "asset",
      fileName: "fonts.css",
      source: `/** Subsets latinos autoalojados; cubren español sin descargar scripts externos. */\n${rules.join("\n\n")}\n`,
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    fontsStylesheet(),
    // Genera dist/index.d.ts a partir de src/index.ts. Se omite en modo
    // "development" (npm run build:dev) para acelerar el ciclo local.
    mode !== "development" &&
      dts({
        tsconfigPath: "./tsconfig.app.json",
        include: ["src"],
        exclude: ["src/**/*.test.*", "src/test/**", "src/App.tsx", "src/main.tsx"],
        rollupTypes: true,
        insertTypesEntry: true,
      }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    lib: {
      // Tres entradas: el índice, `/diagramas` (#205), que es la única que
      // importa React Flow y ELK, y `/reveal` (#242), sin React. Con `preserveModules` comparten los módulos
      // comunes (Button, Icon…) sin duplicarlos.
      entry: {
        index: path.resolve(__dirname, "src/index.ts"),
        diagramas: path.resolve(__dirname, "src/diagramas.ts"),
        reveal: path.resolve(__dirname, "src/reveal.ts"),
      },
      name: "PiensaItUiLibrary",
      formats: ["es", "cjs"],
      // Desde Vite 6 el CSS de una librería se nombra a partir del `fileName`
      // de la entrada (daría `ui-library.css`). Se fija explícitamente para
      // seguir emitiendo `dist/style.css`, que es la ruta que package.json
      // publica como "./styles.css" y la que ya importan los consumidores.
      cssFileName: "style",
    },
    rollupOptions: {
      external: isExternalDependency,
      // Un módulo por archivo fuente (`preserveModules`) en vez de un único
      // bundle: así el bundler del consumidor poda a nivel de módulo y quien
      // importa solo `Button` no arrastra `@zag-js/date-picker` ni Recharts
      // (#38). `sideEffects` en package.json solo marca el CSS, así que cada
      // módulo JS sin uso se descarta entero aunque tenga `cva(...)` o
      // `createContext` a nivel superior. La importación pública sigue siendo
      // desde la raíz del paquete: `dist/esm/index.js` reexporta todo.
      output: [
        {
          format: "es",
          dir: "dist",
          entryFileNames: "esm/[name].js",
          preserveModules: true,
          preserveModulesRoot: "src",
          exports: "named",
        },
        {
          format: "cjs",
          dir: "dist",
          entryFileNames: "cjs/[name].cjs",
          preserveModules: true,
          preserveModulesRoot: "src",
          exports: "named",
        },
      ],
    },
    sourcemap: true,
    // El CSS de todos los componentes se emite consolidado como
    // dist/style.css (ver "exports" -> "./styles.css" en package.json).
    cssCodeSplit: false,
    // public/ (favicon del playground, etc.) solo se sirve en `npm run dev`;
    // no debe copiarse a dist/ ni publicarse dentro del paquete npm.
    copyPublicDir: false,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    coverage: {
      // Vitest 4 trae `all: true` por defecto: sin esto el informe solo
      // contaría los archivos que algún test llega a importar, y un
      // componente sin ninguna prueba no bajaría la cifra — la razón por la
      // que la 86,62% de la incidencia original (#51) no reflejaba la
      // realidad. `all: true` es explícito aquí para que quede claro que es
      // intencional, no un valor por defecto silencioso.
      all: true,
      // El playground (src/App.tsx, no se publica) y los ejemplos de
      // src/docs/example/** no son parte del contrato público: incluirlos
      // arrastra la cifra sin decir nada sobre qué tan protegida está la
      // librería (#51).
      exclude: ["src/App.tsx", "src/main.tsx", "src/docs/example/**"],
      // Partidos de la cifra real medida tras excluir playground y ejemplos
      // (`npm run test:coverage`, 2026-09-09: 93,23% sentencias / 84,72%
      // ramas / 89,49% funciones / 95,03% líneas), no de un número redondo
      // inventado (#51). Bajarlos requiere justificar por qué en el PR que
      // los toque.
      thresholds: {
        statements: 93,
        branches: 84,
        functions: 89,
        lines: 95,
      },
    },
  },
}));

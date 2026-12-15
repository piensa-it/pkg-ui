/**
 * Lee los bloques `@font-face` de `src/styles/fonts.css` — la única fuente de
 * verdad de las fuentes autoalojadas (#236). `vite.config.ts` lo usa para
 * publicar los `.woff2` y `dist/fonts.css`, así que declarar una fuente nueva
 * en ese CSS basta para que se publique.
 *
 * @param {string} css contenido de fonts.css
 * @returns {{ family: string, weight: string, file: string, format: string }[]}
 *   `file` es la ruta del `.woff2` relativa a `node_modules`.
 */
export function parseFontFaces(css) {
  const faces = [];
  for (const [, body] of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const family = body.match(/font-family:\s*"([^"]+)"/)?.[1];
    const weight = body.match(/font-weight:\s*([^;]+);/)?.[1].trim();
    const src = body.match(/src:\s*url\("([^"]+)"\)\s*format\("([^"]+)"\)/);
    if (!family || !weight || !src) {
      throw new Error(`@font-face incompleto en fonts.css: ${body.trim()}`);
    }
    faces.push({ family, weight, file: src[1], format: src[2] });
  }
  return faces;
}

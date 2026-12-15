/**
 * Lo que el sistema de diseño trae de fábrica y un panel de apariencia puede
 * ofrecer: las seis paletas y los cuatro presets tipográficos, con su nombre.
 */
/** Las nueve paletas incluidas, con su nombre. */
export const BUNDLED_PALETTES: readonly { id: string; label: string }[] = [
  { id: "indigo", label: "Índigo" },
  { id: "ocean", label: "Océano" },
  { id: "violet", label: "Violeta" },
  { id: "emerald", label: "Esmeralda" },
  { id: "ruby", label: "Rubí" },
  { id: "amber", label: "Ámbar" },
  { id: "cyan", label: "Cian" },
  { id: "sun", label: "Sol" },
  { id: "stage", label: "Escenario" },
];

/** Los cinco presets tipográficos, con su nombre. */
export const FONT_PRESETS: readonly { id: string; label: string }[] = [
  { id: "geist", label: "Geist" },
  { id: "inter", label: "Inter" },
  { id: "dm-sans", label: "DM Sans" },
  { id: "system", label: "Del sistema" },
  { id: "anton", label: "Anton (titulares)" },
];

/**
 * Los seis estilos visuales, con su nombre. `classic` es el de fábrica y
 * no redefine ningún token. Ver `looks.css`.
 */
export const BUNDLED_LOOKS: readonly { id: string; label: string }[] = [
  { id: "classic", label: "Clásico" },
  { id: "soft", label: "Suave" },
  { id: "deep", label: "Profundo" },
  { id: "flat", label: "Plano" },
  { id: "poster", label: "Afiche" },
  { id: "poster-paper", label: "Afiche en papel" },
];

export const ACCENT_STORAGE_KEY = "gym-mate-pro:accent-theme";

export type AccentThemeId =
  | "volt"
  | "coral"
  | "teal"
  | "violet"
  | "grey"
  | "coffee"
  | "sand";

export interface AccentThemeOption {
  id: AccentThemeId;
  name: string;
  description: string;
  swatch: string;
  swatchInk: string;
  secondarySwatch: string;
}

export const ACCENT_THEMES: AccentThemeOption[] = [
  {
    id: "volt",
    name: "Volt",
    description: "Original energy",
    swatch: "#B8F135",
    swatchInk: "#0B0D0F",
    secondarySwatch: "#FF5A3C",
  },
  {
    id: "coral",
    name: "Coral Energy",
    description: "Warm and bold",
    swatch: "#FF5A3C",
    swatchInk: "#1A0D08",
    secondarySwatch: "#2DD4BF",
  },
  {
    id: "teal",
    name: "Ocean Teal",
    description: "Cool and calm",
    swatch: "#2DD4BF",
    swatchInk: "#04211D",
    secondarySwatch: "#FF5A3C",
  },
  {
    id: "violet",
    name: "Royal Violet",
    description: "Premium purple",
    swatch: "#A78BFA",
    swatchInk: "#1E1033",
    secondarySwatch: "#FF5A3C",
  },
  {
    id: "grey",
    name: "Cool Grey",
    description: "Silver neutral",
    swatch: "#CBD5E1",
    swatchInk: "#111827",
    secondarySwatch: "#FF5A3C",
  },
  {
    id: "coffee",
    name: "Coffee",
    description: "Warm brown tan",
    swatch: "#C68B4E",
    swatchInk: "#241305",
    secondarySwatch: "#FB7185",
  },
  {
    id: "sand",
    name: "Sand",
    description: "Soft warm beige",
    swatch: "#E7C98F",
    swatchInk: "#2A1D08",
    secondarySwatch: "#FB7185",
  },
];

export function isAccentThemeId(value: string | null | undefined): value is AccentThemeId {
  return ACCENT_THEMES.some((theme) => theme.id === value);
}

export function getStoredAccentTheme(): AccentThemeId {
  if (typeof window === "undefined") return "volt";
  try {
    const stored = window.localStorage.getItem(ACCENT_STORAGE_KEY);
    return isAccentThemeId(stored) ? stored : "volt";
  } catch {
    return "volt";
  }
}

export function applyAccentTheme(theme: AccentThemeId, persist = true) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.accent = theme;
  }
  if (persist && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, theme);
    } catch {
      // The theme still applies for this session if storage is unavailable.
    }
  }
}

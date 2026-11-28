export interface NeumorphicPalette {
  bg: string;
  surface: string;
  surfaceSubtle: string;
  shadowDark: string;
  shadowLight: string;
  borderLight: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  primaryText: string;
  primarySoft: string;
  primarySoftText: string;
  aiAccent: string;
  aiAccentHover: string;
  aiSoft: string;
  aiSoftText: string;
  danger: string;
  dangerSoft: string;
  dangerText: string;
}

/**
 * High-contrast Light Neumorphic ("Soft UI") palette.
 * Contrast ratios on #E6ECF2 / #EBF0F5:
 * - textPrimary (#0F172A): ~14.2:1 (WCAG AAA)
 * - textSecondary (#334155): ~8.4:1 (WCAG AAA)
 * - textMuted (#475569): ~5.8:1 (WCAG AA+)
 * - primary (#0F766E) with #FFFFFF: ~5.5:1 (WCAG AA)
 * - aiAccent (#4F46E5) with #FFFFFF: ~6.3:1 (WCAG AA)
 */
export const neumorphicLight: NeumorphicPalette = {
  bg: "#E6ECF2",
  surface: "#EBF0F5",
  surfaceSubtle: "#DFE6EE",
  shadowDark: "#BFC9D6",
  shadowLight: "#FFFFFF",
  borderLight: "rgba(255, 255, 255, 0.8)",
  borderSubtle: "#CBD5E1",
  textPrimary: "#0F172A",
  textSecondary: "#334155",
  textMuted: "#475569",
  primary: "#0F766E",
  primaryHover: "#115E59",
  primaryText: "#FFFFFF",
  primarySoft: "#CCFBF1",
  primarySoftText: "#115E59",
  aiAccent: "#4F46E5",
  aiAccentHover: "#4338CA",
  aiSoft: "#E0E7FF",
  aiSoftText: "#312E81",
  danger: "#B91C1C",
  dangerSoft: "#FEE2E2",
  dangerText: "#7F1D1D",
};

export const neumorphicDark: NeumorphicPalette = {
  bg: "#1E2430",
  surface: "#232A38",
  surfaceSubtle: "#181D27",
  shadowDark: "#12161E",
  shadowLight: "#2C3546",
  borderLight: "rgba(255, 255, 255, 0.08)",
  borderSubtle: "#334155",
  textPrimary: "#F8FAFC",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
  primary: "#14B8A6",
  primaryHover: "#0D9488",
  primaryText: "#042F2E",
  primarySoft: "#134E4A",
  primarySoftText: "#CCFBF1",
  aiAccent: "#818CF8",
  aiAccentHover: "#6366F1",
  aiSoft: "#312E81",
  aiSoftText: "#E0E7FF",
  danger: "#EF4444",
  dangerSoft: "#450A0A",
  dangerText: "#FECACA",
};

export type PriorityKey = "High" | "Medium" | "Low" | "None";

export interface PriorityToken {
  label: string;
  accent: string;
  softBg: string;
  text: string;
  border: string;
}

export const priorityTokens: Record<PriorityKey, PriorityToken> = {
  High: {
    label: "High",
    accent: "#DC2626",
    softBg: "#FEE2E2",
    text: "#7F1D1D",
    border: "#EF4444",
  },
  Medium: {
    label: "Medium",
    accent: "#D97706",
    softBg: "#FEF3C7",
    text: "#78350F",
    border: "#F59E0B",
  },
  Low: {
    label: "Low",
    accent: "#0284C7",
    softBg: "#E0F2FE",
    text: "#0C4A6E",
    border: "#0EA5E9",
  },
  None: {
    label: "Normal",
    accent: "#64748B",
    softBg: "#E2E8F0",
    text: "#1E293B",
    border: "#94A3B8",
  },
};

export type TagKey = "work" | "personal" | "idea";

export interface TagToken {
  id: TagKey;
  label: string;
  bg: string;
  text: string;
  border: string;
  activeBg: string;
  activeText: string;
  dot: string;
}

export const tagTokens: Record<TagKey, TagToken> = {
  work: {
    id: "work",
    label: "Work",
    bg: "#DBEAFE",
    text: "#1E3A8A",
    border: "#93C5FD",
    activeBg: "#1D4ED8",
    activeText: "#FFFFFF",
    dot: "#2563EB",
  },
  personal: {
    id: "personal",
    label: "Personal",
    bg: "#FCE7F3",
    text: "#831843",
    border: "#F9A8D4",
    activeBg: "#BE185D",
    activeText: "#FFFFFF",
    dot: "#DB2777",
  },
  idea: {
    id: "idea",
    label: "Ideas",
    bg: "#FEF3C7",
    text: "#78350F",
    border: "#FCD34D",
    activeBg: "#B45309",
    activeText: "#FFFFFF",
    dot: "#D97706",
  },
};

export type NoteColorKey = "default" | "green" | "red" | "blue" | "yellow";

export interface NoteColorToken {
  key: NoteColorKey;
  bg: string;
  text: string;
  muted: string;
  border: string;
  swatch: string;
}

export const noteColorTokens: Record<NoteColorKey, NoteColorToken> = {
  default: {
    key: "default",
    bg: "#EBF0F5",
    text: "#0F172A",
    muted: "#334155",
    border: "#CBD5E1",
    swatch: "#CBD5E1",
  },
  green: {
    key: "green",
    bg: "#DCFCE7",
    text: "#064E3B",
    muted: "#065F46",
    border: "#86EFAC",
    swatch: "#22C55E",
  },
  red: {
    key: "red",
    bg: "#FFE4E6",
    text: "#881337",
    muted: "#9F1239",
    border: "#FDA4AF",
    swatch: "#F43F5E",
  },
  blue: {
    key: "blue",
    bg: "#DBEAFE",
    text: "#1E3A8A",
    muted: "#1E40AF",
    border: "#93C5FD",
    swatch: "#3B82F6",
  },
  yellow: {
    key: "yellow",
    bg: "#FEF9C3",
    text: "#713F12",
    muted: "#854D0E",
    border: "#FDE047",
    swatch: "#EAB308",
  },
};

export const getPriorityToken = (priority?: string | null): PriorityToken => {
  if (priority === "High" || priority === "Medium" || priority === "Low") {
    return priorityTokens[priority];
  }
  return priorityTokens.None;
};

export const getNoteColorToken = (color?: string | null): NoteColorToken => {
  if (
    color === "green" ||
    color === "red" ||
    color === "blue" ||
    color === "yellow"
  ) {
    return noteColorTokens[color];
  }
  return noteColorTokens.default;
};

export const parseTagsArray = (tags: unknown): TagKey[] => {
  if (!tags) return [];
  const rawList: string[] = Array.isArray(tags)
    ? tags.map(String)
    : typeof tags === "string"
    ? tags.split(",")
    : typeof tags === "object"
    ? Object.values(tags as Record<string, unknown>).map(String)
    : [];

  return rawList
    .map((t) => t.trim().toLowerCase())
    .filter(
      (t): t is TagKey => t === "work" || t === "personal" || t === "idea"
    );
};

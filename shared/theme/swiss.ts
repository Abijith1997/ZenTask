export interface SwissPalette {
  black: string;
  white: string;
  paper: string;
  grey: string;
  tan: string;
  textSecondary: string;
  rule: string;
  hoverDark: string;
}

/**
 * Swiss International Style Palette
 * Contrast ratios:
 * - black (#000000) on white (#FFFFFF): 21:1 (WCAG AAA)
 * - black (#000000) on paper (#F5F1E8): 18.7:1 (WCAG AAA)
 * - textSecondary (#4B5563) on white (#FFFFFF): 7.5:1 (WCAG AAA)
 * - textSecondary (#4B5563) on paper (#F5F1E8): 6.7:1 (WCAG AA+)
 * Note: grey (#808080) and tan (#B38B6D) are used strictly for dividers/rules/accents, NEVER text.
 */
export const swissPalette: SwissPalette = {
  black: "#000000",
  white: "#FFFFFF",
  paper: "#F5F1E8",
  grey: "#808080",
  tan: "#B38B6D",
  textSecondary: "#4B5563",
  rule: "#E5E7EB",
  hoverDark: "#1F2937",
};

export type PriorityKey = "High" | "Medium" | "Low" | "None";

export interface PriorityToken {
  label: string;
  ruleColor: string;
  bg: string;
  text: string;
  border: string;
}

export const priorityTokens: Record<PriorityKey, PriorityToken> = {
  High: {
    label: "HIGH",
    ruleColor: "#000000",
    bg: "#000000",
    text: "#FFFFFF",
    border: "#000000",
  },
  Medium: {
    label: "MEDIUM",
    ruleColor: "#B38B6D",
    bg: "#F5F1E8",
    text: "#000000",
    border: "#000000",
  },
  Low: {
    label: "LOW",
    ruleColor: "#808080",
    bg: "#FFFFFF",
    text: "#4B5563",
    border: "#808080",
  },
  None: {
    label: "STANDARD",
    ruleColor: "#E5E7EB",
    bg: "#FFFFFF",
    text: "#4B5563",
    border: "#E5E7EB",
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
  indicator: string;
}

export const tagTokens: Record<TagKey, TagToken> = {
  work: {
    id: "work",
    label: "Work",
    bg: "#FFFFFF",
    text: "#000000",
    border: "#000000",
    activeBg: "#000000",
    activeText: "#FFFFFF",
    indicator: "#000000",
  },
  personal: {
    id: "personal",
    label: "Personal",
    bg: "#F5F1E8",
    text: "#000000",
    border: "#B38B6D",
    activeBg: "#000000",
    activeText: "#FFFFFF",
    indicator: "#B38B6D",
  },
  idea: {
    id: "idea",
    label: "Ideas",
    bg: "#FFFFFF",
    text: "#4B5563",
    border: "#808080",
    activeBg: "#000000",
    activeText: "#FFFFFF",
    indicator: "#808080",
  },
};

export type NoteColorKey = "default" | "green" | "red" | "blue" | "yellow";

export interface NoteColorToken {
  key: NoteColorKey;
  name: string;
  bg: string;
  text: string;
  muted: string;
  topRule: string;
  swatch: string;
}

export const noteColorTokens: Record<NoteColorKey, NoteColorToken> = {
  default: {
    key: "default",
    name: "White",
    bg: "#FFFFFF",
    text: "#000000",
    muted: "#4B5563",
    topRule: "#000000",
    swatch: "#FFFFFF",
  },
  yellow: {
    key: "yellow",
    name: "Warm Paper",
    bg: "#F5F1E8",
    text: "#000000",
    muted: "#4B5563",
    topRule: "#B38B6D",
    swatch: "#F5F1E8",
  },
  red: {
    key: "red",
    name: "Terracotta Rule",
    bg: "#F5F1E8",
    text: "#000000",
    muted: "#4B5563",
    topRule: "#000000",
    swatch: "#B38B6D",
  },
  green: {
    key: "green",
    name: "Stone Rule",
    bg: "#FFFFFF",
    text: "#000000",
    muted: "#4B5563",
    topRule: "#808080",
    swatch: "#808080",
  },
  blue: {
    key: "blue",
    name: "Ink Rule",
    bg: "#F5F1E8",
    text: "#000000",
    muted: "#4B5563",
    topRule: "#000000",
    swatch: "#000000",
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

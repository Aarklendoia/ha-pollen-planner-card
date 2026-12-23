/** Atmo France's pollen index: its six levels and their official colours. */
export const LEVELS = [1, 2, 3, 4, 5, 6] as const;

const COLORS: Record<number, string> = {
  1: "#50f0e6",
  2: "#50ccaa",
  3: "#f0e641",
  4: "#ff5050",
  5: "#960032",
  6: "#803399",
};

export const levelColor = (level: number | null | undefined): string =>
  (level && COLORS[level]) || "var(--disabled-text-color, #bdbdbd)";

/** Text that stays readable on the level's colour. */
export const levelInk = (level: number | null | undefined): string =>
  level && level >= 5 ? "#fff" : "#1c1c1c";

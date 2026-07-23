import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type Season = "SPRING" | "SUMMER" | "AUTUMN" | "WINTER";

export const SEASONS: Season[] = ["SPRING", "SUMMER", "AUTUMN", "WINTER"];

export const SEASON_LABELS: Record<Season, string> = {
  SPRING: "Spring",
  SUMMER: "Summer",
  AUTUMN: "Autumn",
  WINTER: "Winter",
};

export const SEASON_GRADIENTS: Record<Season, string> = {
  SPRING: "linear-gradient(135deg, #D6E4ED 0%, #E8D7D1 100%)",
  SUMMER: "linear-gradient(135deg, #F7EBE1 0%, #C5D3C2 100%)",
  AUTUMN: "linear-gradient(135deg, #C8B6A6 0%, #7C6A58 100%)",
  WINTER: "linear-gradient(135deg, #4A3B32 0%, #A4907C 100%)",
};

interface SeasonContextValue {
  season: Season;
  setSeason: (s: Season) => void;
  cycleSeason: () => void;
}

const SeasonContext = createContext<SeasonContextValue | null>(null);

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState<Season>("SPRING");

  const cycleSeason = useCallback(() => {
    setSeason((prev) => {
      const idx = SEASONS.indexOf(prev);
      return SEASONS[(idx + 1) % SEASONS.length];
    });
  }, []);

  return (
    <SeasonContext.Provider value={{ season, setSeason, cycleSeason }}>
      {children}
    </SeasonContext.Provider>
  );
}

export function useSeason() {
  const ctx = useContext(SeasonContext);
  if (!ctx) throw new Error("useSeason must be used within SeasonProvider");
  return ctx;
}

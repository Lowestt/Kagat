export type BiteLevel = "hot" | "good" | "fair" | "low"

export function biteLevel(score: number): BiteLevel {
  if (score >= 80) return "hot"
  if (score >= 60) return "good"
  if (score >= 40) return "fair"
  return "low"
}

export const biteLabel: Record<BiteLevel, string> = {
  hot: "Hot bite",
  good: "Good",
  fair: "Fair",
  low: "Slow",
}

export const biteClasses: Record<BiteLevel, string> = {
  hot: "bg-hot text-hot-foreground",
  good: "bg-good text-primary-foreground",
  fair: "bg-fair text-white",
  low: "bg-low text-low-foreground",
}

import { biteClasses, biteLevel } from "@/lib/bite"
import { cn } from "@/lib/utils"

type Props = { score: number; size?: "sm" | "md" | "lg"; shape?: "circle" | "square"; className?: string }

const sizes = {
  sm: "size-10 text-sm",
  md: "size-16 text-2xl",
  lg: "size-20 text-3xl",
}

export function BiteScore({ score, size = "md", shape = "square", className }: Props) {
  return (
    <span
      role="img"
      aria-label={`Bite score ${score} out of 100`}
      className={cn(
        "tabular inline-grid shrink-0 place-items-center font-heading font-extrabold",
        shape === "circle" ? "rounded-full" : "rounded-2xl",
        sizes[size],
        biteClasses[biteLevel(score)],
        className,
      )}
    >
      {score}
    </span>
  )
}

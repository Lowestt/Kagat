import { Crown } from "lucide-react"
import { cn } from "@/lib/utils"

export function ProBadge({ className, label = "PRO" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-full bg-pro px-2 text-[0.6875rem] font-extrabold tracking-wide text-pro-foreground",
        className,
      )}
    >
      <Crown className="size-3" aria-hidden="true" />
      {label}
    </span>
  )
}

import { cn } from "@/lib/utils"

/** Kagat mark: a fish hook rising out of a wave. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden="true">
      <rect width="40" height="40" rx="12" className="fill-primary" />
      <path
        d="M22 8v14.5a5.5 5.5 0 1 1-11 0v-2.5l-2.5 2.5"
        fill="none"
        stroke="var(--pro)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="8" r="2" fill="var(--pro)" />
      <path
        d="M4 31c3 0 3-2.5 6-2.5s3 2.5 6 2.5 3-2.5 6-2.5 3 2.5 6 2.5 3-2.5 6-2.5"
        fill="none"
        stroke="white"
        strokeOpacity=".9"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-heading text-xl font-extrabold tracking-tight">
        kagat<span className="text-hot">.</span>
      </span>
    </span>
  )
}

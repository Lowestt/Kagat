import { useState } from "react"
import type { ReactNode } from "react"
import { photoUrl } from "@/data/photos"
import type { Photo } from "@/data/photos"
import { cn } from "@/lib/utils"

/**
 * Image area. With `photo` it shows the real photo (fading in over a brand gradient
 * while it loads); without one it falls back to the illustrated gradient.
 */
export function Scene({
  variant = "sea",
  className,
  children,
  label,
  photo,
  width = 480,
  height,
  credit = false,
  priority = false,
}: {
  variant?: "sea" | "dawn" | "mangrove" | "lure"
  className?: string
  children?: ReactNode
  label?: string
  photo?: Photo
  /** Display width in CSS px; the image is requested at 2x for sharp screens. */
  width?: number
  height?: number
  credit?: boolean
  priority?: boolean
}) {
  const [loaded, setLoaded] = useState(false)
  const bg = {
    sea: "from-[#7cc6db] via-[#2a8fae] to-[#0b4a5c]",
    dawn: "from-[#ffc58a] via-[#f08a5d] to-[#0a6c87]",
    mangrove: "from-[#a7d7a0] via-[#3f8f6d] to-[#0b4a5c]",
    lure: "from-[#e8eef1] via-[#cfdde4] to-[#9fb8c4]",
  }[variant]

  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-b", bg, className)}>
      {photo ? (
        <>
          <img
            src={photoUrl(photo, width * 2, height ? height * 2 : undefined)}
            alt={label ?? photo.alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={cn(
              "absolute inset-0 size-full object-cover transition-opacity duration-500",
              loaded ? "opacity-100" : "opacity-0",
            )}
          />
          {credit && (
            <a
              href={photo.page}
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-2 left-2 z-10 rounded-full bg-black/45 px-2 py-0.5 text-[0.625rem] font-medium text-white/90 backdrop-blur-sm hover:bg-black/60"
            >
              Photo: @{photo.by} / Unsplash
            </a>
          )}
        </>
      ) : (
        <div role="img" aria-label={label} className="absolute inset-0">
          {variant !== "lure" && (
            <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-1/2 w-full" aria-hidden="true">
              <path d="M0 50 Q50 30 100 50 T200 50 T300 50 T400 50 V120 H0Z" fill="white" fillOpacity=".12" />
              <path d="M0 75 Q50 55 100 75 T200 75 T300 75 T400 75 V120 H0Z" fill="white" fillOpacity=".14" />
              <path d="M0 98 Q50 82 100 98 T200 98 T300 98 T400 98 V120 H0Z" fill="#07161e" fillOpacity=".18" />
            </svg>
          )}
          {variant === "dawn" && <div className="absolute top-[22%] left-1/2 size-14 -translate-x-1/2 rounded-full bg-[#ffe3a8] opacity-90 blur-[1px]" />}
        </div>
      )}
      {children}
    </div>
  )
}

import { useEffect, useState } from "react"

type InstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

// Captured as early as possible: the browser fires this once, often before React mounts.
let deferred: InstallPrompt | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault()
    deferred = e as InstallPrompt
    notify()
  })
  window.addEventListener("appinstalled", () => {
    deferred = null
    notify()
  })
}

const isStandalone = () =>
  matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)

/**
 * "native": the browser can show its own install dialog (Android, Chrome, Edge).
 * "ios": iPhone/iPad Safari, which needs Share → Add to Home Screen.
 * null: already installed, or the browser can't install apps.
 */
export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => {
    const l = () => force((n) => n + 1)
    listeners.add(l)
    const mq = matchMedia("(display-mode: standalone)")
    mq.addEventListener("change", l)
    return () => {
      listeners.delete(l)
      mq.removeEventListener("change", l)
    }
  }, [])

  const mode: "native" | "ios" | null = isStandalone() ? null : deferred ? "native" : isIos() ? "ios" : null

  async function install() {
    if (!deferred) return false
    await deferred.prompt()
    const { outcome } = await deferred.userChoice
    deferred = null
    notify()
    return outcome === "accepted"
  }

  return { mode, install }
}

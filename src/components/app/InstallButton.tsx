import { useState } from "react"
import { Download, Share, SquarePlus } from "lucide-react"
import { toast } from "sonner"
import { LogoMark } from "@/components/app/Logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useInstall } from "@/lib/install"

export function InstallButton() {
  const { mode, install } = useInstall()
  const [iosHelp, setIosHelp] = useState(false)
  if (!mode) return null

  async function onClick() {
    if (mode === "ios") return setIosHelp(true)
    if (await install()) toast.success("Kagat is on your home screen")
  }

  return (
    <>
      <Button variant="outline" size="icon" aria-label="Install the Kagat app" onClick={onClick}>
        <Download className="size-5" />
      </Button>
      <Sheet open={iosHelp} onOpenChange={setIosHelp}>
        <SheetContent side="bottom" className="mx-auto max-w-[440px] rounded-t-3xl pb-8">
          <SheetHeader className="items-center text-center">
            <LogoMark className="size-14" />
            <SheetTitle className="text-xl font-extrabold">Install Kagat</SheetTitle>
            <SheetDescription>Add it to your home screen. It opens full screen and works without signal.</SheetDescription>
          </SheetHeader>
          <ol className="space-y-3 px-5">
            <li className="flex items-center gap-3 rounded-2xl bg-secondary/60 p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card">
                <Share className="size-5 text-primary" aria-hidden="true" />
              </span>
              <span>Tap <b>Share</b> in Safari's toolbar</span>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-secondary/60 p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card">
                <SquarePlus className="size-5 text-primary" aria-hidden="true" />
              </span>
              <span>Choose <b>Add to Home Screen</b>, then <b>Add</b></span>
            </li>
          </ol>
        </SheetContent>
      </Sheet>
    </>
  )
}

import { useState } from "react"
import { Camera, Clock, CloudSun, MapPin, ShieldCheck, Sparkles, Waves } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/app/PageHeader"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { lures } from "@/data/mock"
import { photos } from "@/data/photos"
import { Scene } from "@/components/app/Scene"

export default function LogCatch() {
  const [photo, setPhoto] = useState(false)
  const [length, setLength] = useState("")
  const [saving, setSaving] = useState(false)

  const save = () => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.success("Catch saved to your log", { description: "Talakitok · Calatagan Point · 5:58 AM" })
    }, 700)
  }

  return (
    <div className="pb-8">
      <PageHeader title="Log a catch" />
      <form className="space-y-5 px-5" onSubmit={(e) => { e.preventDefault(); save() }}>
        <button
          type="button"
          onClick={() => setPhoto(true)}
          className={`relative grid h-48 w-full cursor-pointer place-items-center overflow-hidden rounded-3xl bg-secondary/50 ${photo ? "" : "border-2 border-dashed border-primary/30"} text-secondary-foreground transition-colors hover:bg-secondary`}
        >
          {photo ? (
            <Scene variant="sea" photo={photos.trevally} label="Your catch: a bigeye trevally" width={400} height={192} priority className="absolute inset-0">
              <span className="absolute right-3 bottom-3 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white">Tap to retake</span>
            </Scene>
          ) : (
            <span className="flex flex-col items-center gap-2 font-semibold">
              <Camera className="size-8" aria-hidden="true" />
              Tap to add photo
            </span>
          )}
        </button>

        {photo && (
          <div className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-secondary px-4 py-3 text-sm" aria-live="polite">
            <Sparkles className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <span className="flex-1">
              <span className="font-bold">AI ID:</span> Bigeye trevally (Talakitok)
            </span>
            <span className="tabular font-semibold text-primary">94% sure</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="len">Length (cm)</Label>
            <Input id="len" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} placeholder="e.g. 48" className="h-12 rounded-xl bg-card text-base" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wt">Weight (kg)</Label>
            <Input id="wt" inputMode="decimal" placeholder="e.g. 2.1" className="h-12 rounded-xl bg-card text-base" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lure">Lure or bait used</Label>
          <Select defaultValue={lures[0].name}>
            <SelectTrigger id="lure" className="h-12! w-full rounded-xl bg-card text-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {lures.map((l) => <SelectItem key={l.name} value={l.name}>{l.name}</SelectItem>)}
              <SelectItem value="bait">Live tabukol (bait)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Saved automatically</p>
          <div className="flex flex-wrap gap-2">
            {[
              { i: MapPin, t: "Calatagan Point (GPS)" },
              { i: Waves, t: "Tide rising" },
              { i: CloudSun, t: "29°C · 12 km/h NE" },
              { i: Clock, t: "5:58 AM" },
            ].map(({ i: Icon, t }) => (
              <span key={t} className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-card px-3 text-sm">
                <Icon className="size-3.5 text-primary" aria-hidden="true" /> {t}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-3 rounded-2xl border border-success/30 bg-success/8 p-4 text-sm">
          <ShieldCheck className="size-5 shrink-0 text-success" aria-hidden="true" />
          <p>
            <span className="font-bold">Rules check:</span> size OK, not a protected species (BFAR)
            {length && Number(length) < 25 && <span className="block text-destructive">Under 25 cm. Consider releasing.</span>}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Checkbox id="private" defaultChecked className="size-6" />
          <Label htmlFor="private" className="text-base font-medium">Keep exact spot private</Label>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={saving}>
          {saving ? "Saving…" : "Save catch"}
        </Button>
      </form>
    </div>
  )
}

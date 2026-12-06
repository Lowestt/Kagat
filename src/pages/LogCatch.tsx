import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Camera, CloudOff, ImagePlus, MapPin, ShieldCheck, Users } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/app/PageHeader"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { lures } from "@/data/mock"
import { spotsFrom } from "@/data/spots"
import { feedReady, postCatch, preparePhoto, saveAngler, savedAngler } from "@/lib/catches"
import { useLocation } from "@/lib/location"

const field = "h-12 rounded-xl bg-card text-base"
const num = (v: string) => (v.trim() && Number(v) > 0 ? Number(v) : undefined)

export default function LogCatch() {
  const navigate = useNavigate()
  const { coords } = useLocation()
  const nearby = useMemo(() => spotsFrom(coords).sort((a, b) => a.km - b.km), [coords])

  const fileRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState<Blob | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const [angler, setAngler] = useState(savedAngler)
  const [species, setSpecies] = useState("")
  const [length, setLength] = useState("")
  const [weight, setWeight] = useState("")
  const [lure, setLure] = useState(lures[0].name)
  const [spotId, setSpotId] = useState(nearby[0]?.id ?? "")
  const [note, setNote] = useState("")
  const [hideSpot, setHideSpot] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  const pick = async (file?: File) => {
    if (!file) return
    setError(null)
    setReading(true)
    try {
      const blob = await preparePhoto(file)
      setPhoto(blob)
      setPreview(URL.createObjectURL(blob))
    } catch {
      setError("Couldn't read that photo. Try a JPG or PNG.")
    } finally {
      setReading(false)
    }
  }

  const spot = nearby.find((s) => s.id === spotId)
  const missing = !photo ? "Add a photo of your catch" : !species.trim() ? "Add the fish name" : !angler.trim() ? "Add your name" : null

  const share = async () => {
    if (missing || !photo || !spot) return setError(missing ?? "Pick a spot")
    setSaving(true)
    setError(null)
    try {
      saveAngler(angler)
      await postCatch({
        photo,
        angler: angler.trim(),
        species: species.trim(),
        length_cm: num(length),
        weight_kg: num(weight),
        lure,
        note: note.trim() || undefined,
        area: spot.province,
        ...(hideSpot ? {} : { spot_id: spot.id, spot_name: spot.name }),
      })
      toast.success("Catch shared", { description: `${species.trim()} · ${hideSpot ? spot.province : spot.name}` })
      navigate("/feed")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pb-8">
      <PageHeader title="Log a catch" eyebrow="Share it with other anglers" />
      <form className="space-y-5 px-5" onSubmit={(e) => { e.preventDefault(); share() }} noValidate>
        {!feedReady && (
          <div className="flex gap-3 rounded-2xl border border-fair/40 bg-fair/10 p-4 text-sm" role="status">
            <CloudOff className="size-5 shrink-0 text-fair" aria-hidden="true" />
            <p>
              <span className="font-bold">The community feed isn't connected yet.</span> Add your Supabase URL and key to{" "}
              <code className="rounded bg-muted px-1">.env.local</code> to start sharing.
            </p>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => { pick(e.target.files?.[0]); e.target.value = "" }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          aria-busy={reading}
          className={`relative grid h-56 w-full cursor-pointer place-items-center overflow-hidden rounded-3xl bg-secondary/50 text-secondary-foreground transition-colors hover:bg-secondary focus-visible:outline-3 focus-visible:outline-ring ${preview ? "" : "border-2 border-dashed border-primary/30"}`}
        >
          {preview ? (
            <>
              <img src={preview} alt="Your catch" className="absolute inset-0 size-full object-cover" />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white">
                <ImagePlus className="size-3.5" aria-hidden="true" /> Change photo
              </span>
            </>
          ) : (
            <span className="flex flex-col items-center gap-2 font-semibold">
              <Camera className="size-8" aria-hidden="true" />
              {reading ? "Reading photo…" : "Take or choose a photo"}
              <span className="text-xs font-normal text-muted-foreground">Location data is removed from the photo</span>
            </span>
          )}
        </button>

        <div className="space-y-1.5">
          <Label htmlFor="species">Fish</Label>
          <Input id="species" value={species} onChange={(e) => setSpecies(e.target.value)} placeholder="e.g. Talakitok" maxLength={60} autoComplete="off" list="fish-names" className={field} />
          <datalist id="fish-names">
            {[...new Set(nearby.flatMap((s) => s.fish))].sort().map((f) => <option key={f} value={f} />)}
          </datalist>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="len">Length (cm)</Label>
            <Input id="len" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} placeholder="e.g. 48" className={field} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wt">Weight (kg)</Label>
            <Input id="wt" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 2.1" className={field} />
          </div>
        </div>
        {length && Number(length) > 0 && Number(length) < 25 && (
          <p className="-mt-3 text-sm text-destructive">Under 25 cm. Consider releasing it.</p>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="spot">Where</Label>
          <Select value={spotId} onValueChange={setSpotId}>
            <SelectTrigger id="spot" className="h-12! w-full rounded-xl bg-card text-base">
              <MapPin className="size-4 text-primary" aria-hidden="true" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-80">
              {nearby.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name} · {s.province} ({s.km} km)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lure">Lure or bait used</Label>
          <Select value={lure} onValueChange={setLure}>
            <SelectTrigger id="lure" className="h-12! w-full rounded-xl bg-card text-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {lures.map((l) => <SelectItem key={l.name} value={l.name}>{l.name}</SelectItem>)}
              <SelectItem value="Live bait">Live bait</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="note">Note <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={280}
            rows={3}
            placeholder="Tide, time, how it hit…"
            className="w-full resize-none rounded-xl border border-input bg-card px-3 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="angler">Your name on the post</Label>
          <Input id="angler" value={angler} onChange={(e) => setAngler(e.target.value)} placeholder="e.g. Jun from Lemery" maxLength={40} autoComplete="nickname" className={field} />
        </div>

        <div className="flex items-start gap-3 rounded-2xl border bg-card p-4">
          <Checkbox id="private" checked={hideSpot} onCheckedChange={(v) => setHideSpot(v === true)} className="mt-0.5 size-6" />
          <Label htmlFor="private" className="flex-1 flex-col items-start gap-0.5 text-base font-medium">
            Keep exact spot private
            <span className="text-sm font-normal text-muted-foreground">
              {hideSpot ? `Others see only ${spot?.province ?? "the province"}.` : `Others will see ${spot?.name ?? "the spot"}.`}
            </span>
          </Label>
        </div>

        <div className="flex gap-3 rounded-2xl border border-primary/20 bg-secondary/60 p-4 text-sm">
          <Users className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>Your post shows in the community feed for everyone using Kagat. You can delete it any time.</p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={saving || reading || !feedReady}>
          {saving ? "Sharing…" : "Share catch"}
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5" aria-hidden="true" /> Check BFAR size limits and closed seasons before keeping fish.
        </p>
      </form>
    </div>
  )
}

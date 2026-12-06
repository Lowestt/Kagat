import { useState } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { Building2, CreditCard, Smartphone, Wallet } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/app/PageHeader"
import { Scene } from "@/components/app/Scene"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { peso } from "@/data/mock"
import { CANCEL_HOURS, cancelDeadline, confirmBooking, findOffer, fmtDate, loadDraft, priceOf } from "@/lib/booking"
import { fmtTime } from "@/lib/conditions"
import { cn } from "@/lib/utils"

const methods = [
  { v: "GCash", icon: Smartphone },
  { v: "Maya", icon: Wallet },
  { v: "Credit or debit card", icon: CreditCard },
  { v: "Online banking", icon: Building2 },
]

export default function Pay() {
  const navigate = useNavigate()
  const [draft] = useState(loadDraft)
  const [method, setMethod] = useState("GCash")
  const found = draft && findOffer(draft.offerId)
  const price = draft && priceOf(draft)
  if (!draft || !found || !price || price.total === 0) return <Navigate to="/trips" replace />
  const { spot, offer } = found
  const total = price.total
  const cancelBy = cancelDeadline(draft)
  const refundable = Date.now() < cancelBy.getTime()
  const short = method === "Credit or debit card" ? "card" : method === "Online banking" ? "online banking" : method

  return (
    <div className="flex min-h-full flex-col pb-40">
      <PageHeader title="Confirm and pay" back />
      <div className="flex-1 space-y-5 px-5">
        <Card className="flex-row items-center gap-4 p-3.5">
          <Scene variant="sea" photo={offer.photo} width={80} height={80} className="size-20 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <h2 className="font-bold">{offer.host} · {offer.title}</h2>
            <p className="text-sm text-muted-foreground">
              {fmtDate(draft.date)} · {fmtTime(draft.start)}–{fmtTime(draft.start + offer.hours)}
            </p>
            <p className="text-sm text-muted-foreground">
              {draft.anglers} angler{draft.anglers > 1 ? "s" : ""} · {spot.name}
            </p>
          </div>
        </Card>

        <dl className="tabular space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>{offer.per === "angler" ? `Trip, ${peso(offer.price)} × ${draft.anglers}` : "Trip (whole boat)"}</dt>
            <dd>{peso(price.trip)}</dd>
          </div>
          {price.extras.map((e) => (
            <div key={e.label} className="flex justify-between"><dt>{e.label}</dt><dd>{peso(e.amount)}</dd></div>
          ))}
          <div className="flex justify-between text-muted-foreground"><dt>Service fee</dt><dd>{peso(price.fee)}</dd></div>
          <Separator />
          <div className="flex justify-between text-base font-extrabold"><dt>Total</dt><dd>{peso(total)}</dd></div>
        </dl>

        <fieldset className="space-y-2">
          <legend className="mb-2 font-bold">Pay with</legend>
          <RadioGroup value={method} onValueChange={setMethod} className="gap-2">
            {methods.map(({ v, icon: Icon }) => (
              <Label
                key={v}
                htmlFor={v}
                className={cn(
                  "flex h-14 cursor-pointer items-center gap-3 rounded-2xl border bg-card px-4 text-base font-medium transition-colors",
                  method === v && "border-2 border-primary bg-secondary/60",
                )}
              >
                <RadioGroupItem id={v} value={v} className="size-5" />
                <Icon className="size-5 text-primary" aria-hidden="true" />
                {v}
              </Label>
            ))}
          </RadioGroup>
        </fieldset>

        <p className="rounded-2xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
          {refundable
            ? `Free cancellation until ${cancelBy.toLocaleString("en-PH", { weekday: "short", hour: "numeric", minute: "2-digit" })}. `
            : `This trip starts in under ${CANCEL_HOURS} h, so cancelling won't be refunded. `}
          Full refund if PAGASA issues a warning or the captain doesn't accept within 12 h.{" "}
          <a href="#policy" className="font-semibold text-primary underline-offset-4 hover:underline">Full policy</a>
        </p>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[440px] space-y-2 border-t bg-card/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            const b = confirmBooking(draft, method)
            toast.success("Payment received", { description: "Waiting for the captain to confirm." })
            navigate(`/my-trip/${b.ref}`, { replace: true })
          }}
        >
          Pay {peso(total)} with {short}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {method === "GCash" || method === "Maya" ? `You'll finish in the ${method} app. ` : ""}Slot held for 15 minutes.
        </p>
      </div>
    </div>
  )
}

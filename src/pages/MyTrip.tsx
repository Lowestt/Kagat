import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { Fish, MapPin, MessageCircle, Navigation, Receipt } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/app/PageHeader"
import { Scene } from "@/components/app/Scene"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { peso } from "@/data/mock"
import { CANCEL_HOURS, cancelBooking, cancelDeadline, findOffer, fmtDate, isFree, loadBookings } from "@/lib/booking"
import { fmtTime } from "@/lib/conditions"
import { cn } from "@/lib/utils"

export default function MyTrip() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking] = useState(() => loadBookings().find((b) => b.ref === id))
  const found = booking && findOffer(booking.offerId)

  if (!booking || !found) {
    return (
      <div className="pb-6">
        <PageHeader title="My trip" back />
        <Card className="mx-5 items-center gap-3 p-6 text-center">
          <p className="font-bold">No booking found</p>
          <p className="text-sm text-muted-foreground">It may have been cancelled. Pick a spot and book a trip.</p>
          <Button asChild><Link to="/">Find a spot</Link></Button>
        </Card>
      </div>
    )
  }

  const { spot, offer } = found
  const paid = new Date(booking.paidAt)
  const paidAt = paid.toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
  const cancelBy = cancelDeadline(booking)
  const free = isFree(offer)
  const freeCancel = free || Date.now() < cancelBy.getTime()
  const steps = free ? [
    { t: "Reserved", s: `${paidAt} · no payment, shore trip`, done: true },
    { t: "Waiting for the guide", s: `${offer.host} confirms within 12 h`, done: false },
    { t: "Trip day", s: "Reminder with weather the night before", done: false },
    { t: "Done · rate your trip", s: "Tell others how the bite was", done: false },
  ] : [
    { t: "Paid", s: `${paidAt} · ${peso(booking.total)} by ${booking.method}`, done: true },
    { t: "Waiting for the captain", s: `${offer.host} confirms within 12 h, or you get a full refund`, done: false },
    { t: "Trip day", s: "Reminder with weather the night before", done: false },
    { t: "Done · rate your trip", s: "Host is paid after the trip", done: false },
  ]

  return (
    <div className="flex min-h-full flex-col pb-6">
      <PageHeader title="My trip" back />
      <div className="flex-1 space-y-5 px-5">
        <Card className="flex-row items-center gap-4 p-3.5">
          <Scene variant="sea" photo={offer.photo} width={80} height={80} className="size-20 shrink-0 rounded-xl" />
          <div className="min-w-0 text-sm">
            <h2 className="text-base font-bold">{offer.host} · {offer.title}</h2>
            <p className="text-muted-foreground">
              {fmtDate(booking.date)} · {fmtTime(booking.start)}–{fmtTime(booking.start + offer.hours)} · {booking.anglers} angler{booking.anglers > 1 ? "s" : ""}
            </p>
            <p className="text-muted-foreground">Booking #{booking.ref}</p>
          </div>
        </Card>

        <ol aria-label="Booking progress" className="relative ml-2">
          {steps.map((st, i) => (
            <li key={st.t} className="relative flex gap-4 pb-6 last:pb-0">
              {i < steps.length - 1 && (
                <span className={cn("absolute top-5 left-[9px] h-full w-0.5", st.done ? "bg-primary" : "bg-border")} aria-hidden="true" />
              )}
              <span
                className={cn(
                  "relative z-10 mt-0.5 size-5 shrink-0 rounded-full border-2",
                  st.done ? "border-primary bg-primary" : i === 1 ? "animate-pulse border-primary bg-card" : "border-muted-foreground/50 bg-card",
                )}
                aria-hidden="true"
              />
              <div>
                <div className="font-bold">{st.t}<span className="sr-only">{st.done ? " (done)" : " (upcoming)"}</span></div>
                <div className="text-sm text-muted-foreground">{st.s}</div>
              </div>
            </li>
          ))}
        </ol>

        <Card className="gap-1 p-4">
          <div className="flex items-center gap-1.5 text-[0.6875rem] font-bold tracking-wide text-muted-foreground uppercase">
            <MapPin className="size-4 text-primary" aria-hidden="true" /> Meeting point
          </div>
          <div className="font-bold">{offer.meet}</div>
          <div className="text-sm text-muted-foreground">{spot.province} · be there 15 min early</div>
          <Button variant="outline" className="mt-2" asChild>
            <Link to={`/spot/${spot.id}?go=directions`}><Navigation /> Directions</Link>
          </Button>
        </Card>
      </div>

      <div className="space-y-3 px-5 pt-6">
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" size="lg" onClick={() => toast("Chat with the captain opens here")}>
            <MessageCircle /> Message host
          </Button>
          {free ? (
            <Button variant="outline" size="lg" asChild>
              <Link to={`/advisor?spot=${spot.id}`}><Fish /> Lure tips</Link>
            </Button>
          ) : (
            <Button variant="outline" size="lg" onClick={() => toast("Receipt sent to your email")}>
              <Receipt /> View receipt
            </Button>
          )}
        </div>
        <Button
          variant="ghost"
          className="w-full text-destructive hover:text-destructive"
          onClick={() => {
            cancelBooking(booking.ref)
            toast.success(free ? "Reservation cancelled." : freeCancel ? "Booking cancelled. Full refund on the way." : "Booking cancelled.")
            navigate("/trips", { replace: true })
          }}
        >
          {free
            ? "Cancel reservation"
            : freeCancel
            ? `Cancel booking · full refund until ${cancelBy.toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}`
            : `Cancel booking · under ${CANCEL_HOURS} h, no refund`}
        </Button>
      </div>
    </div>
  )
}

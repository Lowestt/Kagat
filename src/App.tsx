import { useEffect } from "react"
import { Outlet, Route, Routes, useLocation } from "react-router-dom"
import { BottomNav } from "@/components/app/BottomNav"
import { Toaster } from "@/components/ui/sonner"
import Advisor from "@/pages/Advisor"
import Captain from "@/pages/Captain"
import Credits from "@/pages/Credits"
import Feed from "@/pages/Feed"
import Home from "@/pages/Home"
import LogCatch from "@/pages/LogCatch"
import MyTrip from "@/pages/MyTrip"
import NotificationSettings from "@/pages/NotificationSettings"
import Notifications from "@/pages/Notifications"
import Pay from "@/pages/Pay"
import Pro from "@/pages/Pro"
import Spot from "@/pages/Spot"
import BookTrip from "@/pages/BookTrip"
import Trips from "@/pages/Trips"

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Frame({ tabs }: { tabs?: boolean }) {
  return (
    <>
      <main className="flex-1">
        <Outlet />
      </main>
      {tabs && <BottomNav />}
    </>
  )
}

export default function App() {
  return (
    <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top,#0a6c87_0%,#0b2330_55%,#07161e_100%)]">
      <div className="mx-auto flex min-h-dvh max-w-[440px] flex-col bg-background shadow-2xl shadow-black/40">
        <ScrollToTop />
        <Routes>
          <Route element={<Frame tabs />}>
            <Route index element={<Home />} />
            <Route path="advisor" element={<Advisor />} />
            <Route path="feed" element={<Feed />} />
            <Route path="log" element={<LogCatch />} />
            <Route path="trips" element={<Trips />} />
          </Route>
          <Route element={<Frame />}>
            <Route path="spot/:id" element={<Spot />} />
            <Route path="spot/:id/book" element={<BookTrip />} />
            <Route path="book/pay" element={<Pay />} />
            <Route path="my-trip/:id" element={<MyTrip />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="notifications/settings" element={<NotificationSettings />} />
            <Route path="pro" element={<Pro />} />
            <Route path="captain" element={<Captain />} />
            <Route path="credits" element={<Credits />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
        <Toaster position="top-center" richColors />
      </div>
    </div>
  )
}

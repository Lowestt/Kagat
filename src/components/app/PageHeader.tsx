import type { ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

type Props = { title: string; back?: boolean; action?: ReactNode; eyebrow?: string }

export function PageHeader({ title, back, action, eyebrow }: Props) {
  const navigate = useNavigate()
  return (
    <header className="flex items-center gap-3 px-5 pt-5 pb-3">
      {back && (
        <Button variant="outline" size="icon" aria-label="Go back" onClick={() => navigate(-1)}>
          <ChevronLeft className="size-5" />
        </Button>
      )}
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="text-sm text-muted-foreground">{eyebrow}</p>}
        <h1 className="truncate text-[1.625rem] leading-tight font-extrabold">{title}</h1>
      </div>
      {action}
    </header>
  )
}

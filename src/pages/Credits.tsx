import { ExternalLink } from "lucide-react"
import { PageHeader } from "@/components/app/PageHeader"
import { Scene } from "@/components/app/Scene"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { photos } from "@/data/photos"

export default function Credits() {
  const list = Object.values(photos)
  return (
    <div className="pb-8">
      <PageHeader title="Photo credits" back />
      <p className="-mt-1 px-5 pb-4 text-sm text-muted-foreground">
        Photos from Unsplash, used under the Unsplash License. Thank you to these photographers.
      </p>
      <div className="px-5">
        <Card className="gap-0 py-1">
          {list.map((ph, i) => (
            <div key={ph.id}>
              {i > 0 && <Separator />}
              <a href={ph.page} target="_blank" rel="noreferrer" className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50">
                <Scene photo={ph} width={48} height={48} className="size-12 shrink-0 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">@{ph.by}</span>
                  <span className="block truncate text-xs text-muted-foreground">{ph.alt}</span>
                </span>
                <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">(opens Unsplash)</span>
              </a>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}

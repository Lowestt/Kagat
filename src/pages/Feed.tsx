import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { CloudOff, Fish, MapPin, Plus, RefreshCw, Ruler, Trash2, Weight } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/app/PageHeader"
import { Button } from "@/components/ui/button"
import { catchPhotoUrl, currentUserId, deleteCatch, feedReady, listCatches, timeAgo, watchCatches } from "@/lib/catches"
import type { CatchPost } from "@/lib/catches"

export default function Feed() {
  const [posts, setPosts] = useState<CatchPost[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [me, setMe] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    if (!feedReady) return
    setLoading(true)
    setError(null)
    try {
      setPosts(await listCatches())
      setMe(await currentUserId())
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load the feed.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    return watchCatches(
      (p) => setPosts((list) => (list && !list.some((x) => x.id === p.id) ? [p, ...list] : list)),
      (id) => setPosts((list) => list?.filter((x) => x.id !== id) ?? list),
    )
  }, [load])

  const remove = async (p: CatchPost) => {
    if (!confirm("Delete this catch from the feed? This can't be undone.")) return
    try {
      await deleteCatch(p)
      setPosts((list) => list?.filter((x) => x.id !== p.id) ?? list)
      toast.success("Catch deleted")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't delete it.")
    }
  }

  return (
    <div className="pb-8">
      <PageHeader
        title="Catches"
        eyebrow="From anglers around the Philippines"
        action={
          feedReady && (
            <Button variant="outline" size="icon" aria-label="Refresh feed" onClick={load} disabled={loading}>
              <RefreshCw className={loading ? "size-5 animate-spin" : "size-5"} />
            </Button>
          )
        }
      />

      <div className="space-y-4 px-5">
        <Link
          to="/log"
          className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-3 focus-visible:outline-ring"
        >
          <Plus className="size-5" aria-hidden="true" /> Share your catch
        </Link>

        {!feedReady ? (
          <Empty icon={CloudOff} title="Feed not connected yet">
            Add <code className="rounded bg-muted px-1">VITE_SUPABASE_URL</code> and <code className="rounded bg-muted px-1">VITE_SUPABASE_ANON_KEY</code> to{" "}
            <code className="rounded bg-muted px-1">.env.local</code>, then run <code className="rounded bg-muted px-1">supabase/schema.sql</code>.
          </Empty>
        ) : error ? (
          <Empty icon={CloudOff} title="Couldn't load catches">
            {error}
            <Button variant="outline" className="mt-3" onClick={load}>Try again</Button>
          </Empty>
        ) : posts === null ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading catches">
            {[0, 1].map((i) => <div key={i} className="h-80 animate-pulse rounded-3xl bg-muted" />)}
          </div>
        ) : posts.length === 0 ? (
          <Empty icon={Fish} title="No catches yet">Be the first to share one.</Empty>
        ) : (
          <ul className="space-y-4" aria-live="polite">
            {posts.map((p) => (
              <li key={p.id}>
                <article className="overflow-hidden rounded-3xl border bg-card shadow-sm">
                  <header className="flex items-center gap-3 px-4 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-sm font-bold text-primary" aria-hidden="true">
                      {p.angler.trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{p.angler}</p>
                      <p className="text-xs text-muted-foreground">
                        <time dateTime={p.created_at}>{timeAgo(p.created_at)}</time>
                      </p>
                    </div>
                    {p.user_id === me && (
                      <Button variant="ghost" size="icon" aria-label="Delete this catch" onClick={() => remove(p)}>
                        <Trash2 className="size-5 text-muted-foreground" />
                      </Button>
                    )}
                  </header>
                  <img
                    src={catchPhotoUrl(p.photo_path)}
                    alt={`${p.species} caught by ${p.angler}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full bg-muted object-cover"
                  />
                  <div className="space-y-2 px-4 py-3">
                    <h2 className="text-lg leading-tight font-extrabold">{p.species}</h2>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-4 text-primary" aria-hidden="true" />
                        {p.spot_id ? <Link to={`/spot/${p.spot_id}`} className="font-medium text-foreground underline-offset-2 hover:underline">{p.spot_name}</Link> : null}
                        {p.spot_id ? `, ${p.area}` : p.area}
                      </span>
                      {p.length_cm != null && <span className="inline-flex items-center gap-1"><Ruler className="size-4" aria-hidden="true" />{p.length_cm} cm</span>}
                      {p.weight_kg != null && <span className="inline-flex items-center gap-1"><Weight className="size-4" aria-hidden="true" />{p.weight_kg} kg</span>}
                    </div>
                    {p.lure && <p className="text-sm"><span className="text-muted-foreground">Lure:</span> {p.lure}</p>}
                    {p.note && <p className="text-sm whitespace-pre-line">{p.note}</p>}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function Empty({ icon: Icon, title, children }: { icon: typeof Fish; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed px-6 py-10 text-center">
      <Icon className="mb-3 size-8 text-muted-foreground" aria-hidden="true" />
      <p className="font-bold">{title}</p>
      <div className="mt-1 text-sm text-muted-foreground">{children}</div>
    </div>
  )
}

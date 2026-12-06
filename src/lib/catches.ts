// Shared catch feed, backed by Supabase (see supabase/schema.sql and .env.example).
import { createClient } from "@supabase/supabase-js"
import type { SupabaseClient } from "@supabase/supabase-js"

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const BUCKET = "catch-photos"

/** Null until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env.local. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const feedReady = supabase !== null

export type CatchPost = {
  id: string
  created_at: string
  user_id: string
  angler: string
  species: string
  length_cm: number | null
  weight_kg: number | null
  lure: string | null
  note: string | null
  spot_id: string | null
  spot_name: string | null
  area: string
  photo_path: string
}

export type NewCatch = {
  photo: Blob
  angler: string
  species: string
  length_cm?: number
  weight_kg?: number
  lure?: string
  note?: string
  spot_id?: string
  spot_name?: string
  area: string
}

function need(): SupabaseClient {
  if (!supabase) throw new Error("The catch feed isn't connected yet. Add your Supabase keys to .env.local.")
  return supabase
}

/** Every device gets a quiet anonymous account, so people can post without signing up. */
export async function ensureUser(): Promise<string> {
  const sb = need()
  const { data } = await sb.auth.getSession()
  if (data.session) return data.session.user.id
  const { data: signed, error } = await sb.auth.signInAnonymously()
  if (error || !signed.user) {
    throw new Error(
      error?.message.includes("Anonymous")
        ? "Anonymous sign-ins are off in Supabase. Turn them on under Authentication → Providers."
        : (error?.message ?? "Couldn't sign in."),
    )
  }
  return signed.user.id
}

export async function currentUserId(): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id ?? null
}

/**
 * Shrinks a photo to at most `max` px on the long side and re-encodes it as JPEG.
 * Re-encoding through a canvas also drops EXIF metadata, including the GPS position
 * phones embed, so a "private" spot can't leak from the photo itself.
 */
export async function preparePhoto(file: File, max = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't read that photo."))), "image/jpeg", 0.85),
  )
}

export async function postCatch(c: NewCatch): Promise<CatchPost> {
  const sb = need()
  const uid = await ensureUser()
  const path = `${uid}/${crypto.randomUUID()}.jpg`
  const up = await sb.storage.from(BUCKET).upload(path, c.photo, { contentType: "image/jpeg", cacheControl: "31536000" })
  if (up.error) throw new Error(`Photo upload failed: ${up.error.message}`)
  const { photo: _photo, ...fields } = c
  const { data, error } = await sb.from("catches").insert({ ...fields, photo_path: path }).select().single()
  if (error) {
    await sb.storage.from(BUCKET).remove([path])
    throw new Error(`Couldn't share the catch: ${error.message}`)
  }
  return data as CatchPost
}

export async function listCatches(limit = 50): Promise<CatchPost[]> {
  const sb = need()
  const { data, error } = await sb.from("catches").select("*").order("created_at", { ascending: false }).limit(limit)
  if (error) throw new Error(error.message)
  return data as CatchPost[]
}

export async function deleteCatch(post: CatchPost) {
  const sb = need()
  const { error } = await sb.from("catches").delete().eq("id", post.id)
  if (error) throw new Error(error.message)
  await sb.storage.from(BUCKET).remove([post.photo_path])
}

/** Calls back with new and removed posts as they happen. Returns an unsubscribe function. */
export function watchCatches(onInsert: (p: CatchPost) => void, onDelete: (id: string) => void) {
  if (!supabase) return () => {}
  const sb = supabase
  const channel = sb
    .channel("catches-feed")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "catches" }, (m) => onInsert(m.new as CatchPost))
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "catches" }, (m) => onDelete((m.old as { id: string }).id))
    .subscribe()
  return () => void sb.removeChannel(channel)
}

export function catchPhotoUrl(path: string) {
  return supabase ? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : ""
}

const NAME_KEY = "kagat.angler"
export const savedAngler = () => localStorage.getItem(NAME_KEY) ?? ""
export const saveAngler = (n: string) => localStorage.setItem(NAME_KEY, n.trim())

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return "just now"
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 604800) return `${Math.floor(s / 86400)} d ago`
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric" })
}

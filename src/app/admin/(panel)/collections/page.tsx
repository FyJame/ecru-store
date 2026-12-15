"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { slugify } from "@/lib/config";
import type { Collection } from "@/lib/types";
import { ProductImage } from "@/components/ProductImage";

type Draft = Partial<Collection> & { file?: File; preview?: string };

export default function AdminCollections() {
  const supabase = createClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [list, setList] = useState<Collection[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [c, p] = await Promise.all([
      supabase.from("collections").select("*").order("sort_order", { ascending: false }).order("created_at", { ascending: false }),
      supabase.from("products").select("collection_id"),
    ]);
    if (c.error) return setError(c.error.message);
    setList(c.data as Collection[]);
    const map: Record<string, number> = {};
    (p.data ?? []).forEach((r: any) => { if (r.collection_id) map[r.collection_id] = (map[r.collection_id] ?? 0) + 1; });
    setCounts(map);
  }, [supabase]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!draft?.name?.trim()) return setError("Enter a collection name.");
    setBusy(true);
    setError("");
    try {
      let image_url = draft.image_url ?? null;
      let image_path = draft.image_path ?? null;
      if (draft.file) {
        const ext = (draft.file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const path = `collections/${Date.now()}.${ext}`;
        const up = await supabase.storage.from("product-images").upload(path, draft.file, { contentType: draft.file.type });
        if (up.error) throw up.error;
        if (image_path) await supabase.storage.from("product-images").remove([image_path]);
        image_path = path;
        image_url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      }
      const row = {
        name: draft.name.trim(),
        slug: draft.slug?.trim() || slugify(draft.name),
        description: draft.description ?? "",
        published: !!draft.published,
        sort_order: Number(draft.sort_order) || 0,
        image_url,
        image_path,
      };
      const { error } = draft.id ? await supabase.from("collections").update(row).eq("id", draft.id) : await supabase.from("collections").insert(row);
      if (error) throw error;
      setDraft(null);
      await load();
    } catch (err: any) {
      setError(err?.code === "23505" ? "Another collection already uses that slug." : err?.message ?? "Something went wrong.");
    }
    setBusy(false);
  }

  async function remove(c: Collection) {
    if (!window.confirm(`Delete "${c.name}"? Its products stay in the shop but leave the collection.`)) return;
    if (c.image_path) await supabase.storage.from("product-images").remove([c.image_path]);
    const { error } = await supabase.from("collections").delete().eq("id", c.id);
    if (error) return setError(error.message);
    load();
  }

  async function togglePublished(c: Collection) {
    const { error } = await supabase.from("collections").update({ published: !c.published }).eq("id", c.id);
    if (error) return setError(error.message);
    load();
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">Collections</h1>
        <button className="btn" onClick={() => { setError(""); setDraft({ published: false, sort_order: 0 }); }}>New collection</button>
      </div>
      {error && <p className="mb-4 border border-red-700 bg-paper p-3 text-sm text-red-700" role="alert">{error}</p>}

      {draft && (
        <div className="mb-8 space-y-5 bg-paper p-6">
          <h2 className="font-display text-2xl">{draft.id ? "Edit collection" : "New collection"}</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div><label className="label" htmlFor="cname">Name</label><input id="cname" className="field" value={draft.name ?? ""} onChange={(e) => setDraft({ ...draft, name: e.target.value, slug: draft.id ? draft.slug : slugify(e.target.value) })} /></div>
            <div><label className="label" htmlFor="cslug">URL slug</label><input id="cslug" className="field" value={draft.slug ?? ""} onChange={(e) => setDraft({ ...draft, slug: slugify(e.target.value) })} /></div>
          </div>
          <div><label className="label" htmlFor="cdesc">Description</label><textarea id="cdesc" rows={3} className="field" value={draft.description ?? ""} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></div>
          <div className="grid items-start gap-5 md:grid-cols-[200px_1fr]">
            <div>
              <p className="label">Campaign image</p>
              <div className="aspect-[4/5] overflow-hidden bg-bone">
                <ProductImage src={draft.preview ?? draft.image_url} alt="" label="No image" className="h-full w-full" />
              </div>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setDraft({ ...draft, file: f, preview: URL.createObjectURL(f) }); }} />
              <button type="button" className="btn-ghost mt-3 w-full !py-2" onClick={() => fileRef.current?.click()}><Upload size={15} /> Choose image</button>
            </div>
            <div className="space-y-5">
              <div><label className="label" htmlFor="corder">Sort order (higher shows first; the first published collection is the homepage hero)</label><input id="corder" type="number" className="field max-w-40" value={draft.sort_order ?? 0} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></div>
              <label className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-black" checked={!!draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} />Published</label>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn" onClick={save} disabled={busy}>{busy ? "Saving..." : "Save collection"}</button>
            <button className="btn-ghost" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </div>
      )}

      {list === null ? <p className="text-sm text-ash">Loading...</p> : list.length === 0 ? (
        <p className="bg-paper p-10 text-center text-ash">No collections yet. Create one, then assign products to it from the product editor.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <li key={c.id} className="bg-paper p-4">
              <div className="aspect-[16/10] overflow-hidden bg-bone"><ProductImage src={c.image_url} alt="" label={c.name} className="h-full w-full" /></div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div><p className="font-display text-2xl">{c.name}</p><p className="text-xs text-ash">{counts[c.id] ?? 0} products, /collections/{c.slug}</p></div>
                <button role="switch" aria-checked={c.published} aria-label={`Published: ${c.name}`} onClick={() => togglePublished(c)} className={`relative mt-1 h-6 w-11 shrink-0 transition-colors ${c.published ? "bg-ink" : "bg-mist"}`}><span className={`absolute top-1 h-4 w-4 bg-paper transition-all ${c.published ? "left-6" : "left-1"}`} /></button>
              </div>
              <div className="mt-4 flex gap-5 text-sm">
                <button className="link-u" onClick={() => { setError(""); setDraft(c); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                <button className="link-u text-red-700" onClick={() => remove(c)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

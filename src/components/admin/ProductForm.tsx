"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { PRESET_SIZES, SIZE_ORDER, slugify } from "@/lib/config";
import type { Collection, Color, Product } from "@/lib/types";

type Img = { id?: string; url: string; path?: string; file?: File };
type SizeRow = { size: string; stock: number };

const BUCKET = "product-images";
const MAX_MB = 10;

export function ProductForm({ initial, collections }: { initial?: Product; collections: Collection[] }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [collectionId, setCollectionId] = useState(initial?.collection_id ?? "");
  const [colors, setColors] = useState<Color[]>(initial?.colors ?? [{ name: "Black", hex: "#000000" }]);
  const [sizes, setSizes] = useState<SizeRow[]>(
    initial ? initial.product_sizes.map((s) => ({ size: s.size, stock: s.stock })) : ["S", "M", "L", "XL"].map((size) => ({ size, stock: 10 }))
  );
  const [customSize, setCustomSize] = useState("");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [published, setPublished] = useState(initial?.published ?? false);
  const [images, setImages] = useState<Img[]>(initial?.product_images.map((i) => ({ id: i.id, url: i.url, path: i.path })) ?? []);
  const [removed, setRemoved] = useState<Img[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const sortSizes = (list: SizeRow[]) =>
    [...list].sort((a, b) => {
      const ia = SIZE_ORDER.indexOf(a.size), ib = SIZE_ORDER.indexOf(b.size);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.size.localeCompare(b.size);
    });

  function toggleSize(size: string) {
    setSizes((prev) => (prev.some((s) => s.size === size) ? prev.filter((s) => s.size !== size) : sortSizes([...prev, { size, stock: 10 }])));
  }
  function addCustomSize() {
    const s = customSize.trim();
    if (!s || sizes.some((x) => x.size.toLowerCase() === s.toLowerCase())) return setCustomSize("");
    setSizes((prev) => sortSizes([...prev, { size: s, stock: 10 }]));
    setCustomSize("");
  }

  function pickFiles(files: FileList | null) {
    if (!files) return;
    const next: Img[] = [];
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("image/")) { setError(`${f.name} is not an image.`); continue; }
      if (f.size > MAX_MB * 1024 * 1024) { setError(`${f.name} is larger than ${MAX_MB} MB.`); continue; }
      next.push({ url: URL.createObjectURL(f), file: f });
    }
    setImages((prev) => [...prev, ...next]);
    if (fileRef.current) fileRef.current.value = "";
  }

  function removeImage(i: number) {
    const img = images[i];
    if (img.id) setRemoved((r) => [...r, img]);
    setImages((prev) => prev.filter((_, idx) => idx !== i));
  }
  const makeCover = (i: number) => setImages((prev) => [prev[i], ...prev.filter((_, idx) => idx !== i)]);

  async function save() {
    setError("");
    const priceNum = parseFloat(price);
    if (!name.trim()) return setError("Enter a product name.");
    if (!slug.trim()) return setError("Enter a URL slug.");
    if (Number.isNaN(priceNum) || priceNum < 0) return setError("Enter a valid price.");
    if (published && sizes.length === 0) return setError("Add at least one size before publishing.");

    setBusy(true);
    try {
      const pid = initial?.id ?? crypto.randomUUID();

      const { error: e1 } = await supabase.from("products").upsert({
        id: pid,
        name: name.trim(),
        slug: slug.trim(),
        description,
        price: priceNum,
        category: category.trim() || "Clothing",
        colors: colors.filter((c) => c.name.trim()),
        featured,
        published,
        collection_id: collectionId || null,
      });
      if (e1) throw e1;

      // sizes + stock
      const keep = sizes.map((s) => s.size);
      const dropped = (initial?.product_sizes ?? []).map((s) => s.size).filter((s) => !keep.includes(s));
      if (dropped.length) {
        const { error } = await supabase.from("product_sizes").delete().eq("product_id", pid).in("size", dropped);
        if (error) throw error;
      }
      if (sizes.length) {
        const { error } = await supabase.from("product_sizes").upsert(
          sizes.map((s) => ({ product_id: pid, size: s.size, stock: Math.max(0, Math.floor(Number(s.stock) || 0)) })),
          { onConflict: "product_id,size" }
        );
        if (error) throw error;
      }

      // removed images
      if (removed.length) {
        const paths = removed.map((r) => r.path).filter(Boolean) as string[];
        if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
        const { error } = await supabase.from("product_images").delete().in("id", removed.map((r) => r.id!));
        if (error) throw error;
      }

      // new uploads + ordering (position 0 is the cover)
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (img.file) {
          const ext = (img.file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
          const path = `${pid}/${Date.now()}-${i}.${ext}`;
          const up = await supabase.storage.from(BUCKET).upload(path, img.file, { contentType: img.file.type, cacheControl: "31536000" });
          if (up.error) throw up.error;
          const url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
          const { error } = await supabase.from("product_images").insert({ product_id: pid, url, path, position: i });
          if (error) throw error;
        } else if (img.id) {
          const { error } = await supabase.from("product_images").update({ position: i }).eq("id", img.id);
          if (error) throw error;
        }
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setError(err?.code === "23505" ? "Another product already uses that URL slug. Change the slug and save again." : err?.message ?? "Something went wrong.");
      setBusy(false);
    }
  }

  const totalStock = sizes.reduce((n, s) => n + (Number(s.stock) || 0), 0);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      <div className="space-y-6">
        <section className="space-y-5 bg-paper p-6">
          <h2 className="font-display text-2xl">Details</h2>
          <div>
            <label className="label" htmlFor="pname">Product name</label>
            <input id="pname" className="field" value={name} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} />
          </div>
          <div>
            <label className="label" htmlFor="pslug">URL slug (shop address: /product/{slug || "..."})</label>
            <input id="pslug" className="field" value={slug} onChange={(e) => { setSlug(slugify(e.target.value)); setSlugTouched(true); }} />
          </div>
          <div>
            <label className="label" htmlFor="pdesc">Description</label>
            <textarea id="pdesc" rows={6} className="field" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="pprice">Price</label>
              <input id="pprice" type="number" min="0" step="0.01" className="field" value={price} onChange={(e) => setPrice(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="pcat">Category</label>
              <input id="pcat" list="cats" className="field" placeholder="Shirts" value={category} onChange={(e) => setCategory(e.target.value)} />
              <datalist id="cats">{["Outerwear", "Shirts", "Trousers", "Knitwear", "Basics", "Dresses", "Accessories"].map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div>
              <label className="label" htmlFor="pcol">Collection</label>
              <select id="pcol" className="field" value={collectionId} onChange={(e) => setCollectionId(e.target.value)}>
                <option value="">None</option>
                {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        </section>

        <section className="bg-paper p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl">Images</h2>
            <button type="button" className="btn-ghost !px-4 !py-2" onClick={() => fileRef.current?.click()}><Upload size={15} /> Upload images</button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => pickFiles(e.target.files)} />
          {images.length === 0 ? (
            <button type="button" onClick={() => fileRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pickFiles(e.dataTransfer.files); }} className="flex w-full flex-col items-center gap-2 border border-dashed border-ash p-12 text-sm text-ash hover:border-ink hover:text-ink">
              <Upload size={22} strokeWidth={1.4} />
              Choose photos from your computer or drop them here
            </button>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {images.map((img, i) => (
                <li key={img.url} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" className="aspect-[3/4] w-full object-cover" />
                  {i === 0 && <span className="absolute left-2 top-2 bg-paper px-2 py-0.5 text-xs">Cover</span>}
                  {img.file && <span className="absolute bottom-2 left-2 bg-ink px-2 py-0.5 text-xs text-paper">Not saved yet</span>}
                  <button type="button" onClick={() => removeImage(i)} aria-label="Remove image" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center bg-paper"><X size={15} /></button>
                  {i !== 0 && <button type="button" onClick={() => makeCover(i)} className="mt-1 text-xs link-u">Make cover</button>}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-ash">Images upload when you save. The first image is the cover. Max {MAX_MB} MB each. Portrait 3:4 photos look best.</p>
        </section>

        <section className="bg-paper p-6">
          <h2 className="mb-4 font-display text-2xl">Sizes and stock</h2>
          <div className="flex flex-wrap gap-2">
            {[...PRESET_SIZES, ...sizes.map((s) => s.size).filter((s) => !PRESET_SIZES.includes(s))].map((s) => {
              const on = sizes.some((x) => x.size === s);
              return <button key={s} type="button" onClick={() => toggleSize(s)} aria-pressed={on} className={`h-10 min-w-12 border px-3 text-sm ${on ? "border-ink bg-ink text-paper" : "border-mist hover:border-ink"}`}>{s}</button>;
            })}
            <div className="flex">
              <input className="field !w-28 !py-2" placeholder="Custom size" value={customSize} onChange={(e) => setCustomSize(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomSize(); } }} />
              <button type="button" onClick={addCustomSize} aria-label="Add custom size" className="flex w-10 items-center justify-center border border-l-0 border-mist hover:border-ink"><Plus size={15} /></button>
            </div>
          </div>
          {sizes.length > 0 ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              {sizes.map((s) => (
                <div key={s.size}>
                  <label className="label" htmlFor={`stock-${s.size}`}>Stock, size {s.size}</label>
                  <input id={`stock-${s.size}`} type="number" min="0" step="1" className="field" value={s.stock} onChange={(e) => setSizes((prev) => prev.map((x) => (x.size === s.size ? { ...x, stock: e.target.value === "" ? 0 : Number(e.target.value) } : x)))} />
                </div>
              ))}
            </div>
          ) : <p className="mt-4 text-sm text-ash">Select at least one size.</p>}
          <p className="mt-4 text-sm text-ash">Total in stock: {totalStock}</p>
        </section>

        <section className="bg-paper p-6">
          <h2 className="mb-4 font-display text-2xl">Colors</h2>
          <div className="space-y-3">
            {colors.map((c, i) => (
              <div key={i} className="flex items-center gap-3">
                <input type="color" aria-label="Pick color" value={c.hex} onChange={(e) => setColors((p) => p.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} className="h-11 w-12 cursor-pointer border border-mist bg-paper p-1" />
                <input className="field" placeholder="Color name, e.g. Sand" value={c.name} onChange={(e) => setColors((p) => p.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <button type="button" aria-label="Remove color" onClick={() => setColors((p) => p.filter((_, j) => j !== i))} className="flex h-11 w-11 shrink-0 items-center justify-center border border-mist hover:border-ink"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setColors((p) => [...p, { name: "", hex: "#d9cdbb" }])} className="link-u mt-4 text-sm">Add a color</button>
        </section>
      </div>

      <aside className="h-fit space-y-6 xl:sticky xl:top-10">
        <section className="space-y-5 bg-paper p-6">
          <h2 className="font-display text-2xl">Visibility</h2>
          <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-black" checked={published} onChange={(e) => setPublished(e.target.checked)} /><span>Published<br /><span className="text-xs text-ash">Visible on the public website.</span></span></label>
          <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-black" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /><span>Featured<br /><span className="text-xs text-ash">Shown in the Featured section on the homepage.</span></span></label>
        </section>
        {error && <p className="border border-red-700 bg-paper p-3 text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex gap-3">
          <button className="btn flex-1" onClick={save} disabled={busy}>{busy ? "Saving..." : initial ? "Save changes" : "Create product"}</button>
          <Link href="/admin/products" className="btn-ghost">Cancel</Link>
        </div>
      </aside>
    </div>
  );
}

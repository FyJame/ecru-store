import { BRAND } from "@/lib/config";
export function Footer() {
  return (
    <footer className="border-t border-mist bg-paper">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-5 py-10 text-xs text-ash sm:flex-row sm:items-center md:px-10">
        <div className="space-y-1">
          <p className="font-display text-lg text-ink">Never Basic.</p>
          <p>{BRAND} — The New Era</p>
        </div>
        <p>Limited release. Tap any piece on the rail to place an order.</p>
      </div>
    </footer>
  );
}

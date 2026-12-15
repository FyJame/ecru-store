/* eslint-disable @next/next/no-img-element */
export function ProductImage({
  src,
  alt,
  label,
  className = "",
  eager = false,
}: {
  src?: string | null;
  alt: string;
  label?: string;
  className?: string;
  eager?: boolean;
}) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-bone text-ash ${className}`} role="img" aria-label={alt}>
        <span className="px-4 text-center font-display text-2xl italic">{label ?? alt}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={`object-cover ${className}`} />;
}

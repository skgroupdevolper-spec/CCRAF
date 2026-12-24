// Drop-in <img>: original resolution, responsive sizes, lazy + async decoding. Never crops by itself.
import { responsive } from "@/lib/image";

type P = React.ImgHTMLAttributes<HTMLImageElement> & { ref?: React.Ref<HTMLImageElement>; src?: string | null; sizes?: string; maxW?: number; zoom?: boolean; priority?: boolean };
export default function Img({ src, sizes, maxW, zoom, priority, loading, ...rest }: P) {
  const r = responsive(src, sizes, maxW);
  if (!r.src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...rest} src={r.src} srcSet={r.srcSet} sizes={r.srcSet ? r.sizes : undefined} loading={priority ? "eager" : loading || "lazy"} decoding="async"
      fetchPriority={priority ? "high" : undefined} data-zoom={zoom ? (src || undefined) : undefined} data-full={zoom ? r.src : undefined} />
  );
}

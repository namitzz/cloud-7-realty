/**
 * next/image loader: Drive photos are resized by our own /api/image route
 * (and cached by the CDN); everything else is served as is.
 */
export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
}) {
  return src.startsWith("/api/image/") ? `${src}&w=${width}` : src;
}

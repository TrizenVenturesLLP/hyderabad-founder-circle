import hackathonPosterJpeg from "@/assets/poster.jpg";
import hackathonPosterWebp from "@/assets/poster.webp";

const webpPublicImages = new Set([
  "/design/p0.jpg",
  "/design/p1.jpg",
  "/design/p2.jpg",
  "/design/p3.jpg",
  "/design/g0.jpg",
  "/design/g1.jpg",
  "/design/g2.jpg",
  "/design/g3.jpg",
  "/july-2026-1.jpeg",
  "/july-2026-2.jpeg",
  "/july-2026-3.jpeg",
  "/july-2026-4.jpeg",
  "/september-2026-1.jpg",
  "/band-explorers-vybe.jpg",
]);

const bundledWebpVariants = new Map([[hackathonPosterJpeg, hackathonPosterWebp]]);

export function webpVariantForImage(source: string) {
  const bundledVariant = bundledWebpVariants.get(source);
  if (bundledVariant) return bundledVariant;

  const path = source.split(/[?#]/, 1)[0];
  if (!webpPublicImages.has(path)) return undefined;
  return path.replace(/\.(?:jpe?g|png)$/i, ".webp");
}

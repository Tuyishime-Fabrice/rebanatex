import Image from "next/image";
import { cn } from "@/lib/utils";
import { publicStorageUrl } from "@/lib/storage";

interface ContentImageProps {
  path: string | null | undefined;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
  /** Aspect ratio class for the frame, e.g. "aspect-[4/3]". */
  ratio?: string;
  tone?: "light" | "dark";
}

/**
 * Optimized CMS image inside a fixed-ratio frame (prevents layout shift).
 * When no image has been uploaded yet, a neutral woven texture is shown
 * instead of a fake photograph.
 */
export function ContentImage({ path, alt, className, sizes, priority, ratio = "aspect-[4/3]", tone = "light" }: ContentImageProps) {
  const src = publicStorageUrl(path);
  return (
    <div className={cn("relative overflow-hidden", ratio, !src && (tone === "dark" ? "fibre-texture-dark" : "fibre-texture"), className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} quality={80} className="object-cover" />
      ) : (
        <span className="sr-only">{alt}</span>
      )}
    </div>
  );
}

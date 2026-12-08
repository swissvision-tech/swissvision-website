import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { imageSlots, type ImageSlot } from "@/lib/images";

const EXTS = ["jpg", "jpeg", "webp", "png"];

function findImage(slot: ImageSlot): string | null {
  const dir = path.join(process.cwd(), "public", "images");
  for (const ext of EXTS) {
    if (fs.existsSync(path.join(dir, `${slot}.${ext}`))) return `/images/${slot}.${ext}`;
  }
  return null;
}

/**
 * A photo slot. Renders the image from /public/images/<slot>.<ext> when it
 * exists, otherwise an on-brand placeholder labelled with the slot name.
 */
export function Photo({
  slot,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  rounded = true,
}: {
  slot: ImageSlot;
  className?: string;
  sizes?: string;
  priority?: boolean;
  rounded?: boolean;
}) {
  const { ratio, alt } = imageSlots[slot];
  const src = findImage(slot);
  const shape = `relative overflow-hidden ${rounded ? "rounded-[2px]" : ""} ${className}`;

  if (src) {
    return (
      <div className={shape} style={{ aspectRatio: ratio }}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }

  return (
    <div
      className={`${shape} photo-placeholder flex items-end`}
      style={{ aspectRatio: ratio }}
      role="img"
      aria-label={alt}
    >
      <span className="m-4 font-sans text-[10px] uppercase tracking-[0.25em] text-white/40">
        Photo · {slot}
      </span>
    </div>
  );
}

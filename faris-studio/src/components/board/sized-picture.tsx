import type { ComponentProps } from "react";
import made from "@/content/picture-sizes.json";
import { asset } from "@/lib/asset";

/** Written by scripts/pictures.mjs: which smaller copies there are of a heavy picture. */
const copies = made as Record<string, { blur?: number; widths: number[] } | undefined>;
const copy = (path: string, width: number) => asset(`${path.replace(/\/([^/]+)\.webp$/, "/sizes/$1")}-${width}.avif`);

/** A few kilobytes that look like the picture from far away, to show until it is there. */
export const blurOf = (path: string) => {
  const blur = copies[path]?.blur;
  return blur ? `url("${copy(path, blur)}")` : undefined;
};

/** Ask for a tenth more than is shown: a copy of about the size on screen turns soft when the browser fits it. */
export const SPARE = 1.1;

interface SizedPictureProps extends Omit<ComponentProps<"img">, "src" | "srcSet" | "alt"> {
  /** The original, a webp in public/. Browsers that cannot show the smaller copies get this one. */
  path: string;
  /** How wide it is on screen, times SPARE, so the browser can take the copy that fits. */
  sizes: string;
  alt: string;
}

export function SizedPicture({ path, sizes, alt, ...img }: SizedPictureProps) {
  const has = copies[path];
  return (
    <picture>
      {has ? <source type="image/avif" sizes={sizes} srcSet={has.widths.map((w) => `${copy(path, w)} ${w}w`).join(", ")} /> : null}
      <img {...img} src={asset(path)} alt={alt} draggable={false} decoding="async" />
    </picture>
  );
}

import type { Metadata } from "next";
import { SITE_BRAND, SITE_METADATA, pageTitle } from "@/shared/constants/data";

const DEFAULT_OG_IMAGE = {
  url: "/images/ui/og-image.png",
  width: 1200,
  height: 630,
  alt: SITE_METADATA.ogImageAlt,
};

/** Resized copy of a project image: WhatsApp skips link previews over 600 KB and source screenshots reach 1.8 MB. */
export const sharePreviewSrc = (src: string) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`;

type OgImageDescriptor = {
  url: string | URL;
  width?: number;
  height?: number;
  alt?: string;
};

type OgImages = string | OgImageDescriptor | Array<string | OgImageDescriptor>;

function toImageList(images?: OgImages): OgImageDescriptor[] {
  if (!images) return [DEFAULT_OG_IMAGE];
  const list = Array.isArray(images) ? images : [images];
  return list.map((image) =>
    typeof image === "string" ? { ...DEFAULT_OG_IMAGE, url: image } : image
  );
}

function twitterImageUrls(images: OgImageDescriptor[]): string[] {
  return images
    .map((image) => image.url)
    .filter((url): url is string | URL => Boolean(url))
    .map((url) => (typeof url === "string" ? url : url.toString()));
}

type CreatePageMetadataOptions = {
  title: string;
  description: string;
  path?: string;
  absoluteTitle?: string;
  robots?: Metadata["robots"];
  images?: OgImages;
  imageAlt?: string;
  openGraphType?: "website" | "article";
};

export function createPageMetadata({
  title,
  description,
  path,
  absoluteTitle,
  robots,
  images,
  imageAlt,
  openGraphType = "website",
}: CreatePageMetadataOptions): Metadata {
  const ogTitle = absoluteTitle ?? pageTitle(title);
  const ogImages = toImageList(images);

  if (imageAlt && ogImages[0]) {
    ogImages[0] = { ...ogImages[0], alt: imageAlt };
  }

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    ...(robots ? { robots } : {}),
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title: ogTitle,
      description,
      ...(path ? { url: path } : {}),
      siteName: SITE_BRAND.siteName,
      images: ogImages,
      locale: "en_US",
      type: openGraphType,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: twitterImageUrls(ogImages),
      site: SITE_BRAND.socialHandle,
      creator: SITE_BRAND.socialHandle,
    },
  };
}

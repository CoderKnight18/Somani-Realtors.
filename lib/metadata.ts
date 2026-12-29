import { brand, photo } from "./data";
import type { Metadata } from "next";
export function meta(
  name: string,
  description: string,
  image = "terrace",
): Metadata {
  const title = name
    ? name + " | " + brand.name
    : brand.name + " | Buy & Rent Property in Kolkata";
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      siteName: brand.name,
      type: "website",
      images: [photo(image)],
    },
  };
}

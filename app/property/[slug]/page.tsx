import { notFound } from "next/navigation";
import { properties, displayPrice } from "@/lib/data";
import { meta } from "@/lib/metadata";
import PropertyPage from "@/components/property";

export const generateStaticParams = () =>
  properties.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
async function lookup(params: Props["params"]) {
  const { slug } = await params;
  return properties.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const p = await lookup(params);
  return meta(
    p.name,
    p.type +
      " in " +
      p.location +
      ", Kolkata · " +
      displayPrice(p) +
      ". " +
      p.description,
    p.photos[0],
  );
}
export default async function Page({ params }: Props) {
  return <PropertyPage p={await lookup(params)} />;
}

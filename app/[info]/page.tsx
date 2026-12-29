import Link from "next/link";
import { notFound } from "next/navigation";
import { meta } from "@/lib/metadata";
import { brand } from "@/lib/data";
import { credits } from "@/lib/credits";

const pages: Record<string, [string, string, string]> = {
  privacy: [
    "Privacy Policy",
    "This demo stores saved and recently viewed property IDs in your browser. You can remove saved homes with the heart button or clear the site data in your browser.",
    "Enquiry and visit details are checked on your device. This preview does not send them to an agent or keep them after you close the form. Use fictional details when testing.",
  ],
  terms: [
    "Terms and Conditions",
    "You can explore sample listings, compare options and preview an enquiry here. No transaction, reservation or appointment is made through this demo.",
    "The homes, pricing, availability and testimonials are fictional. Please confirm any future listing directly with " +
      brand.name +
      " before making a decision.",
  ],
  disclaimer: [
    "Disclaimer",
    "Photographs, floor plans and property information illustrate a sample home search. They do not represent verified inventory or offers.",
    "The EMI calculator illustrates a fixed-rate estimate based on your inputs. It excludes fees and does not represent an offer of credit.",
  ],
  credits: [
    "Image credits",
    "Neighbourhood photographs from Wikimedia Commons were resized, converted to WebP and cropped for display. Each remains under the licence shown below.",
    "Other images are illustrative stock photography from Unsplash and AI-generated examples. The people pictured in sample testimonials are fictional.",
  ],
};
export const generateStaticParams = () =>
  Object.keys(pages).map((info) => ({ info }));
async function lookup(params: Promise<{ info: string }>) {
  const { info } = await params;
  if (!Object.hasOwn(pages, info)) notFound();
  return pages[info];
}
type Props = { params: Promise<{ info: string }> };
export async function generateMetadata({ params }: Props) {
  const [name, desc] = await lookup(params);
  return meta(name, desc);
}
export default async function Page({ params }: Props) {
  const [name, desc, extra] = await lookup(params);
  const images = name === "Image credits";
  return (
    <div className="wrap subpage prose">
      <Link className="text-link" href="/">
        ← Home
      </Link>
      <h1>{name}</h1>
      {!images && <strong>Draft for business review</strong>}
      <p>{desc}</p>
      <p>{extra}</p>
      {images && (
        <>
          <a href="https://unsplash.com/license">Unsplash licence</a>
          {credits.map((c) => (
            <p key={c.name}>
              <a
                href={
                  "https://commons.wikimedia.org/wiki/File:" +
                  encodeURIComponent(c.name.replaceAll(" ", "_"))
                }
              >
                {c.name}
              </a>{" "}
              by {c.author} ·{" "}
              <a
                href={"https://creativecommons.org/licenses/" + c.license + "/"}
              >
                CC {c.license.toUpperCase().replace("/", " ")}
              </a>
            </p>
          ))}
        </>
      )}
    </div>
  );
}

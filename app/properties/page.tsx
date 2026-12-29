import { Suspense } from "react";
import Results from "@/components/results";
import { meta } from "@/lib/metadata";
export const metadata = meta(
  "Properties in Kolkata",
  "Search homes for sale and rent, compare prices and explore new projects in Kolkata.",
);
export default function Page() {
  return (
    <Suspense fallback={<p className="wrap subpage">Loading properties…</p>}>
      <Results />
    </Suspense>
  );
}

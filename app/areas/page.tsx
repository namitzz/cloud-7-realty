import PageHeader from "@/components/PageHeader";
import { getAllProperties } from "@/lib/data";
import { titleCase } from "@/lib/format";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Areas We Cover in Srinagar & Kashmir - Cloud Seven Realty",
  description:
    "Browse houses, land, shops and commercial space by area across Srinagar and Jammu & Kashmir.",
  alternates: { canonical: "/areas/" },
};

export const revalidate = 300;

export default async function AreasPage() {
  const properties = await getAllProperties();

  // "GOL MARKET, KARANAGAR" belongs under Karanagar
  const counts = new Map<string, number>();
  for (const { location } of properties) {
    const area = titleCase(location.split(",").pop()!.trim());
    if (area) counts.set(area, (counts.get(area) ?? 0) + 1);
  }
  const areas = [...counts].sort(
    ([a, countA], [b, countB]) => countB - countA || a.localeCompare(b)
  );

  return (
    <>
      <PageHeader
        crumb="Areas"
        title="Explore Areas"
        description="Choose an area to see what we currently have available there."
      />

      {/* Content */}
      <section className="py-12 sm:py-16">
        <div className="container-custom">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {areas.map(([area, count]) => (
              <Link
                key={area}
                href={`/properties?search=${encodeURIComponent(area)}`}
                className="group rounded-2xl border border-luxury-gold/20 bg-white p-6 transition hover:border-luxury-gold/50 hover:shadow-xl"
              >
                <h2 className="text-xl font-serif font-semibold mb-1 group-hover:text-luxury-gold transition-colors">
                  {area}
                </h2>
                <p className="text-sm text-neutral-600">
                  {count} {count === 1 ? "property" : "properties"}
                </p>
              </Link>
            ))}
          </div>

          <div className="text-center">
            <Link href="/properties" className="btn btn-primary">
              Browse All Properties
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

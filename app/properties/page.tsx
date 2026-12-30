import PageHeader from "@/components/PageHeader";
import PropertyGrid from "@/components/Propertygrid";
import TrustStrip from "@/components/TrustStrip";
import { getAllProperties } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Property for Sale & Rent in Srinagar - Cloud Seven Realty",
  description:
    "Browse houses, land, shops and commercial space for sale and rent in Srinagar and across Jammu & Kashmir.",
  alternates: { canonical: "/properties/" },
};

export const revalidate = 300;

export default async function PropertiesPage() {
  const properties = await getAllProperties();

  return (
    <>
      <PageHeader
        crumb="Properties"
        title="Properties"
        description="Verified homes, land and commercial property for sale and rent."
      />

      {/* Properties Grid + Filters */}
      <section className="py-10 sm:py-14">
        <div className="container-custom">
          {properties.length === 0 ? (
            <div className="text-center py-20">
              <h2 className="text-xl font-semibold mb-2">
                No properties available
              </h2>
              <p className="text-neutral-600 text-sm max-w-md mx-auto">
                Properties are managed via Google Sheets. Please check back
                shortly or contact us for assistance.
              </p>
            </div>
          ) : (
            <PropertyGrid properties={properties} />
          )}
        </div>
      </section>

      {/* Trust / Proof Section */}
      <TrustStrip />
    </>
  );
}

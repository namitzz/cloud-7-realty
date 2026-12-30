import PageHeader from "@/components/PageHeader";
import PropertyMap from "@/components/PropertyMap";
import Reveal from "@/components/Reveal";
import { getAllProperties, Property } from "@/lib/data";
import { STATUS_LABELS, titleCase } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Areas We Cover in Srinagar & Kashmir - Cloud Seven Realty",
  description:
    "Browse houses, land, shops and commercial space by area across Srinagar and Jammu & Kashmir.",
  alternates: { canonical: "/areas/" },
};

export const revalidate = 300;

/** Listings by area, busiest first. "GOL MARKET, KARANAGAR" counts as Karanagar. */
function groupByArea(properties: Property[]): [string, Property[]][] {
  const areas = new Map<string, Property[]>();
  for (const property of properties) {
    const area = titleCase(property.location.split(",").pop()!.trim());
    if (area) areas.set(area, [...(areas.get(area) ?? []), property]);
  }
  return [...areas].sort(
    ([a, listA], [b, listB]) =>
      listB.length - listA.length || a.localeCompare(b)
  );
}

/** "2 for sale · 1 for rent" */
function summary(properties: Property[]): string {
  return (["Buy", "Rent", "Land"] as const)
    .map((status) => ({
      label: STATUS_LABELS[status].toLowerCase(),
      count: properties.filter((p) => p.status === status).length,
    }))
    .filter(({ count }) => count > 0)
    .map(({ label, count }) => `${count} ${label}`)
    .join(" · ");
}

export default async function AreasPage() {
  const properties = await getAllProperties();
  const areas = groupByArea(properties);

  return (
    <>
      <PageHeader
        crumb="Areas"
        title="Explore Areas"
        description="See what's available, from central Srinagar to the Sonamarg road."
      />

      <section className="py-10 sm:py-14">
        <div className="container-custom">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
            {areas.map(([area, listings], i) => {
              const photo =
                listings.find((p) => p.images.length)?.coverImage ??
                "/placeholder.jpg";
              // The two busiest areas get wider cards on large screens
              const wide = i < 2;

              return (
                <Reveal
                  key={area}
                  delay={(i % 3) * 0.08}
                  className={wide ? "lg:col-span-3" : "lg:col-span-2"}
                >
                  <Link
                    href={`/properties?search=${encodeURIComponent(area)}`}
                    className={`group relative block h-56 overflow-hidden rounded-2xl bg-luxury-navy shadow-sm transition-shadow duration-300 hover:shadow-xl ${
                      wide ? "lg:h-80" : "lg:h-60"
                    }`}
                  >
                    <Image
                      src={photo}
                      alt=""
                      fill
                      priority={wide}
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-6">
                      <div>
                        <h2
                          className={`font-serif font-bold ${wide ? "text-2xl lg:text-4xl" : "text-2xl"}`}
                        >
                          {area}
                        </h2>
                        <p className="mt-1 text-sm text-white/90">
                          {summary(listings)}
                        </p>
                      </div>
                      <span
                        aria-hidden
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-luxury-gold text-lg text-luxury-navy transition-transform duration-300 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="container-custom">
          <h2 className="mb-3 text-3xl font-serif font-bold sm:text-4xl">
            See them on the map
          </h2>
          <p className="mb-8 text-lg text-neutral-600">
            Tap a circle to see the property.
          </p>
          <PropertyMap
            properties={properties.map(
              ({ slug, title, location, price, status, coverImage }) => ({
                slug,
                title,
                location,
                price,
                status,
                coverImage,
              })
            )}
          />
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container-custom">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-luxury-navy p-7 text-white sm:p-10 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-2xl font-serif font-bold sm:text-3xl">
                Looking somewhere else?
              </h2>
              <p className="mt-2 text-neutral-300">
                Tell us the area and your budget, and we&apos;ll help you look.
              </p>
            </div>
            <a
              href={whatsappLink("Hi, I'm looking for a property in this area: ")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn shrink-0 gap-2 bg-green-700 text-white hover:bg-green-800"
            >
              <FaWhatsapp className="h-5 w-5" aria-hidden />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

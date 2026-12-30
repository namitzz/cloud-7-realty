import Link from "next/link";
import FeaturedProperties from "@/components/FeaturedProperties";
import Hero from "@/components/Hero";
import PropertyMap from "@/components/PropertyMap";
import Reveal from "@/components/Reveal";
import Testimonials from "@/components/Testimonials";
import TrustStrip from "@/components/TrustStrip";
import { getAllProperties, getFeaturedProperties } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 300; // 5 minutes

export default async function Home() {
  const properties = await getFeaturedProperties();
  const all = await getAllProperties();
  const mapProperties = all.map(({ slug, title, location, price, status, coverImage }) => ({
    slug,
    title,
    location,
    price,
    status,
    coverImage,
  }));

  return (
    <>
      <Hero />

      {/* Featured Properties */}
      <section className="bg-background pb-16">
        <FeaturedProperties properties={properties} />

        {/* Show more properties button (site-consistent style) */}
        <div className="flex justify-center">
          <Link href="/properties" className="btn btn-primary">
            View all properties
          </Link>
        </div>
      </section>

      {/* Map */}
      <section className="bg-white py-14 sm:py-20">
        <div className="container-custom">
          <h2 className="mb-3 text-center text-3xl font-serif font-bold sm:text-4xl lg:text-5xl">
            Explore on the map
          </h2>
          <p className="mb-8 text-center text-lg text-neutral-600">
            Tap a circle to see the property.
          </p>
          <Reveal>
            <PropertyMap properties={mapProperties} />
          </Reveal>
        </div>
      </section>

      <Testimonials />
      <TrustStrip />
    </>
  );
}
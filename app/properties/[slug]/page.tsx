import EnquiryFAB from "@/components/EnquiryFAB";
import Gallery from "@/components/Gallery";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getAllProperties, getPropertyBySlug } from "@/lib/data";
import { formatArea, formatPrice, STATUS_LABELS, titleCase } from "@/lib/format";
import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";
import Image from "next/image";
import { notFound } from "next/navigation";

export const revalidate = 300;

interface Props {
  params: Promise<{ slug: string }>;
}

/* ----------------------------------
   Static params (SAFE)
----------------------------------- */
export async function generateStaticParams() {
  const properties = await getAllProperties();

  return properties.map((p) => ({
    slug: p.slug,
  }));
}

/* ----------------------------------
   Metadata
----------------------------------- */
export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    return {
      title: "Property Not Found - Cloud Seven Realty",
      description: "The property you're looking for could not be found.",
    };
  }

  const name = titleCase(property.title);
  const title = `${name} – Cloud Seven Realty`;
  const description =
    property.description ||
    [
      name,
      property.location && titleCase(property.location),
      property.area && formatArea(property.area),
      formatPrice(property.price),
    ]
      .filter(Boolean)
      .join(" · ") + ". Contact Cloud Seven Realty for details and a site visit.";
  const url = `/properties/${property.slug}/`;
  const image = property.images[0]
    ? `${property.images[0]}&w=1200`
    : "/og-image.jpg";

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      title,
      description,
      url,
      images: [image],
    },
  };
}

/* ----------------------------------
   Page
----------------------------------- */
export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) notFound();

  const name = titleCase(property.title);

  const galleryImages =
    property.images?.map((url, i) => ({
      url,
      alt: `${name} – Image ${i + 1}`,
    })) ?? [];

  const heroImage =
    galleryImages[0]?.url ||
    property.coverImage ||
    "/placeholder.jpg";

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden h-[60vh] min-h-[440px]">
        <Image
          src={heroImage}
          alt={name}
          fill
          priority
          sizes="100vw"
          className="animate-settle object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

        <div className="relative h-full flex items-end">
          <div className="container-custom pb-14 text-white">
            <span className="inline-block mb-4 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur text-sm font-medium">
              {STATUS_LABELS[property.status]}
            </span>

            <h1 className="max-w-4xl text-3xl sm:text-5xl font-serif font-bold leading-tight mb-2">
              {name}
            </h1>
            <p className="mb-6 text-lg text-white/90">
              {titleCase(property.location)}
            </p>

            <div className="flex flex-wrap gap-10 text-lg">
              <div>
                <div className="text-neutral-300 text-sm mb-1">Price</div>
                <div className="text-3xl font-bold text-luxury-gold">
                  {formatPrice(property.price)}
                </div>
              </div>

              <div>
                <div className="text-neutral-300 text-sm mb-1">Size</div>
                <div className="text-xl font-semibold">
                  {property.area ? formatArea(property.area) : "On request"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <div className="container-custom py-8 sm:py-16">
        {/* Phones: reachable before the gallery */}
        <WhatsAppButton propertyTitle={name} className="mb-10 lg:hidden" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-14">
          <div className="lg:col-span-2 space-y-16">
            <section>
              <h2 className="text-2xl sm:text-3xl font-serif font-semibold mb-6">
                Gallery
              </h2>

              {galleryImages.length ? (
                <Gallery images={galleryImages} />
              ) : (
                <div className="rounded-xl bg-neutral-100 p-12 text-center text-neutral-500">
                  Images will be added soon
                </div>
              )}
            </section>

            {property.description && (
              <section>
                <h2 className="text-2xl sm:text-3xl font-serif font-semibold mb-6">
                  Description
                </h2>

                <div className="prose prose-neutral max-w-none text-lg leading-relaxed">
                  <p>{property.description}</p>
                </div>
              </section>
            )}
          </div>

          <aside className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-luxury-gold/20 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-serif font-semibold mb-6 text-luxury-navy">
                Property Details
              </h3>

              <dl className="space-y-5 mb-8">
                <div>
                  <dt className="text-sm text-neutral-500">Price</dt>
                  <dd className="text-2xl font-bold text-luxury-gold">
                    {formatPrice(property.price)}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm text-neutral-500">Status</dt>
                  <dd className="font-medium text-lg">
                    {STATUS_LABELS[property.status]}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm text-neutral-500">Size</dt>
                  <dd className="font-medium text-lg">
                    {property.area ? formatArea(property.area) : "On request"}
                  </dd>
                </div>
              </dl>

              <WhatsAppButton propertyTitle={name} />
            </div>
          </aside>
        </div>
      </div>

      <EnquiryFAB
        propertyTitle={property.title}
        propertySlug={property.slug}
      />
    </>
  );
}

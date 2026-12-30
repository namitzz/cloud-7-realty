import { PropertyStatus } from "@/lib/data";
import { formatArea, formatPrice, STATUS_LABELS, titleCase } from "@/lib/format";
import { propertyMessage, whatsappLink } from "@/lib/whatsapp";
import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";

export interface PropertyCardProps {
  slug: string;
  title: string;
  price: string;
  area?: string;
  location: string;
  status: PropertyStatus;
  images?: string[];
  coverImage?: string;
  priority?: boolean;
}

export default function PropertyCard({
  slug,
  title,
  price,
  area,
  location,
  status,
  images,
  coverImage,
  priority,
}: PropertyCardProps) {
  const name = titleCase(title);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">
        <Image
          src={images?.[0] || coverImage || "/placeholder.jpg"}
          alt={name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-luxury-navy/90 px-3 py-1 text-xs font-semibold text-white">
          {STATUS_LABELS[status]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="mb-1 text-sm text-neutral-500">
          {titleCase(location)}
          {area && ` · ${formatArea(area)}`}
        </p>
        <h3 className="mb-3 text-xl font-serif font-semibold leading-snug">
          {/* The link covers the whole card; WhatsApp sits above it */}
          <Link
            href={`/properties/${slug}`}
            className="transition-colors after:absolute after:inset-0 group-hover:text-luxury-darkGold"
          >
            {name}
          </Link>
        </h3>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-neutral-100 pt-4">
          <span className="text-lg font-bold text-luxury-navy">
            {formatPrice(price)}
          </span>
          <a
            href={whatsappLink(propertyMessage(name))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Enquire about ${name} on WhatsApp`}
            className="relative z-10 inline-flex shrink-0 items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
          >
            <FaWhatsapp className="h-4 w-4" aria-hidden />
            Enquire
          </a>
        </div>
      </div>
    </article>
  );
}

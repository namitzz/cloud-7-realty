"use client";

import Reveal from "@/components/Reveal";
import PropertyMap from "@/components/PropertyMap";
import PropertyCard from "@/components/PropertyCard";
import { PropertyStatus } from "@/lib/data";
import { titleCase } from "@/lib/format";
import { matchesSearch } from "@/lib/search";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

interface Property {
  slug: string;
  title: string;
  location: string;
  status: PropertyStatus;
  price: string;
  area?: string;
  images?: string[];
  coverImage: string;
  description?: string;
}

/**
 * Applies ?search= from the URL. Kept separate, in its own Suspense boundary,
 * so the listings themselves are still in the HTML that search engines read.
 */
function SearchFromUrl({ onChange }: { onChange: (search: string) => void }) {
  const search = useSearchParams().get("search") ?? "";
  useEffect(() => onChange(search), [search, onChange]);
  return null;
}

export default function PropertyGrid({ properties }: { properties: Property[] }) {
  const [status, setStatus] = useState<PropertyStatus | "All">("All");
  const [location, setLocation] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"list" | "map">("list");

  const locations = useMemo(
    () => ["All", ...Array.from(new Set(properties.map(p => p.location)))],
    [properties]
  );

  const filtered = useMemo(() => {
    return properties.filter(p => {
      const statusMatch = status === "All" || p.status === status;
      const locationMatch = location === "All" || p.location === location;
      return statusMatch && locationMatch && matchesSearch(p, search);
    });
  }, [properties, status, location, search]);

  return (
    <>
      <Suspense fallback={null}>
        <SearchFromUrl onChange={setSearch} />
      </Suspense>

      {/* 🔽 FILTER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:gap-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search properties or areas"
            aria-label="Search properties"
            className="col-span-2 sm:w-64 px-4 py-3 rounded-xl border bg-white text-sm shadow-sm"
          />

          {/* Location Dropdown */}
          <select
            aria-label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="min-w-0 px-4 py-3 rounded-xl border bg-white text-sm shadow-sm"
          >
            {locations.map(loc => (
              <option key={loc} value={loc}>
                {loc === "All" ? "All Locations" : titleCase(loc)}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            aria-label="Property type"
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as PropertyStatus | "All")
            }
            className="min-w-0 px-4 py-3 rounded-xl border bg-white text-sm shadow-sm"
          >
            <option value="All">All Status</option>
            <option value="Buy">Buy</option>
            <option value="Rent">Rent</option>
            <option value="Land">Land</option>
          </select>
        </div>

        <div className="flex w-full items-center justify-between gap-4 text-sm text-neutral-600 sm:w-auto">
          {filtered.length} {filtered.length === 1 ? "property" : "properties"} found
          <div className="flex rounded-xl border bg-white p-1 shadow-sm">
            {(["list", "map"] as const).map((option) => (
              <button
                key={option}
                onClick={() => setView(option)}
                aria-pressed={view === option}
                className={`rounded-lg px-4 py-2 font-semibold capitalize transition-colors ${
                  view === option ? "bg-luxury-navy text-white" : "hover:bg-neutral-100"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 🏘 PROPERTY GRID */}
      {filtered.length > 0 && view === "map" ? (
        <PropertyMap properties={filtered} />
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((property, i) => (
            <Reveal key={property.slug} delay={(i % 3) * 0.08} className="h-full">
              <PropertyCard {...property} priority={i < 3} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="py-24 text-center text-neutral-500">
          <p className="mb-4">No properties match your search.</p>
          <button
            onClick={() => {
              setSearch("");
              setLocation("All");
              setStatus("All");
            }}
            className="btn btn-ghost"
          >
            Show all properties
          </button>
        </div>
      )}
    </>
  );
}

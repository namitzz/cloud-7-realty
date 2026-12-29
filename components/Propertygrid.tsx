"use client";

import PropertyCard from "@/components/PropertyCard";
import { PropertyStatus } from "@/lib/data";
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
  coverImage?: string;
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
        <div className="flex flex-wrap gap-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search properties or areas"
            aria-label="Search properties"
            className="w-full sm:w-64 px-4 py-2 rounded-lg border bg-white text-sm shadow-sm"
          />

          {/* Location Dropdown */}
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-4 py-2 rounded-lg border bg-white text-sm shadow-sm"
          >
            {locations.map(loc => (
              <option key={loc} value={loc}>
                {loc === "All" ? "All Locations" : loc}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as PropertyStatus | "All")
            }
            className="px-4 py-2 rounded-lg border bg-white text-sm shadow-sm"
          >
            <option value="All">All Status</option>
            <option value="Buy">Buy</option>
            <option value="Rent">Rent</option>
            <option value="Land">Land</option>
          </select>
        </div>

        <div className="text-sm text-neutral-600">
          {filtered.length} {filtered.length === 1 ? "property" : "properties"} found
        </div>
      </div>

      {/* 🏘 PROPERTY GRID */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map(property => (
            <PropertyCard key={property.slug} {...property} />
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

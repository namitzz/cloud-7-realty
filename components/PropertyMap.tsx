"use client";

import { Property } from "@/lib/data";
import { locateArea } from "@/lib/areas";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";

export type MapProperty = Pick<
  Property,
  "slug" | "title" | "location" | "price" | "status" | "coverImage"
>;
export type MappedProperty = MapProperty & { position: [number, number] };

const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** The properties near the middle, so one far-off listing doesn't zoom the map out. */
export function mainCluster(properties: MappedProperty[]): MappedProperty[] {
  const lat = median(properties.map((p) => p.position[0]));
  const lng = median(properties.map((p) => p.position[1]));
  const near = properties.filter(
    ({ position }) =>
      Math.abs(position[0] - lat) < 0.08 && Math.abs(position[1] - lng) < 0.12
  );
  return near.length > properties.length / 2 ? near : properties;
}

// Leaflet needs the browser, and is only downloaded where a map is shown
const PropertyMapInner = dynamic(() => import("./PropertyMapInner"), {
  ssr: false,
});

export default function PropertyMap({
  properties,
  className = "h-[420px] sm:h-[560px]",
}: {
  properties: MapProperty[];
  className?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const mapped = useMemo(
    () =>
      properties.flatMap((property) => {
        const position = locateArea(property.location);
        return position ? [{ ...property, position }] : [];
      }),
    [properties]
  );
  const missing = properties.length - mapped.length;

  if (!mapped.length) return null;
  const outside = mapped.length - mainCluster(mapped).length;

  return (
    <div>
      {/* "isolate" keeps Leaflet's high z-indexes below the site menu */}
      <div
        className={`relative isolate overflow-hidden rounded-3xl bg-neutral-200 shadow-lg ring-1 ring-black/5 ${className}`}
      >
        <PropertyMapInner properties={mapped} showAll={showAll} />
        {outside > 0 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="absolute left-4 top-4 z-[1000] rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-luxury-navy shadow-md transition-colors hover:bg-luxury-navy hover:text-white"
          >
            {showAll ? "Back to Srinagar" : `Show all ${mapped.length}`}
          </button>
        )}
      </div>
      <p className="mt-3 text-sm text-neutral-600">
        Circles show the general area, not the exact address.
        {missing > 0 &&
          ` ${missing} ${missing === 1 ? "property is" : "properties are"} not on the map yet.`}
      </p>
    </div>
  );
}

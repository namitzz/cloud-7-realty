"use client";

import { MappedProperty, mainCluster } from "@/components/PropertyMap";
import { formatPrice, titleCase } from "@/lib/format";
import imageLoader from "@/lib/imageLoader";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet/dist/leaflet.css";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const CIRCLE = 60;

/** Round photo with the price underneath. Built as DOM so text is never parsed as HTML. */
function propertyIcon(property: MappedProperty) {
  const wrap = document.createElement("div");
  wrap.className = "map-property";
  const img = document.createElement("img");
  img.src = imageLoader({ src: property.coverImage, width: 256 });
  img.alt = "";
  const price = document.createElement("span");
  price.textContent = formatPrice(property.price);
  wrap.append(img, price);
  return L.divIcon({ html: wrap, className: "", iconSize: [CIRCLE, CIRCLE] });
}

export default function PropertyMapInner({
  properties,
}: {
  properties: MappedProperty[];
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Wheel zoom is off so the map doesn't catch people scrolling the page
    const instance = L.map(container.current!, { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 17,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(instance);
    map.current = instance;
    return () => {
      instance.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map.current || !properties.length) return;

    // Nearby properties merge into a numbered circle; clicking it zooms in,
    // and properties sharing one area fan out so each can be clicked.
    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 50,
      spiderfyDistanceMultiplier: 2.4,
      iconCreateFunction: (group) =>
        L.divIcon({
          html: `<div class="map-cluster">${group.getChildCount()}</div>`,
          className: "",
          iconSize: [52, 52],
        }),
    });

    for (const property of properties) {
      const name = titleCase(property.title);
      L.marker(property.position, { icon: propertyIcon(property), title: name, alt: name })
        .on("click", () => router.push(`/properties/${property.slug}`))
        .addTo(cluster);
    }

    map.current.fitBounds(L.latLngBounds(mainCluster(properties).map((p) => p.position)), {
      padding: [50, 50],
      maxZoom: 14,
    });
    cluster.addTo(map.current);
    return () => {
      cluster.remove();
    };
  }, [properties, router]);

  return <div ref={container} className="h-full w-full" />;
}

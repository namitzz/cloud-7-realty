"use client";

import { MappedProperty, mainCluster } from "@/components/PropertyMap";
import { formatPrice, STATUS_LABELS, titleCase } from "@/lib/format";
import imageLoader from "@/lib/imageLoader";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet/dist/leaflet.css";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const CIRCLE = 56;

// Built as DOM nodes so text from the sheet is never parsed as HTML
function element(tag: string, className: string, text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function photo(property: MappedProperty, className: string) {
  const img = document.createElement("img");
  img.src = imageLoader({ src: property.coverImage, width: 480 });
  img.alt = "";
  img.className = className;
  return img;
}

/** Round photo with the price underneath. */
function propertyIcon(property: MappedProperty) {
  const pin = element("div", "map-pin");
  pin.append(
    photo(property, "map-pin-photo"),
    element("span", "map-pin-price", formatPrice(property.price))
  );
  return L.divIcon({ html: pin, className: "", iconSize: [CIRCLE, CIRCLE] });
}

/** Stack of properties: one photo with the number on top. */
function groupIcon(properties: MappedProperty[]) {
  const pin = element("div", "map-pin map-group");
  pin.append(
    photo(properties[0], "map-pin-photo"),
    element("span", "map-group-count", String(properties.length))
  );
  return L.divIcon({ html: pin, className: "", iconSize: [CIRCLE, CIRCLE] });
}

/** Shown when pointing at a property with a mouse. */
function previewCard(property: MappedProperty) {
  const card = element("div", "map-card");
  const text = element("div", "map-card-text");
  text.append(
    element(
      "p",
      "map-card-meta",
      `${STATUS_LABELS[property.status]} · ${titleCase(property.location)}`
    ),
    element("p", "map-card-title", titleCase(property.title)),
    element("p", "map-card-price", formatPrice(property.price))
  );
  card.append(photo(property, "map-card-photo"), text);
  return card;
}

export default function PropertyMapInner({
  properties,
  showAll,
}: {
  properties: MappedProperty[];
  showAll: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Wheel zoom is off so the map doesn't catch people scrolling the page
    const instance = L.map(container.current!, {
      scrollWheelZoom: false,
      zoomControl: false,
    });
    L.control.zoom({ position: "bottomright" }).addTo(instance);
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
    const instance = map.current;
    if (!instance || !properties.length) return;

    // Nearby properties merge into one circle; clicking it zooms in, and
    // properties sharing one area fan out so each can be clicked.
    const byMarker = new Map<L.Marker, MappedProperty>();
    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 58,
      spiderfyDistanceMultiplier: 2.4,
      spiderLegPolylineOptions: { weight: 1.5, color: "#1E293B", opacity: 0.35 },
      iconCreateFunction: (group) =>
        groupIcon(group.getAllChildMarkers().map((marker) => byMarker.get(marker)!)),
    });

    const canHover = window.matchMedia("(hover: hover)").matches;
    for (const property of properties) {
      const marker = L.marker(property.position, {
        icon: propertyIcon(property),
        alt: titleCase(property.title),
        riseOnHover: true,
      }).on("click", () => router.push(`/properties/${property.slug}`));
      if (canHover) {
        marker.bindTooltip(previewCard(property), {
          direction: "top",
          offset: [0, -CIRCLE / 2 - 4],
          opacity: 1,
          className: "map-tooltip",
        });
      }
      byMarker.set(marker, property);
      cluster.addLayer(marker);
    }

    // The map needs a view before clusters can be added
    instance.fitBounds(L.latLngBounds(properties.map((p) => p.position)), {
      animate: false,
    });
    cluster.addTo(instance);
    return () => {
      cluster.remove();
    };
  }, [properties, router]);

  useEffect(() => {
    if (!properties.length) return;
    const shown = showAll ? properties : mainCluster(properties);
    map.current?.fitBounds(L.latLngBounds(shown.map((p) => p.position)), {
      paddingTopLeft: [48, 64],
      paddingBottomRight: [64, 72],
      maxZoom: 14,
    });
  }, [properties, showAll]);

  return <div ref={container} className="property-map h-full w-full" />;
}

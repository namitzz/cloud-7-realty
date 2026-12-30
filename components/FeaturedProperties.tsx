"use client";

import PropertyCard from "@/components/PropertyCard";
import { Property } from "@/lib/data";
import { fadeUp, stagger } from "@/lib/motion";
import { motion } from "framer-motion";

interface FeaturedPropertiesProps {
  id?: string;
  properties: Property[];
}

export default function FeaturedProperties({
  id = "properties",
  properties,
}: FeaturedPropertiesProps) {
  const featuredProperties = properties.slice(0, 3);

  if (featuredProperties.length === 0) return null;

  return (
    <section
      id={id}
      className="py-14 sm:py-20 bg-gradient-to-br from-background via-luxury-50 to-background relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-96 h-96 bg-luxury-gold/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-luxury-gold/5 rounded-full blur-3xl" />

      <div className="container-custom relative z-10">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="text-center mb-10 sm:mb-12"
        >
          <span className="text-luxury-gold text-sm font-semibold tracking-[0.25em] uppercase block mb-4">
            Premium Selection
          </span>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold mb-6 bg-gradient-to-r from-luxury-navy via-luxury-slate to-luxury-navy bg-clip-text text-transparent">
            Featured Properties
          </h2>

          <p className="text-neutral-600 max-w-2xl mx-auto text-lg leading-relaxed">
            A curated selection of our most sought-after properties.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          variants={stagger}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10"
        >
          {featuredProperties.map((property) => (
            <motion.div key={property.slug} variants={fadeUp}>
              <PropertyCard {...property} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

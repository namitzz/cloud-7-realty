"use client";

import { whatsappLink } from "@/lib/whatsapp";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";

export default function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = () => {
    if (!query.trim()) return;
    router.push(`/properties?search=${encodeURIComponent(query)}`);
  };

  return (
    <section
      className="
        relative flex
        min-h-[100svh]
        sm:min-h-[800px]
        lg:min-h-screen
        items-center justify-center
        overflow-hidden
        bg-black
        text-white
      "
    >
      {/* 🎥 Background Video (mobile-safe with poster fallback) */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster="/hero-poster-mobile.jpg"
        className="
          absolute inset-0
          h-full w-full
          min-h-full min-w-full
          object-cover
          object-[center_40%]
          sm:object-center
        "
      >
        {/* Mobile video */}
        <source
          src="/hero-mobile.mp4"
          type="video/mp4"
          media="(max-width: 640px)"
        />

        {/* Desktop / tablet video */}
        <source
          src="/hero-desktop.mp4"
          type="video/mp4"
          media="(min-width: 641px)"
        />
      </video>

      {/* 🌫 Readability overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/75" />

      {/* 🧭 Logo */}
      <div className="absolute top-6 left-1/2 z-30 -translate-x-1/2">
        <Link href="/" aria-label="Home">
          <Image
            src="/logo.png"
            alt="Cloud Seven Realty"
            width={220}
            height={80}
            priority
            className="h-[52px] w-auto sm:h-[60px]"
          />
        </Link>
      </div>

      {/* 🔍 Content */}
      <div className="relative z-20 flex w-full flex-col items-center px-4 pt-24 pb-10 text-center">
        <h1 className="max-w-4xl text-4xl font-serif font-bold leading-tight sm:text-6xl lg:text-7xl">
          Find your place in <span className="text-luxury-gold">Kashmir</span>
        </h1>
        <p className="mb-8 mt-4 max-w-2xl text-base text-white/90 sm:mb-10 sm:text-xl">
          Homes, land and commercial property in Srinagar and beyond
        </p>

        {/* Search */}
        <div className="relative w-full max-w-[750px]">
          <input
            type="text"
            placeholder="Search properties, locations, communities..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            aria-label="Search properties"
            className="
              w-full rounded-full
              bg-neutral-900/70 sm:bg-white/20
              backdrop-blur-md
              px-6 sm:px-8
              py-3 sm:py-4
              pr-14
              text-[15px] sm:text-[17px]
              text-white placeholder-white/80
              shadow-xl
              focus:outline-none
            "
          />

          <button
            onClick={handleSearch}
            aria-label="Search"
            className="
              absolute right-2 top-1/2 -translate-y-1/2
              rounded-full
              p-3
              text-white
              opacity-80
              transition
              hover:opacity-100
            "
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        </div>

        {/* Actions */}
        <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
          <a
            href={whatsappLink("Hi, I'm looking for a property. Can you help?")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn gap-2 bg-green-700 text-white hover:bg-green-800"
          >
            <FaWhatsapp className="h-5 w-5" aria-hidden />
            WhatsApp us
          </a>
          <Link
            href="/properties"
            className="btn border border-white/60 text-white hover:bg-white hover:text-luxury-navy"
          >
            View properties
          </Link>
        </div>

        {/* ⬇ Scroll Indicator */}
        <div className="mt-10 hidden sm:block">
          <Link
            href="#properties"
            aria-label="Scroll to properties"
            className="group flex flex-col items-center"
          >
            <div className="flex h-14 w-9 items-start justify-center rounded-full border border-white/40 p-2">
              <div className="h-2 w-2 animate-bounce rounded-full bg-white"></div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

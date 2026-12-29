import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us - Cloud Seven Realty, Srinagar",
  description:
    "Call, WhatsApp or message Cloud Seven Realty about buying, selling or renting property in Srinagar and across Jammu & Kashmir.",
  alternates: { canonical: "/contact/" },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

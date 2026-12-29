import LegalPage from "@/components/LegalPage";
import { CONTACT } from "@/lib/contact";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use - Cloud Seven Realty",
  description: "Terms for using the Cloud Seven Realty website.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      intro="These terms apply when you use the Cloud Seven Realty website."
      sections={[
        {
          heading: "Property information",
          body: "Listings are provided for general information. Prices, sizes and availability can change, so please confirm the current details with us before making a decision.",
        },
        {
          heading: "Not an offer",
          body: "A listing on this website is an invitation to enquire. It is not a binding offer or contract.",
        },
        {
          heading: "Photos and content",
          body: "Please do not copy or reuse the photos, text or branding on this website without permission.",
        },
        {
          heading: "Other websites",
          body: "This website links to services such as WhatsApp, Google Maps and Instagram. We do not control those services, and their own terms apply.",
        },
        {
          heading: "Contact",
          body: `Questions about these terms? Email ${CONTACT.emails[0]}.`,
        },
      ]}
    />
  );
}

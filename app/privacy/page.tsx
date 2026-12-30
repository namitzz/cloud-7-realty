import LegalPage from "@/components/LegalPage";
import { CONTACT } from "@/lib/contact";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy - Cloud Seven Realty",
  description: "How Cloud Seven Realty handles the details you share with us.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This page explains what information this website collects and how Cloud Seven Realty uses it."
      sections={[
        {
          heading: "What we collect",
          body: "When you send us a message or enquiry, we receive the details you enter: your name, phone number and, on the contact form, your email address and message. For property enquiries we also record which property you asked about.",
        },
        {
          heading: "How we use it",
          body: "We use your details to reply to you and help with your property enquiry.",
        },
        {
          heading: "Where it is stored",
          body: "Messages sent through this website are stored in Google Sheets. The website is hosted by Vercel. If you contact us on WhatsApp, WhatsApp's own privacy policy also applies. Our property maps load from OpenStreetMap, which receives your IP address when a map is shown.",
        },
        {
          heading: "Website statistics",
          body: "We use analytics tools, including Vercel Analytics and possibly Google Analytics, to understand which pages are visited and how the website performs. Google Analytics may use cookies.",
        },
        {
          heading: "Your choices",
          body: `To see, correct or delete the details you have sent us, email ${CONTACT.emails[0]} or call ${CONTACT.phones[0]}.`,
        },
      ]}
    />
  );
}

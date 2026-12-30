// Google Apps Script attached to the "Cloud Seven Properties" sheet. It adds
// contact messages and property enquiries to their own tabs.
const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxtXqHMwi_TIpJQ6ymiG1FYZVyjKFvqmAeWc6L5UIWJ3ADMMT1q0Oy5UkgiPIPIaOOE/exec";

type Enquiry =
  | { type: "contact"; name: string; email: string; phone: string; message: string }
  | { type: "property"; name: string; phone: string; property: string };

/** Resolves only once the sheet has saved the enquiry; throws otherwise. */
export async function submitEnquiry(enquiry: Enquiry): Promise<void> {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    // Apps Script can't answer the preflight request that JSON would trigger
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(enquiry),
  });
  if (!res.ok) throw new Error(`Enquiry script returned ${res.status}`);

  const result = await res.json();
  if (!result.success) throw new Error(result.error || "Enquiry not saved");
}

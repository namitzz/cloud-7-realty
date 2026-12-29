import { getServiceAccountCredentials } from "@/lib/google/credentials";
import { google } from "googleapis";
import { NextResponse } from "next/server";

const CONTACT_TAB = "Contacted Messages";

/**
 * Clean a visitor-supplied value for the sheet. The leading apostrophe makes
 * Sheets keep it as text, so "=..." can't run as a formula and phone numbers
 * keep their "+" and leading zeros.
 */
function cell(value: unknown, maxLength: number): string {
  const text = typeof value === "string" ? value.trim().slice(0, maxLength) : "";
  return text && `'${text}`;
}

export async function POST(req: Request) {
  let body;
  try {
    body = await req.json();
  } catch {
    body = null;
  }

  const name = cell(body?.name, 200);
  const phone = cell(body?.phone, 50);

  if (!name || !phone) {
    return NextResponse.json(
      { success: false, message: "Name and phone are required" },
      { status: 400 }
    );
  }

  try {
    const spreadsheetId =
      process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    if (!spreadsheetId) throw new Error("Missing GOOGLE_SHEET_ID");

    const auth = new google.auth.GoogleAuth({
      credentials: getServiceAccountCredentials(),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const sheets = google.sheets({ version: "v4", auth });

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${CONTACT_TAB}!A1`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [
          [
            new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
            name,
            cell(body.email, 200),
            phone,
            cell(body.message, 5000),
            "contact",
          ],
        ],
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Lead submission failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save lead" },
      { status: 500 }
    );
  }
}

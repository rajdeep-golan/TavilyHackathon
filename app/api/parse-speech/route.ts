import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const maxDuration = 30;

/** Last-resort local split so voice still works if the model call fails. */
function heuristicSplit(t: string): { concept: string; address: string } {
  // Look for a street-address-shaped fragment: number + words + street type.
  const re =
    /\b\d{2,6}\s+[A-Za-z0-9.'\-]+(?:\s+[A-Za-z0-9.'\-]+){0,4}\s+(?:ave|avenue|st|street|blvd|boulevard|way|rd|road|pl|place|dr|drive|ln|lane|ct|court|ter|terrace|pkwy|parkway|sq|square)\b[^,.]*/i;
  const m = t.match(re);
  if (!m) return { concept: t.trim(), address: "" };
  const address = m[0].trim();
  const concept = t
    .replace(m[0], "")
    .replace(/\b(at|on|located at|in|near|address is|the address is)\s*$/i, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[,\s]+$/, "")
    .trim();
  return { concept: concept || t.trim(), address };
}

const SYSTEM = `You split one spoken sentence from a prospective Seattle business owner into two fields.

Return ONLY JSON: {"concept": string, "address": string}

- concept: what they want to open, cleaned into a clear noun phrase. Keep size, seating, kitchen and service details. Remove filler ("um", "I want to", "I'm thinking of").
- address: the street address only, normalised to Seattle conventions. Expand spoken forms: "southwest" to SW, "northeast" to NE, "avenue" to Ave, "street" to St, "forty five seventeen" to 4517. Append ", Seattle, WA" if a city is not stated. If no address was spoken, return "".
- Never invent an address. Never invent business details.

The speech is transcribed audio, so expect missing punctuation and homophones ("California Avenue Southwest" = "California Ave SW").`;

export async function POST(req: NextRequest) {
  let transcript = "";
  try {
    const body = await req.json();
    transcript = String(body.transcript ?? "").slice(0, 800).trim();
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }
  if (!transcript) return Response.json({ concept: "", address: "" });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return Response.json(heuristicSplit(transcript));

  try {
    const anthropic = new Anthropic({ apiKey });
    const msg = await anthropic.messages.create({
      model: "claude-opus-5",
      max_tokens: 400,
      system: SYSTEM,
      messages: [{ role: "user", content: transcript }],
    });
    const text = msg.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("");
    const a = text.indexOf("{");
    const b = text.lastIndexOf("}");
    if (a === -1 || b === -1) throw new Error("no json");
    const parsed = JSON.parse(text.slice(a, b + 1)) as {
      concept?: string;
      address?: string;
    };
    return Response.json({
      concept: String(parsed.concept ?? "").trim(),
      address: String(parsed.address ?? "").trim(),
    });
  } catch {
    return Response.json(heuristicSplit(transcript));
  }
}

// Server-only: the Chief of Staff's voice. Speaks a line once, keeps the audio
// in private storage keyed by voice and text, and returns a short-lived link.
import { generateSpeech } from "@lovable.dev/ai-gateway";

import { CHIEF_OF_STAFF_VOICE_ID } from "./persona";

const BUCKET = "chief-of-staff-voice";
const MAX_CHARS = 700;

/** A playable link to her saying `text`, or null when it could not be produced. */
export async function chiefOfStaffSpeech(text: string): Promise<string | null> {
  const line = text.replace(/\s+/g, " ").trim().slice(0, MAX_CHARS);
  if (line.length < 2) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${CHIEF_OF_STAFF_VOICE_ID}|${line}`));
  const hash = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
  const path = `${CHIEF_OF_STAFF_VOICE_ID}/${hash}.mp3`;
  const store = supabaseAdmin.storage.from(BUCKET);

  const saved = await store.createSignedUrl(path, 900);
  if (saved.data?.signedUrl) return saved.data.signedUrl;

  try {
    const audio = await generateSpeech({ model: "elevenlabs/eleven_v3", voice_id: CHIEF_OF_STAFF_VOICE_ID, text: line, output_format: "mp3_44100_64" });
    const blob = await audio.blob();
    const up = await store.upload(path, blob, { contentType: "audio/mpeg", upsert: true });
    if (up.error) {
      console.error("[chief-of-staff] voice could not be saved", up.error);
      return null;
    }
    const fresh = await store.createSignedUrl(path, 900);
    return fresh.data?.signedUrl ?? null;
  } catch (err) {
    console.error("[chief-of-staff] voice could not be produced", err);
    return null;
  }
}

// lib/rsvp.ts
import { supabase } from "./supabaseClient";

export async function toggleRsvp(eventId: string, userId: string, chosenStatus = "going") {
  const payload = {
    event_id: eventId,
    user_id: userId,
    status: chosenStatus,
  };
  const { data, error } = await supabase
    .from("rsvps")
    .upsert(payload, { onConflict: ["event_id", "user_id"] })
    .select()
    .single();
  return { data, error };
}

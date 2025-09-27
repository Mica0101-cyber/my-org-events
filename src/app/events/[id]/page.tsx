// app/events/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import { useAuth } from "../../../components/SupabaseProvider";
import { useToast } from "../../../components/ToastProvider";

export default function EventDetailsPage() {
  const params = useParams();
  const id = params?.id!;
  const [event, setEvent] = useState<any>(null);
  const [attendees, setAttendees] = useState<any[]>([]);
  const { user } = useAuth();
  const { push } = useToast();

  const fetchDetails = async () => {
    const { data: ev, error: evErr } = await supabase.from("events").select("*").eq("id", id).single();
    if (evErr) return push("Unable to load event", "error");
    setEvent(ev);

    // join rsvps -> profiles (make sure FK exists or do manual join)
    const { data: r, error: rErr } = await supabase.from("rsvps").select("status, profiles(id, full_name, photo)").eq("event_id", id).order("created_at", { ascending: true });
    if (rErr) return push("Unable to load attendees", "error");
    setAttendees(r ?? []);
  };

  useEffect(() => {
    fetchDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const rsvp = async (status = "going") => {
    if (!user) return push("Sign in first", "error");
    const { error } = await supabase.from("rsvps").upsert({ event_id: id, user_id: user.id, status }, { onConflict: ["event_id", "user_id"] });
    if (error) push(error.message, "error");
    else {
      push("RSVP saved", "success");
      fetchDetails();
    }
  };

  if (!event) return <p className="p-6">Loading…</p>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold">{event.title}</h1>
      <p className="text-sm text-gray-600">{new Date(event.starts_at).toLocaleString()}</p>
      <p className="mt-4">{event.description}</p>

      <div className="mt-4 flex gap-2">
        <button className="px-4 py-2 bg-org-blue text-white rounded" onClick={() => rsvp("going")}>
          I'm going
        </button>
        <button className="px-4 py-2 border rounded" onClick={() => rsvp("interested")}>
          Interested
        </button>
      </div>

      <section className="mt-6">
        <h2 className="font-semibold">Attendees</h2>
        <ul className="mt-2">
          {attendees.map((a) => (
            <li key={a.profiles?.id ?? Math.random()} className="flex items-center gap-3 py-2">
              {a.profiles?.photo && <img src={a.profiles.photo} className="w-8 h-8 rounded-full" alt="" />}
              <div>
                <div className="font-medium">{a.profiles?.full_name ?? "Unknown"}</div>
                <div className="text-xs text-gray-500">{a.status}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

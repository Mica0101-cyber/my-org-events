// app/events/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import EventCard from "../../components/EventCard";
import EventFilters from "../../components/EventFilters";
import { useAuth } from "../../components/SupabaseProvider";
import { useToast } from "../../components/ToastProvider";

type EventType = {
  id: string;
  title: string;
  description?: string;
  starts_at: string;
  location?: string;
  category?: string;
  organizer?: string;
};

export default function EventsPage() {
  const [events, setEvents] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ search: "", dateFrom: "", dateTo: "", category: "" });
  const { user } = useAuth();
  const { push } = useToast();

  const fetchEvents = async () => {
    setLoading(true);
    try {
      let q: any = supabase.from("events").select("*").eq("status", "approved").order("starts_at", { ascending: true });
      if (filters.category) q = q.eq("category", filters.category);
      if (filters.dateFrom) q = q.gte("starts_at", new Date(filters.dateFrom).toISOString());
      if (filters.dateTo) q = q.lte("starts_at", new Date(filters.dateTo).toISOString());
      if (filters.search) {
        const search = filters.search;
        q = q.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
      }
      const { data, error } = await q;
      if (error) throw error;
      setEvents(data ?? []);
    } catch (err: any) {
      push("Unable to load events: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    // Realtime subscription: refetch on any change (simple approach)
    const channel = supabase
      .channel("public:events")
      .on("postgres_changes", { event: "*", schema: "public", table: "events" }, () => {
        fetchEvents();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRsvp = async (eventId: string) => {
    if (!user) return push("Sign in to RSVP", "error");
    const { data, error } = await supabase.from("rsvps").upsert({
      event_id: eventId,
      user_id: user.id,
      status: "going",
    }, { onConflict: ["event_id", "user_id"] }).select().single();
    if (error) push("Unable to RSVP: " + error.message, "error");
    else push("RSVP saved ✅", "success");
  };

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Upcoming events</h1>
      <EventFilters filters={filters} setFilters={setFilters} />
      {loading ? (
        <p className="mt-4">Loading…</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {events.map((e) => (
            <EventCard key={e.id} event={e} onRsvp={() => handleRsvp(e.id)} />
          ))}
        </div>
      )}
    </main>
  );
}

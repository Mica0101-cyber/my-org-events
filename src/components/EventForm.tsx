// components/EventForm.tsx
"use client";

import React, { useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "./SupabaseProvider";
import { useToast } from "./ToastProvider";
import { useRouter } from "next/navigation";

type FormValues = {
  title: string;
  description: string;
  starts_at: string;
  ends_at?: string;
  location: string;
  category?: string;
  capacity?: number;
};

const validate = (f: FormValues) => {
  if (!f.title || f.title.trim().length < 3) return "Title is required (min 3 chars).";
  if (!f.description || f.description.trim().length < 10) return "Description is required (min 10 chars).";
  if (!f.starts_at) return "Start date/time is required.";
  if (f.ends_at && new Date(f.ends_at) < new Date(f.starts_at)) return "End time cannot be before start time.";
  return null;
};

export default function EventForm({ initial = {} as Partial<FormValues> }: { initial?: Partial<FormValues> }) {
  const { user } = useAuth();
  const { push } = useToast();
  const router = useRouter();

  const [form, setForm] = useState<FormValues>({
    title: initial.title ?? "",
    description: initial.description ?? "",
    starts_at: initial.starts_at ?? "",
    ends_at: initial.ends_at ?? "",
    location: initial.location ?? "",
    category: initial.category ?? "",
    capacity: initial.capacity ?? 0,
  });
  const [loading, setLoading] = useState(false);

  const onChange = (k: keyof FormValues, v: any) => setForm((s) => ({ ...s, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return push("Please sign in to create an event.", "error");
    const err = validate(form);
    if (err) return push(err, "error");

    setLoading(true);
    const eventRow = {
      title: form.title.trim(),
      description: form.description.trim(),
      starts_at: new Date(form.starts_at).toISOString(),
      ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
      location: form.location,
      organizer: user.id,
      category: form.category || null,
      capacity: form.capacity || null,
      status: "pending",
    };

    const { error } = await supabase.from("events").insert([eventRow]);
    setLoading(false);

    if (error) {
      push(`Unable to create event: ${error.message}`, "error");
      return;
    }

    push("Event created and sent for approval ✅", "success");
    router.push("/events");
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Create event</h2>

      <label className="block mb-2 text-sm">
        Title
        <input value={form.title} onChange={(e) => onChange("title", e.target.value)} className="mt-1 w-full p-2 border rounded" />
      </label>

      <label className="block mb-2 text-sm">
        Description
        <textarea value={form.description} onChange={(e) => onChange("description", e.target.value)} className="mt-1 w-full p-2 border rounded" rows={5} />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label className="block text-sm">
          Start
          <input type="datetime-local" value={form.starts_at} onChange={(e) => onChange("starts_at", e.target.value)} className="mt-1 w-full p-2 border rounded" />
        </label>

        <label className="block text-sm">
          End
          <input type="datetime-local" value={form.ends_at} onChange={(e) => onChange("ends_at", e.target.value)} className="mt-1 w-full p-2 border rounded" />
        </label>
      </div>

      <label className="block mt-3 text-sm">
        Location
        <input value={form.location} onChange={(e) => onChange("location", e.target.value)} className="mt-1 w-full p-2 border rounded" />
      </label>

      <div className="flex gap-2 mt-3">
        <button type="submit" disabled={loading} className="px-4 py-2 bg-org-blue text-white rounded">
          {loading ? "Saving..." : "Create event"}
        </button>
        <button type="button" onClick={() => { setForm({ title: "", description: "", starts_at: "", ends_at: "", location: "", category: "", capacity: 0 }); push("Cleared form", "info"); }} className="px-4 py-2 border rounded">
          Clear
        </button>
      </div>
    </form>
  );
}

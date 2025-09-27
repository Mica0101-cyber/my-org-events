// app/admin/dashboard/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabaseClient";
import { useAuth } from "../../../components/SupabaseProvider";
import { useToast } from "../../../components/ToastProvider";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [pending, setPending] = useState<any[]>([]);
  const { push } = useToast();

  const fetchPending = async () => {
    const { data } = await supabase.from("events").select("*").eq("status", "pending").order("created_at", { ascending: true });
    setPending(data ?? []);
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const doAction = async (eventId: string, action: "approve" | "reject") => {
    // get token
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    const headers: any = { "content-type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    else headers["x-admin-secret"] = process.env.NEXT_PUBLIC_ADMIN_SECRET || ""; // dev fallback (careful)

    try {
      const res = await fetch("/api/admin/approve", {
        method: "POST",
        headers,
        body: JSON.stringify({ eventId, action }),
      });
      const json = await res.json();
      if (json?.success) {
        push(`Event ${action}d`, "success");
        fetchPending();
      } else {
        push("Error: " + JSON.stringify(json), "error");
      }
    } catch (err: any) {
      push("Server error: " + err.message, "error");
    }
  };

  if (!user) return <p className="p-6">Please sign in as an admin.</p>;

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Admin — Pending events</h1>
      <div className="mt-4 space-y-4">
        {pending.length === 0 && <p>No pending events.</p>}
        {pending.map((ev) => (
          <div key={ev.id} className="p-3 bg-white rounded shadow flex justify-between items-center">
            <div>
              <div className="font-semibold">{ev.title}</div>
              <div className="text-sm text-gray-500">{new Date(ev.starts_at).toLocaleString()}</div>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1 bg-green-600 text-white rounded hover:opacity-90" onClick={() => doAction(ev.id, "approve")}>
                Approve
              </button>
              <button className="px-3 py-1 bg-red-500 text-white rounded hover:opacity-90" onClick={() => doAction(ev.id, "reject")}>
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

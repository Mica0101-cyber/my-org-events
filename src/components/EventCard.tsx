// components/EventCard.tsx
"use client";

import Link from "next/link";
import { format } from "date-fns";

type EventType = {
  id: string;
  title: string;
  description?: string;
  starts_at: string;
  location?: string;
};

export default function EventCard({ event, onRsvp }: { event: EventType; onRsvp: () => void }) {
  return (
    <article className="bg-white shadow-sm rounded-lg p-4 flex flex-col h-full">
      <h3 className="text-lg font-semibold text-org-blue">{event.title}</h3>
      <p className="text-sm text-gray-500">{format(new Date(event.starts_at), "PPP p")}</p>
      <p className="mt-2 text-sm text-gray-700 line-clamp-2">{event.description}</p>
      <p className="mt-2 text-xs text-gray-500">{event.location}</p>

      <div className="mt-auto flex items-center justify-between pt-4">
        <Link href={`/events/${event.id}`} className="text-sm underline">
          Details
        </Link>
        <button className="px-3 py-1 rounded-md border border-org-blue text-org-blue hover:bg-org-blue hover:text-white" onClick={onRsvp}>
          RSVP
        </button>
      </div>
    </article>
  );
}

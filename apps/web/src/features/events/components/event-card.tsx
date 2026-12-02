import Link from "next/link";
import { formatEventDate, formatSeats } from "@/lib/format";
import type { EventItem } from "../types/event.types";
import { CityBadge } from "./city-badge";

interface EventCardProps {
  event: EventItem;
}

export function EventCard({ event }: EventCardProps) {
  const soldOut = event.availableSeats <= 0;

  return (
    <Link
      href={`/eventos/${event.id}`}
      className="flex w-full flex-col gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-violet-500"
    >
      <CityBadge city={event.city} />
      <h2 className="text-lg font-semibold">{event.title}</h2>
      <div className="space-y-1 text-sm text-neutral-400">
        <p>
          {formatEventDate(event.eventDate)} · {event.startTime}
        </p>
        <p>{event.location}</p>
      </div>
      <p
        className={`mt-auto text-sm font-medium ${soldOut ? "text-red-400" : "text-emerald-400"}`}
      >
        {formatSeats(event.availableSeats)}
      </p>
    </Link>
  );
}

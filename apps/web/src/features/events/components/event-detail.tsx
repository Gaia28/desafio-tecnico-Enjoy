"use client";

import Link from "next/link";
import { formatEventDate, formatWaitlistCount } from "@/lib/format";
import { useEvent } from "../hooks/use-event";
import { CityBadge } from "./city-badge";
import { MyReservation } from "./my-reservation";
import { ReservationForm } from "./reservation-form";

export function EventDetail({ eventId }: { eventId: string }) {
  const { event, isLoading, error, refresh } = useEvent(eventId);

  return (
    <div className="space-y-6">
      <Link href="/eventos" className="text-sm text-neutral-400 hover:text-neutral-200">
        ← Voltar para eventos
      </Link>

      {isLoading ? (
        <p className="text-neutral-400">Carregando evento...</p>
      ) : error || !event ? (
        <p className="rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-red-300">
          {error ?? "Evento não encontrado"}
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-[1fr_320px]">
          <section className="space-y-4">
            <CityBadge city={event.city} />
            <h1 className="text-3xl font-semibold">{event.title}</h1>
            <div className="space-y-1 text-neutral-400">
              <p>
                {formatEventDate(event.eventDate)} · {event.startTime}
              </p>
              <p>{event.location}</p>
            </div>
            <p className="text-neutral-300">{event.description}</p>
            <p className="text-sm text-neutral-400">
              {event.reservedCount} de {event.capacity} vagas preenchidas
              {event.waitlistCount > 0 &&
                ` · ${formatWaitlistCount(event.waitlistCount)}`}
            </p>
          </section>

          <div className="flex flex-col gap-6">
            <ReservationForm event={event} onReserved={refresh} />
            <MyReservation eventId={event.id} onChanged={refresh} />
          </div>
        </div>
      )}
    </div>
  );
}

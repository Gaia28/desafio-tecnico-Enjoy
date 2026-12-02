"use client";

import { useState } from "react";
import { useEvents } from "../hooks/use-events";
import { EventCard } from "./event-card";

export function EventsPage() {
  const [search, setSearch] = useState("");
  const { events, isLoading, error } = useEvents({ search });

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold">Eventos</h1>
        <p className="text-neutral-400">Encontros da comunidade Enjoy.</p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar evento pelo nome"
          className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 outline-none focus:border-violet-500 sm:max-w-sm"
        />
      </div>

      {isLoading ? (
        <p className="text-neutral-400">Carregando eventos...</p>
      ) : error ? (
        <p className="rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-red-300">
          {error}
        </p>
      ) : events.length === 0 ? (
        <p className="text-neutral-400">Nenhum evento encontrado.</p>
      ) : (
        <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}

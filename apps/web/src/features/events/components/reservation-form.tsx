"use client";

import { useState } from "react";
import { useCreateReservation } from "../hooks/use-create-reservation";
import type { EventItem } from "../types/event.types";

interface ReservationFormProps {
  event: EventItem;
  onReserved: () => void;
}

const inputClass =
  "w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2.5 outline-none focus:border-violet-500";

export function ReservationForm({ event, onReserved }: ReservationFormProps) {
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [confirmedName, setConfirmedName] = useState<string | null>(null);
  const { submit, isSubmitting, error } = useCreateReservation(event.id);

  const soldOut = event.availableSeats <= 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setConfirmedName(null);
    const reservation = await submit({ memberName, memberEmail });
    if (!reservation) return;

    setConfirmedName(reservation.memberName);
    setMemberName("");
    setMemberEmail("");
    onReserved();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-fit flex-col gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
    >
      <h2 className="text-lg font-semibold">Reservar vaga</h2>

      <input
        value={memberName}
        onChange={(e) => setMemberName(e.target.value)}
        placeholder="Seu nome"
        className={inputClass}
        disabled={soldOut}
      />
      <input
        type="email"
        value={memberEmail}
        onChange={(e) => setMemberEmail(e.target.value)}
        placeholder="Seu e-mail"
        className={inputClass}
        disabled={soldOut}
      />

      {error && <p className="text-sm text-red-400">{error}</p>}
      {confirmedName && (
        <p className="text-sm text-emerald-400">
          Reserva confirmada! Até lá, {confirmedName}.
        </p>
      )}

      <button
        type="submit"
        disabled={soldOut || isSubmitting}
        className="rounded-xl bg-violet-600 px-4 py-2.5 font-medium transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-500"
      >
        {soldOut ? "Esgotado" : isSubmitting ? "Reservando..." : "Reservar"}
      </button>
    </form>
  );
}

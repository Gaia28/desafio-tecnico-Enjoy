"use client";

import { useState } from "react";
import { useCreateReservation } from "../hooks/use-create-reservation";
import type { EventItem, Reservation } from "../types/event.types";

interface ReservationFormProps {
  event: EventItem;
  onReserved: () => void;
}

const inputClass =
  "w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2.5 outline-none focus:border-violet-500";

export function ReservationForm({ event, onReserved }: ReservationFormProps) {
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [result, setResult] = useState<Reservation | null>(null);
  const { submit, isSubmitting, error } = useCreateReservation(event.id);

  const soldOut = event.availableSeats <= 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    const reservation = await submit({ memberName, memberEmail });
    if (!reservation) return;

    setResult(reservation);
    setMemberName("");
    setMemberEmail("");
    onReserved();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-fit flex-col gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
    >
      <h2 className="text-lg font-semibold">
        {soldOut ? "Lista de espera" : "Reservar vaga"}
      </h2>

      {soldOut && (
        <p className="text-sm text-neutral-400">
          Evento lotado. Se alguém cancelar, a vaga passa para o primeiro da
          fila.
        </p>
      )}

      <input
        value={memberName}
        onChange={(e) => setMemberName(e.target.value)}
        placeholder="Seu nome"
        maxLength={100}
        className={inputClass}
      />
      <input
        type="email"
        value={memberEmail}
        onChange={(e) => setMemberEmail(e.target.value)}
        placeholder="Seu e-mail"
        maxLength={254}
        className={inputClass}
      />

      {error && <p className="text-sm text-red-400">{error}</p>}
      {result?.status === "confirmed" && (
        <p className="text-sm text-emerald-400">
          Reserva confirmada! Até lá, {result.memberName}.
        </p>
      )}
      {result?.status === "waitlisted" && (
        <p className="text-sm text-amber-400">
          Você entrou na lista de espera, na posição {result.position}.
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-xl bg-violet-600 px-4 py-2.5 font-medium transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-500"
      >
        {isSubmitting
          ? "Enviando..."
          : soldOut
            ? "Entrar na lista de espera"
            : "Reservar"}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useReservationStatus } from "../hooks/use-reservation-status";

interface MyReservationProps {
  eventId: string;
  onChanged: () => void;
}

const inputClass =
  "w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2.5 outline-none focus:border-violet-500";

const actionButtonClass =
  "rounded-xl border border-neutral-700 px-4 py-2.5 text-sm font-medium transition hover:border-red-500 hover:text-red-300 disabled:cursor-not-allowed disabled:text-neutral-500";

export function MyReservation({ eventId, onChanged }: MyReservationProps) {
  const [email, setEmail] = useState("");
  const [checkedEmail, setCheckedEmail] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { situation, check, cancel, leave, isLoading, error } =
    useReservationStatus(eventId);

  function handleEmailChange(value: string) {
    setEmail(value);
    setCheckedEmail(null);
    setNotice(null);
  }

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (await check(email)) setCheckedEmail(email);
  }

  async function handleCancel() {
    if (!checkedEmail) return;
    const confirmed = window.confirm(
      "Cancelar sua reserva? A vaga vai para o próximo da lista de espera.",
    );
    if (!confirmed) return;

    setNotice(null);
    if (await cancel(checkedEmail)) {
      setNotice("Reserva cancelada.");
      onChanged();
    }
  }

  async function handleLeave() {
    if (!checkedEmail) return;

    setNotice(null);
    if (await leave(checkedEmail)) {
      setNotice("Você saiu da lista de espera.");
      onChanged();
    }
  }

  return (
    <form
      onSubmit={handleCheck}
      className="flex h-fit flex-col gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
    >
      <h2 className="text-lg font-semibold">Já se inscreveu?</h2>
      <p className="text-sm text-neutral-400">
        Consulte sua situação pelo e-mail usado na inscrição.
      </p>

      <input
        type="email"
        value={email}
        onChange={(e) => handleEmailChange(e.target.value)}
        placeholder="Seu e-mail"
        maxLength={254}
        className={inputClass}
      />

      <button
        type="submit"
        disabled={isLoading}
        className="rounded-xl bg-neutral-800 px-4 py-2.5 font-medium transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:text-neutral-500"
      >
        {isLoading ? "Carregando..." : "Consultar"}
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {notice && <p className="text-sm text-emerald-400">{notice}</p>}

      {checkedEmail && situation?.status === "confirmed" && (
        <>
          <p className="text-sm text-emerald-400">
            Você tem uma reserva confirmada.
          </p>
          <button
            type="button"
            onClick={handleCancel}
            disabled={isLoading}
            className={actionButtonClass}
          >
            Cancelar reserva
          </button>
        </>
      )}

      {checkedEmail && situation?.status === "waitlisted" && (
        <>
          <p className="text-sm text-amber-400">
            Você está na lista de espera, na posição {situation.position}.
          </p>
          <button
            type="button"
            onClick={handleLeave}
            disabled={isLoading}
            className={actionButtonClass}
          >
            Sair da lista de espera
          </button>
        </>
      )}

      {checkedEmail && situation?.status === "none" && !notice && (
        <p className="text-sm text-neutral-400">
          Nenhuma reserva ativa com este e-mail.
        </p>
      )}
    </form>
  );
}

"use client";

import { useState } from "react";
import { getErrorMessage } from "@/lib/utils";
import {
  cancelReservation,
  getReservationStatus,
  leaveWaitlist,
} from "../services/events.service";
import type { ReservationSituation } from "../types/event.types";

interface UseReservationStatusReturn {
  situation: ReservationSituation | null;
  check: (email: string) => Promise<boolean>;
  cancel: (email: string) => Promise<boolean>;
  leave: (email: string) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
}

export function useReservationStatus(
  eventId: string,
): UseReservationStatusReturn {
  const [situation, setSituation] = useState<ReservationSituation | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>, fallback: string) {
    setIsLoading(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (err) {
      setError(getErrorMessage(err, fallback));
      return false;
    } finally {
      setIsLoading(false);
    }
  }

  function check(email: string) {
    return run(async () => {
      setSituation(null);
      setSituation(await getReservationStatus(eventId, email));
    }, "Não foi possível consultar sua situação");
  }

  function cancel(email: string) {
    return run(async () => {
      await cancelReservation(eventId, { memberEmail: email });
      setSituation(await getReservationStatus(eventId, email));
    }, "Não foi possível cancelar a reserva");
  }

  function leave(email: string) {
    return run(async () => {
      await leaveWaitlist(eventId, { memberEmail: email });
      setSituation(await getReservationStatus(eventId, email));
    }, "Não foi possível sair da lista de espera");
  }

  return { situation, check, cancel, leave, isLoading, error };
}

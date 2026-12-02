"use client";

import { useState } from "react";
import { getErrorMessage } from "@/lib/utils";
import { createReservation } from "../services/events.service";
import type { CreateReservationData, Reservation } from "../types/event.types";

interface UseCreateReservationReturn {
  submit: (data: CreateReservationData) => Promise<Reservation | null>;
  isSubmitting: boolean;
  error: string | null;
}

export function useCreateReservation(eventId: string): UseCreateReservationReturn {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(data: CreateReservationData) {
    setIsSubmitting(true);
    setError(null);
    try {
      return await createReservation(eventId, data);
    } catch (err) {
      setError(getErrorMessage(err, "Não foi possível fazer a reserva"));
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  return { submit, isSubmitting, error };
}

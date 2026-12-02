"use client";

import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "@/lib/utils";
import { getEvent } from "../services/events.service";
import type { EventItem } from "../types/event.types";

interface UseEventReturn {
  event: EventItem | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useEvent(eventId: string): UseEventReturn {
  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      setEvent(await getEvent(eventId));
    } catch (err) {
      setError(getErrorMessage(err, "Erro ao carregar o evento"));
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { event, isLoading, error, refresh };
}

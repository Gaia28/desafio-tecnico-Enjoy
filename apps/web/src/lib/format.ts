
export function formatEventDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}

export function formatSeats(availableSeats: number): string {
  if (availableSeats <= 0) return "Esgotado · lista de espera";
  if (availableSeats === 1) return "1 vaga";
  return `${availableSeats} vagas`;
}

export function formatWaitlistCount(waitlistCount: number): string {
  if (waitlistCount === 1) return "1 pessoa na lista de espera";
  return `${waitlistCount} pessoas na lista de espera`;
}

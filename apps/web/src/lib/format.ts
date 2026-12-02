export function formatEventDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "long",
  }).format(new Date(date));
}

export function formatSeats(availableSeats: number): string {
  if (availableSeats <= 0) return "Esgotado";
  if (availableSeats === 1) return "1 vaga";
  return `${availableSeats} vagas`;
}

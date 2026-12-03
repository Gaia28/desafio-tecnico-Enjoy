// A data do evento é uma data de calendário (a hora fica em startTime) e chega
// como meia-noite UTC. Formatar em UTC evita que ela vire o dia anterior em
// fusos negativos, como o do Brasil.
export function formatEventDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}

export function formatSeats(availableSeats: number): string {
  if (availableSeats <= 0) return "Esgotado";
  if (availableSeats === 1) return "1 vaga";
  return `${availableSeats} vagas`;
}

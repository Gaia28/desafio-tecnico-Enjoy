export function CityBadge({ city }: { city: string }) {
  return (
    <span className="w-fit rounded-full bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-300">
      {city}
    </span>
  );
}

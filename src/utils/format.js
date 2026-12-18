export const formatDuration = (value) => {
  if (!value && value !== 0) return "—";
  if (typeof value === "string") return value;
  const total = Number(value);
  if (!Number.isFinite(total)) return "—";
  const minutes = Math.floor(total / 60);
  const seconds = Math.floor(total % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

export const initialsOf = (text = "") =>
  text
    .split(/\s+/)
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

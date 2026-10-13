import { cn } from "cn";

// Logo C (docs/brand/mam-icon.svg). "light" sits on the clay background.
export function MamLogo({
  tone = "brand",
  className,
}: {
  tone?: "brand" | "light";
  className?: string;
}) {
  const tile = tone === "light" ? "#FAF8F3" : "#B5552F";
  const bowl = tone === "light" ? "#B5552F" : "#FAF8F3";
  const morsel = tone === "light" ? "#D98A3D" : "#F2C27A";
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label="Mâm"
      className={cn("size-10 shrink-0", className)}
    >
      <rect width="100" height="100" rx="22" fill={tile} />
      <path d="M31.5 39.35L51.25 12.17L53.75 13.83L36.5 42.65Z" fill="#1F1C19" />
      <path d="M68.5 39.35L48.75 12.17L46.25 13.83L63.5 42.65Z" fill="#1F1C19" />
      <circle cx="34" cy="41" r="3" fill="#1F1C19" />
      <circle cx="66" cy="41" r="3" fill="#1F1C19" />
      <circle cx="50" cy="9.8" r="5" fill={morsel} />
      <path d="M20 52H80A30 25 0 0 1 20 52Z" fill={bowl} />
      <path d="M40 75h20v5a2 2 0 0 1-2 2H42a2 2 0 0 1-2-2z" fill={bowl} />
    </svg>
  );
}

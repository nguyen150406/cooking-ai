import { cn } from "cn";

// Top-down family meal tray from the approved login mock (auth-D1).
export function MamTray({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={cn(
        "shrink-0 drop-shadow-[0_12px_18px_rgba(40,14,4,0.45)]",
        className,
      )}
    >
      <circle cx="100" cy="100" r="94" fill="#C0643E" stroke="#DB8D67" strokeWidth="6" />
      <circle cx="100" cy="100" r="84" fill="none" stroke="#B85B36" strokeWidth="1.5" />
      <circle cx="100" cy="108" r="31" fill="#FAF8F3" />
      <circle cx="100" cy="108" r="24" fill="#FFFFFF" />
      <g fill="#EDE4D6">
        <ellipse cx="92" cy="102" rx="3" ry="1.5" transform="rotate(-20 92 102)" />
        <ellipse cx="104" cy="98" rx="3" ry="1.5" transform="rotate(15 104 98)" />
        <ellipse cx="108" cy="110" rx="3" ry="1.5" transform="rotate(-35 108 110)" />
        <ellipse cx="95" cy="115" rx="3" ry="1.5" transform="rotate(25 95 115)" />
      </g>
      <path
        d="M92 60c-3 4 3 6 0 10M100 56c-3 4 3 6 0 10M108 60c-3 4 3 6 0 10"
        fill="none"
        stroke="#FAF8F3"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity=".85"
      />
      <circle cx="52" cy="86" r="22" fill="#FAF8F3" />
      <circle cx="52" cy="86" r="16.5" fill="#8DAF73" />
      <ellipse cx="47" cy="81" rx="6" ry="2.6" fill="#6E9257" transform="rotate(-25 47 81)" />
      <ellipse cx="57" cy="91" rx="5" ry="2.2" fill="#6E9257" transform="rotate(30 57 91)" />
      <circle cx="150" cy="88" r="21" fill="#FAF8F3" />
      <circle cx="150" cy="88" r="15.5" fill="#9E4E26" />
      <ellipse cx="146" cy="85" rx="6" ry="5" fill="#FAF2E2" />
      <circle cx="146" cy="85" r="2.7" fill="#E8A33C" />
      <circle cx="132" cy="150" r="12" fill="#FAF8F3" />
      <circle cx="132" cy="150" r="7.5" fill="#C98A3E" />
      <path
        d="M36 138L84 168M42 130L90 160"
        stroke="#1F1C19"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

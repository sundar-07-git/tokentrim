/** Wavy SVG divider. `from` is the colour above, `to` the colour below. */
export default function Wave({ from, to, flip = false }: { from: "warm" | "cool"; to: "warm" | "cool"; flip?: boolean }) {
  const bg = from === "warm" ? "var(--warm)" : "var(--cool)";
  const fg = to === "warm" ? "var(--warm)" : "var(--cool)";
  return (
    <div aria-hidden="true" style={{ background: bg, lineHeight: 0 }}>
      <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="block h-[40px] w-full sm:h-[70px]" style={flip ? { transform: "scaleX(-1)" } : undefined}>
        <path d="M0 40 C 180 0, 360 80, 540 40 S 900 0, 1080 40 S 1300 70, 1440 30 L1440 70 L0 70 Z" fill={fg} />
      </svg>
    </div>
  );
}

export function Star({ className = "", size = 40 }: { className?: string; size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size} className={className}>
      <path d="M20 0 C21.5 13 27 18.5 40 20 C27 21.5 21.5 27 20 40 C18.5 27 13 21.5 0 20 C13 18.5 18.5 13 20 0Z" fill="currentColor" />
    </svg>
  );
}

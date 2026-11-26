type MarkProps = { className?: string };

export function Burst({ className }: MarkProps) {
  return (
    <svg className={className} viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false">
      <path d="M50 3 57 29 81 13 72 39 98 47 73 56 88 80 62 72 53 98 43 73 19 89 27 63 2 53 28 44 12 20 39 29Z" fill="currentColor" />
    </svg>
  );
}

export function PrintArrow({ className, direction = "out" }: MarkProps & { direction?: "out" | "down" | "up" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      {direction === "out"
        ? <path d="M5 19 19 5M7 5h12v12" strokeLinecap="square" />
        : <path d={direction === "down" ? "M12 3v17m-6-6 6 6 6-6" : "M12 21V4m-6 6 6-6 6 6"} />}
    </svg>
  );
}

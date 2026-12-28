const segments = [
  { x: 637, y: 403, width: 182, height: 87, r: 40, turn: 0 },
  { x: 655, y: 505, width: 154, height: 79, r: 38, turn: -6 },
  { x: 685, y: 599, width: 122, height: 74, r: 36, turn: -12 },
  { x: 725, y: 687, width: 84, height: 64, r: 30, turn: -17 },
];

/** The R and the T whose stem is a rattle. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="101 284 822 474" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M101 284H360C450 284 503 342 503 415C503 470 472 512 422 530L515 708H363L288 553H237V708H101ZM237 381V459H326A39 39 0 0 0 326 381Z"
      />
      <rect x="533" y="284" width="390" height="100" fill="currentColor" />
      {segments.map(({ r, turn, ...it }) => (
        <rect key={it.y} {...it} rx={r} fill="#ffc857" transform={`rotate(${turn} ${it.x + it.width / 2} ${it.y + it.height / 2})`} />
      ))}
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="type-wide inline-flex items-start text-[1.375rem]">
      <span className="sr-only">discord.rt</span>
      <span aria-hidden="true" className="leading-[0.7]" style={{ textBoxTrim: "trim-both", textBoxEdge: "cap alphabetic" } as React.CSSProperties}>
        DISCORD<span className="text-maize">.</span>
      </span>
      <Mark className="ml-[0.05em] h-[0.768em] w-auto text-coral" />
    </span>
  );
}

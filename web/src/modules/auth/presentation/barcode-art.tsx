const BAR_WIDTHS: readonly number[] = [
  2, 1, 3, 1, 2, 4, 1, 1, 3, 2, 1, 2, 4, 1, 3, 1, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3,
  1, 2, 2, 1, 3, 1, 4, 1, 2, 1, 3, 2, 1, 1,
];

interface Bar {
  readonly x: number;
  readonly width: number;
}

function layoutBars(): { bars: Bar[]; total: number } {
  const bars: Bar[] = [];
  let cursor = 0;
  BAR_WIDTHS.forEach((width, index) => {
    if (index % 2 === 0) {
      bars.push({ x: cursor, width });
    }
    cursor += width;
  });
  return { bars, total: cursor };
}

const { bars: BARS, total: TOTAL_WIDTH } = layoutBars();

export function BarcodeArt(): React.JSX.Element {
  return (
    <div aria-hidden="true" className="select-none">
      <svg
        viewBox={`0 0 ${TOTAL_WIDTH} 40`}
        preserveAspectRatio="none"
        className="h-24 w-full max-w-sm text-white/90"
      >
        {BARS.map((bar) => (
          <rect key={bar.x} x={bar.x} y={0} width={bar.width} height={40} fill="currentColor" />
        ))}
      </svg>
      <p className="mt-3 font-mono text-xs tracking-[0.5em] text-white/50">7 79392 18793 1</p>
    </div>
  );
}

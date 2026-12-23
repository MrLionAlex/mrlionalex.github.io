export type HistogramBar = {
  label: string;
  value: number;
  color: string;
};

type HistogramProps = {
  bars: HistogramBar[];
  /** Колонок на широком экране (заполнение — по колонкам) */
  columns?: number;
};

export function Histogram({ bars, columns = 2 }: HistogramProps) {
  if (bars.length === 0) return null;
  const max = Math.max(1, ...bars.map((b) => b.value));
  const rows = Math.ceil(bars.length / columns);
  return (
    <div
      class="ov-hist"
      style={{
        gridTemplateRows: `repeat(${rows}, auto)`,
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
      }}
    >
      {bars.map((b) => (
        <div class="ov-hist-row">
          <span class="ov-hist-label">{b.label}</span>
          <span class="ov-hist-track">
            <span
              class="ov-hist-fill"
              style={
                {
                  width: `${(b.value / max) * 100}%`,
                  "--ov-accent": b.color,
                } as any
              }
            />
          </span>
          <span class="ov-hist-num">{b.value}</span>
        </div>
      ))}
    </div>
  );
}

import { ComponentChildren } from "preact";

export type StatItem = {
  label: string;
  value: ComponentChildren;
  /** CSS-цвет значения (по умолчанию — основной текст) */
  tone?: string;
};

export function StatsRow({ items }: { items: StatItem[] }) {
  return (
    <div class="ov-stats">
      {items.map((s) => (
        <div class="ov-stat">
          <div
            class="ov-stat-v"
            style={s.tone ? ({ "--ov-accent": s.tone } as any) : undefined}
          >
            {s.value}
          </div>
          <div class="ov-stat-l">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

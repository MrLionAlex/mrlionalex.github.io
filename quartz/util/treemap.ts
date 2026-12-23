/* Squarified treemap: раскладка прямоугольников по весу (площадь ∝ весу). */

export type TreemapNode = { weight: number };

export type TreemapPlacement = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type WorkNode<T> = { item: T; area: number };

function worstRatio<T>(row: WorkNode<T>[], side: number): number {
  const sum = row.reduce((s, n) => s + n.area, 0);
  let max = -Infinity;
  let min = Infinity;
  for (const n of row) {
    if (n.area > max) max = n.area;
    if (n.area < min) min = n.area;
  }
  return Math.max(
    (side * side * max) / (sum * sum),
    (sum * sum) / (side * side * min),
  );
}

/**
 * Раскладывает `items` в прямоугольник width × height так, чтобы площадь
 * каждого прямоугольника была пропорциональна его весу.
 */
export function squarify<T extends TreemapNode>(
  items: T[],
  width: number,
  height: number,
): (T & TreemapPlacement)[] {
  const totalWeight = items.reduce((s, it) => s + Math.max(it.weight, 0), 0);
  if (items.length === 0 || totalWeight <= 0 || width <= 0 || height <= 0)
    return [];

  const scale = (width * height) / totalWeight;
  let rest: WorkNode<T>[] = items
    .map((item) => ({ item, area: Math.max(item.weight, 0) * scale }))
    .filter((n) => n.area > 0);

  const out: (T & TreemapPlacement)[] = [];
  let x = 0;
  let y = 0;
  let w = width;
  let h = height;

  while (rest.length > 0) {
    const vertical = w >= h;
    const side = vertical ? h : w;

    const row: WorkNode<T>[] = [rest[0]];
    rest = rest.slice(1);
    while (rest.length > 0) {
      const withNext = [...row, rest[0]];
      if (worstRatio(withNext, side) <= worstRatio(row, side)) {
        row.push(rest[0]);
        rest = rest.slice(1);
      } else {
        break;
      }
    }

    const sum = row.reduce((s, n) => s + n.area, 0);
    if (vertical) {
      const rowWidth = sum / h;
      let yy = y;
      for (const n of row) {
        const rh = n.area / rowWidth;
        out.push({ ...n.item, x, y: yy, width: rowWidth, height: rh });
        yy += rh;
      }
      x += rowWidth;
      w -= rowWidth;
    } else {
      const rowHeight = sum / w;
      let xx = x;
      for (const n of row) {
        const rw = n.area / rowHeight;
        out.push({ ...n.item, x: xx, y, width: rw, height: rowHeight });
        xx += rw;
      }
      y += rowHeight;
      h -= rowHeight;
    }
  }

  return out;
}

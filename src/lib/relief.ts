/**
 * Рельєф для картки: горизонталі (ізолінії) гладкої «місцевості», як на топографічній карті.
 * Рахується один раз на сервері й повертає готовий атрибут d для <path>.
 */
export function relief(w = 400, h = 250, levels = 14, cell = 5): string {
  // Кілька пагорбів і западин плюс легкі хвилі: однаковий результат при кожній збірці.
  const hills = [
    { x: 0.22, y: 0.3, r: 0.3, a: 1 },
    { x: 0.78, y: 0.72, r: 0.34, a: 0.9 },
    { x: 0.62, y: 0.12, r: 0.2, a: 0.55 },
    { x: 0.4, y: 0.85, r: 0.22, a: -0.45 },
  ];
  const f = (px: number, py: number) => {
    const x = px / w;
    const y = py / h;
    let v = 0.12 * Math.sin(x * 9 + y * 4) + 0.08 * Math.sin(y * 11 - x * 3);
    for (const k of hills) v += k.a * Math.exp(-((x - k.x) ** 2 + ((y - k.y) * (h / w)) ** 2 * 2.2) / (k.r * k.r));
    return v;
  };

  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const grid: number[][] = [];
  let lo = Infinity;
  let hi = -Infinity;
  for (let j = 0; j <= rows; j++) {
    grid.push([]);
    for (let i = 0; i <= cols; i++) {
      const v = f(i * cell, j * cell);
      grid[j].push(v);
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  }

  const r = (n: number) => Math.round(n * 10) / 10;
  const out: string[] = [];
  for (let l = 1; l <= levels; l++) {
    const t = lo + ((hi - lo) * l) / (levels + 1);
    // Marching squares: у кожній клітинці лінія перетинає ребра, де значення переходить через рівень.
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const c = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        const x0 = i * cell;
        const y0 = j * cell;
        const corners = [
          [x0, y0],
          [x0 + cell, y0],
          [x0 + cell, y0 + cell],
          [x0, y0 + cell],
        ];
        const pts: number[][] = [];
        for (let e = 0; e < 4; e++) {
          const a = c[e];
          const b = c[(e + 1) % 4];
          if ((a < t) === (b < t)) continue;
          const k = (t - a) / (b - a);
          const [ax, ay] = corners[e];
          const [bx, by] = corners[(e + 1) % 4];
          pts.push([ax + (bx - ax) * k, ay + (by - ay) * k]);
        }
        for (let p = 0; p + 1 < pts.length; p += 2) out.push(`M${r(pts[p][0])} ${r(pts[p][1])}L${r(pts[p + 1][0])} ${r(pts[p + 1][1])}`);
      }
    }
  }
  return out.join("");
}

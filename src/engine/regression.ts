import type { LinearPoint, OlsModel } from "./types";

export function fitLinearRegression(points: readonly LinearPoint[]): OlsModel {
  const n = points.length;
  if (n === 0) {
    return { slope: 0, intercept: 0, r2: 0, rmse: 0, mae: 0 };
  }

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i++) {
    sumX += points[i].x;
    sumY += points[i].y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = points[i].x - meanX;
    const dy = points[i].y - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  const slope = sxx > 1e-12 ? sxy / sxx : 0;
  const intercept = meanY - slope * meanX;

  let sse = 0;
  let sae = 0;
  for (let i = 0; i < n; i++) {
    const pred = slope * points[i].x + intercept;
    const err = points[i].y - pred;
    sse += err * err;
    sae += Math.abs(err);
  }

  const r2 = syy > 1e-12 ? Math.max(0, Math.min(1, 1 - sse / syy)) : 1;
  const rmse = Math.sqrt(sse / n);
  const mae = sae / n;

  return { slope, intercept, r2, rmse, mae };
}

export function predictLinear(model: OlsModel, x: number): number {
  return model.slope * x + model.intercept;
}

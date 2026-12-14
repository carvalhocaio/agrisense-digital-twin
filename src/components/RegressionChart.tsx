import { useMemo } from "react";
import { fitLinearRegression, predictLinear } from "@/engine/regression";
import type { IrrigationRow, RegressionMetric } from "@/engine/types";
import type { AgriTranslations } from "@/i18n/translations";

interface RegressionChartProps {
  t: AgriTranslations;
  rows: readonly IrrigationRow[];
  metric: RegressionMetric;
  onChangeMetric: (m: RegressionMetric) => void;
  targetHours: number;
  effectiveEfficiency: number;
}

export function RegressionChart({
  t,
  rows,
  metric,
  onChangeMetric,
  targetHours,
  effectiveEfficiency,
}: RegressionChartProps) {
  const { points, model, maxX, maxY, idealY, physicalY } = useMemo(() => {
    const pts = rows.map((r) => ({
      x: r.hours,
      y: metric === "area" ? r.area : r.areaPerAngle,
    }));
    const fitted = fitLinearRegression(pts);
    const mx = Math.max(300, ...pts.map((p) => p.x));
    const my = Math.max(100, ...pts.map((p) => p.y));
    const iy = predictLinear(fitted, targetHours);
    const py = iy * effectiveEfficiency;
    return {
      points: pts,
      model: fitted,
      maxX: mx,
      maxY: my,
      idealY: iy,
      physicalY: py,
    };
  }, [rows, metric, targetHours, effectiveEfficiency]);

  // Sample every 6th point for crisp SVG density while keeping all 299 in OLS fit
  const sampled = useMemo(
    () => points.filter((_, idx) => idx % 6 === 0 || idx === points.length - 1),
    [points],
  );

  const toSvgX = (x: number) => 28 + (x / maxX) * 258;
  const toSvgY = (y: number) => 126 - (y / maxY) * 108;

  const xEnd = maxX;
  const yIdealEnd = predictLinear(model, xEnd);
  const yPhysEnd = yIdealEnd * effectiveEfficiency;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {t.equationLabel}
        </div>
        <div className="flex border border-(--border) bg-(--surface) p-0.5 font-mono text-[10px]">
          <button
            type="button"
            onClick={() => onChangeMetric("area")}
            className={`px-2 py-0.5 transition-colors cursor-pointer ${
              metric === "area"
                ? "bg-(--bg) text-(--accent)"
                : "text-(--dim) hover:text-(--text)"
            }`}
          >
            {t.metricArea}
          </button>
          <button
            type="button"
            onClick={() => onChangeMetric("areaPerAngle")}
            className={`px-2 py-0.5 transition-colors cursor-pointer ${
              metric === "areaPerAngle"
                ? "bg-(--bg) text-(--accent)"
                : "text-(--dim) hover:text-(--text)"
            }`}
          >
            {t.metricAngle}
          </button>
        </div>
      </div>

      <div className="border border-(--border) bg-(--bg) p-2">
        <svg viewBox="0 0 300 144" className="h-36 w-full">
          {/* Axes */}
          <line x1="28" y1="126" x2="288" y2="126" stroke="var(--border)" strokeWidth="1" />
          <line x1="28" y1="16" x2="28" y2="126" stroke="var(--border)" strokeWidth="1" />

          {/* Rocketseat CSV scatter points */}
          {sampled.map((pt, i) => (
            <circle
              key={i}
              cx={toSvgX(pt.x)}
              cy={toSvgY(pt.y)}
              r="1.6"
              fill="var(--dim)"
              opacity="0.45"
            />
          ))}

          {/* Rocketseat Ideal OLS line */}
          <line
            x1={toSvgX(0)}
            y1={toSvgY(model.intercept)}
            x2={toSvgX(xEnd)}
            y2={toSvgY(yIdealEnd)}
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />

          {/* Physical Twin Efficiency Curve */}
          <line
            x1={toSvgX(0)}
            y1={toSvgY(model.intercept * effectiveEfficiency)}
            x2={toSvgX(xEnd)}
            y2={toSvgY(yPhysEnd)}
            stroke="var(--matcha)"
            strokeWidth="2"
          />

          {/* Current operating target marker */}
          <circle
            cx={toSvgX(targetHours)}
            cy={toSvgY(physicalY)}
            r="4.2"
            fill="var(--matcha)"
            stroke="var(--bg)"
            strokeWidth="1.5"
          />

          <text x="30" y="138" fill="var(--dim)" fontSize="8" fontFamily="JetBrains Mono">
            0h
          </text>
          <text x="266" y="138" fill="var(--dim)" fontSize="8" fontFamily="JetBrains Mono">
            {maxX}h
          </text>
          <text x="4" y="22" fill="var(--dim)" fontSize="7.5" fontFamily="JetBrains Mono">
            {Math.round(maxY)}
          </text>
        </svg>

        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-(--border) pt-1.5 font-mono text-[10px]">
          <span className="text-(--accent)">
            -- {t.baselineLabel}: y = {model.slope.toFixed(2)}x (R² {model.r2.toFixed(3)})
          </span>
          <span className="text-(--matcha)">
            — {t.twinLabel}: {physicalY.toFixed(0)} / {idealY.toFixed(0)} @ {targetHours}h
          </span>
        </div>
      </div>
    </div>
  );
}

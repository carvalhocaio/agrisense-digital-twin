import { NumberTicker } from "@/components/reactbits/NumberTicker";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import type { WaterBalanceSummary } from "@/engine/types";
import type { AgriTranslations } from "@/i18n/translations";

interface TelemetryStripProps {
  t: AgriTranslations;
  summary: WaterBalanceSummary;
  targetHours: number;
}

export function TelemetryStrip({ t, summary, targetHours }: TelemetryStripProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      <SpotlightCard className="p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {t.kpiArea}
        </div>
        <div className="mt-1 flex items-baseline gap-1.5 font-display text-2xl font-bold text-(--text)">
          <NumberTicker value={summary.predictedArea} decimals={0} />
          <span className="font-mono text-[11px] font-normal text-(--dim)">
            {t.kpiAreaUnit} @ {targetHours}h
          </span>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {t.kpiAngleArea}
        </div>
        <div className="mt-1 flex items-baseline gap-1.5 font-display text-2xl font-bold text-(--accent)">
          <NumberTicker value={summary.predictedAreaPerAngle} decimals={0} />
          <span className="font-mono text-[11px] font-normal text-(--dim)">
            {(summary.effectiveEfficiency * 100).toFixed(0)}% eff
          </span>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {t.kpiMoisture}
        </div>
        <div className="mt-1 flex items-baseline gap-2 font-display text-2xl font-bold text-(--matcha)">
          <NumberTicker value={summary.avgMoisture * 100} decimals={1} suffix="%" />
          <span className="font-mono text-[11px] font-normal text-(--dim)">
            {summary.optimalCoveragePct.toFixed(0)}% OK
          </span>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {t.kpiRecommended}
        </div>
        <div className="mt-1 flex items-baseline gap-2 font-display text-2xl font-bold text-(--water)">
          <NumberTicker value={summary.recommendedHours} decimals={1} suffix="h" />
          <span className="font-mono text-[11px] font-normal text-(--dim)">
            ET₀ {summary.et0MmPerHour.toFixed(2)} mm/h
          </span>
        </div>
      </SpotlightCard>
    </div>
  );
}

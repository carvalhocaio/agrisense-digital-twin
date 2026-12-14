import { RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  CropId,
  IrrigationRow,
  RegressionMetric,
  SimulationParams,
  SoilId,
} from "@/engine/types";
import { SCENARIO_PRESETS } from "@/engine/waterBalance";
import type { AgriTranslations } from "@/i18n/translations";
import { RegressionChart } from "./RegressionChart";

interface ControlRailProps {
  t: AgriTranslations;
  params: SimulationParams;
  onChangeParams: (next: SimulationParams) => void;
  onApplyPreset: (preset: SimulationParams) => void;
  onResetMoisture: () => void;
  datasetRows: readonly IrrigationRow[];
  metric: RegressionMetric;
  onChangeMetric: (m: RegressionMetric) => void;
  effectiveEfficiency: number;
}

export function ControlRail({
  t,
  params,
  onChangeParams,
  onApplyPreset,
  onResetMoisture,
  datasetRows,
  metric,
  onChangeMetric,
  effectiveEfficiency,
}: ControlRailProps) {
  const crops: CropId[] = ["soybean", "corn", "cotton"];
  const soils: SoilId[] = ["loam", "sandy", "clay"];

  return (
    <aside className="flex w-full flex-col border border-(--border) bg-(--surface-elevated) p-3.5 backdrop-blur-md lg:w-[360px]">
      {/* Scenario Presets */}
      <div className="border-b border-dashed border-(--border) pb-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
            {t.presetsTitle}
          </span>
          <Badge variant="accent">299 OLS</Badge>
        </div>
        <div className="grid grid-cols-3 gap-1">
          <Button
            size="sm"
            variant={params.crop === "soybean" && params.soil === "loam" ? "accent" : "default"}
            onClick={() => onApplyPreset(SCENARIO_PRESETS["soybean-loam"])}
            className="h-auto flex-col gap-0 py-1.5 px-1 text-[10px] leading-tight"
          >
            <span className="font-semibold">{t.presetSoybean.split(" · ")[0]}</span>
            <span className="text-[9px] opacity-75">{t.presetSoybean.split(" · ")[1]}</span>
          </Button>
          <Button
            size="sm"
            variant={params.crop === "corn" && params.soil === "sandy" ? "accent" : "default"}
            onClick={() => onApplyPreset(SCENARIO_PRESETS["corn-sandy"])}
            className="h-auto flex-col gap-0 py-1.5 px-1 text-[10px] leading-tight"
          >
            <span className="font-semibold">{t.presetCorn.split(" · ")[0]}</span>
            <span className="text-[9px] opacity-75">{t.presetCorn.split(" · ")[1]}</span>
          </Button>
          <Button
            size="sm"
            variant={params.crop === "cotton" && params.soil === "clay" ? "accent" : "default"}
            onClick={() => onApplyPreset(SCENARIO_PRESETS["cotton-clay"])}
            className="h-auto flex-col gap-0 py-1.5 px-1 text-[10px] leading-tight"
          >
            <span className="font-semibold">{t.presetCotton.split(" · ")[0]}</span>
            <span className="text-[9px] opacity-75">{t.presetCotton.split(" · ")[1]}</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pivot" className="mt-3 flex-1">
        <TabsList>
          <TabsTrigger value="pivot">{t.tabPivot}</TabsTrigger>
          <TabsTrigger value="climate">{t.tabClimate}</TabsTrigger>
          <TabsTrigger value="regression">{t.tabRegression}</TabsTrigger>
        </TabsList>

        <TabsContent value="pivot" className="space-y-3.5">
          {/* Pump Switch */}
          <div className="flex items-center justify-between border border-(--border) bg-(--bg) px-3 py-2">
            <div>
              <div className="font-mono text-[11px] font-medium text-(--text)">
                {t.pumpLabel}
              </div>
              <div className="font-mono text-[10px] text-(--dim)">
                {params.pumpActive ? t.pumpOn : t.pumpOff}
              </div>
            </div>
            <Switch
              checked={params.pumpActive}
              onCheckedChange={(checked) =>
                onChangeParams({ ...params, pumpActive: checked })
              }
              aria-label={t.pumpLabel}
            />
          </div>

          {/* Crop selector */}
          <div>
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-(--dim)">
              {t.cropLabel}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {crops.map((c) => (
                <Button
                  key={c}
                  size="sm"
                  variant={params.crop === c ? "accent" : "outline"}
                  onClick={() => onChangeParams({ ...params, crop: c })}
                  className="px-1.5 text-[10px]"
                >
                  {t.crops[c].split(" ")[0]}
                </Button>
              ))}
            </div>
          </div>

          {/* Soil selector */}
          <div>
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-(--dim)">
              {t.soilLabel}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {soils.map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={params.soil === s ? "accent" : "outline"}
                  onClick={() => onChangeParams({ ...params, soil: s })}
                  className="px-1.5 text-[10px]"
                >
                  {t.soils[s]}
                </Button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-2.5 pt-1">
            <div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-(--dim)">{t.flowRate}</span>
                <span className="tabular font-semibold text-(--text)">
                  {params.flowMmPerHour.toFixed(1)} mm/h
                </span>
              </div>
              <Slider
                value={[params.flowMmPerHour]}
                min={3}
                max={16}
                step={0.5}
                onValueChange={([v]) => onChangeParams({ ...params, flowMmPerHour: v })}
              />
            </div>

            <div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-(--dim)">{t.pivotSpeed}</span>
                <span className="tabular font-semibold text-(--text)">
                  {params.pivotSpeedDegPerHour}°/h
                </span>
              </div>
              <Slider
                value={[params.pivotSpeedDegPerHour]}
                min={10}
                max={45}
                step={1}
                onValueChange={([v]) =>
                  onChangeParams({ ...params, pivotSpeedDegPerHour: v })
                }
              />
            </div>

            <div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-(--dim)">{t.targetHours}</span>
                <span className="tabular font-semibold text-(--accent)">
                  {params.targetHours} h
                </span>
              </div>
              <Slider
                value={[params.targetHours]}
                min={1}
                max={48}
                step={1}
                onValueChange={([v]) => onChangeParams({ ...params, targetHours: v })}
              />
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={onResetMoisture} className="w-full">
            <RotateCcw className="h-3 w-3" />
            <span>{t.resetField}</span>
          </Button>
        </TabsContent>

        <TabsContent value="climate" className="space-y-3.5">
          <div>
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-(--dim)">{t.tempLabel}</span>
              <span className="tabular font-semibold text-(--text)">
                {params.temperatureC}°C
              </span>
            </div>
            <Slider
              value={[params.temperatureC]}
              min={14}
              max={42}
              step={1}
              onValueChange={([v]) => onChangeParams({ ...params, temperatureC: v })}
            />
          </div>

          <div>
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-(--dim)">{t.windLabel}</span>
              <span className="tabular font-semibold text-(--text)">
                {params.windKmh} km/h
              </span>
            </div>
            <Slider
              value={[params.windKmh]}
              min={0}
              max={36}
              step={1}
              onValueChange={([v]) => onChangeParams({ ...params, windKmh: v })}
            />
          </div>

          <div>
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-(--dim)">{t.rainLabel}</span>
              <span className="tabular font-semibold text-(--water)">
                {params.rainMmPerHour.toFixed(1)} mm/h
              </span>
            </div>
            <Slider
              value={[params.rainMmPerHour]}
              min={0}
              max={8}
              step={0.4}
              onValueChange={([v]) => onChangeParams({ ...params, rainMmPerHour: v })}
            />
          </div>
        </TabsContent>

        <TabsContent value="regression">
          <RegressionChart
            t={t}
            rows={datasetRows}
            metric={metric}
            onChangeMetric={onChangeMetric}
            targetHours={params.targetHours}
            effectiveEfficiency={effectiveEfficiency}
          />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

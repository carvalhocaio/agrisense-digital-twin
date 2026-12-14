import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ControlRail } from "@/components/ControlRail";
import { GuideDialog } from "@/components/GuideDialog";
import { PivotTerrainCanvas } from "@/components/PivotTerrainCanvas";
import { DecryptedText } from "@/components/reactbits/DecryptedText";
import { TelemetryStrip } from "@/components/TelemetryStrip";
import { Button } from "@/components/ui/button";
import rawDataset from "@/data/irrigationDataset.json";
import type {
  CameraPreset,
  IrrigationDataset,
  Language,
  RegressionMetric,
  SimulationParams,
  ThemeMode,
} from "@/engine/types";
import {
  CROP_PROFILES,
  createInitialSectors,
  SCENARIO_PRESETS,
  stepWaterBalance,
} from "@/engine/waterBalance";
import { AGRI_TRANSLATIONS } from "@/i18n/translations";

const DATASET = rawDataset as IrrigationDataset;

export function App() {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [lang, setLang] = useState<Language>("pt");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("iso");
  const [metric, setMetric] = useState<RegressionMetric>("area");
  const [params, setParams] = useState<SimulationParams>({
    ...SCENARIO_PRESETS["soybean-loam"],
  });

  const [simState, setSimState] = useState(() =>
    stepWaterBalance(
      createInitialSectors(72, 0.44),
      32,
      0,
      0,
      SCENARIO_PRESETS["soybean-loam"],
      0.01,
    ),
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Continuous 20Hz physics tick advancing pivot angle & sector soil moisture
  useEffect(() => {
    const id = setInterval(() => {
      setSimState((prev) =>
        stepWaterBalance(
          prev.sectors,
          prev.pivotAngleDeg,
          prev.elapsedHours,
          prev.appliedVolumeM3,
          params,
          0.08, // 0.08 simulated hours per 50ms tick -> smooth visible rotation
        ),
      );
    }, 50);
    return () => clearInterval(id);
  }, [params]);

  const t = AGRI_TRANSLATIONS[lang];
  const cropProfile = CROP_PROFILES[params.crop];

  const handleResetMoisture = () => {
    setSimState(
      stepWaterBalance(
        createInitialSectors(72, 0.44),
        0,
        0,
        0,
        params,
        0.01,
      ),
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-(--bg) text-(--text)">
      <div className="noise-overlay" aria-hidden="true" />

      {/* Minimal Japanese Editorial Topbar */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-(--border) bg-(--header-bg) px-4 py-2.5 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <span
            className="h-2 w-2 animate-[pulse-dot_2.2s_ease-in-out_infinite] rounded-full bg-(--accent)"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h1 className="font-display text-lg font-bold tracking-tight text-(--text)">
              <DecryptedText text={t.brandTitle} speed={22} />
            </h1>
            <span className="font-mono text-[11px] text-(--dim)">
              // {t.brandSub}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden border border-(--border) bg-(--surface) px-2 py-1 font-mono text-[10px] text-(--dim) md:inline-block">
            <span className="text-(--accent)">$</span> {t.statusOnline} ·{" "}
            <span className="tabular text-(--text)">
              {simState.pivotAngleDeg.toFixed(0)}°
            </span>
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
          >
            {theme === "light" ? t.themeSumi : t.themeWashi}
          </Button>

          <GuideDialog t={t} />

          <Button
            variant="outline"
            size="sm"
            onClick={() => setLang((prev) => (prev === "pt" ? "en" : "pt"))}
          >
            {lang === "pt" ? "PT" : "EN"}
          </Button>
        </div>
      </header>

      {/* Spatial 3D Stage + Floating HUD */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="relative flex flex-1 flex-col gap-3 lg:flex-row">
          {/* Left Floating Control Rail */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="z-10 flex shrink-0"
          >
            <ControlRail
              t={t}
              params={params}
              onChangeParams={setParams}
              onApplyPreset={(preset) => setParams({ ...preset })}
              onResetMoisture={handleResetMoisture}
              datasetRows={DATASET.rows}
              metric={metric}
              onChangeMetric={setMetric}
              effectiveEfficiency={simState.summary.effectiveEfficiency}
            />
          </motion.div>

          {/* Center-Right 3D Three.js Terrain Viewport */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex min-h-[420px] flex-1 flex-col overflow-hidden border border-(--border) bg-(--bg)"
          >
            <PivotTerrainCanvas
              sectors={simState.sectors}
              pivotAngleDeg={simState.pivotAngleDeg}
              pumpActive={params.pumpActive}
              windKmh={params.windKmh}
              optimalMin={cropProfile.optimalMin}
              optimalMax={cropProfile.optimalMax}
              theme={theme}
              cameraPreset={cameraPreset}
            />

            {/* Floating Camera Preset Bar (Top-Right inside 3D Stage) */}
            <div className="pointer-events-auto absolute right-3 top-3 flex border border-(--border) bg-(--surface-elevated) p-0.5 backdrop-blur-md">
              {(["iso", "top", "pivot"] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCameraPreset(preset)}
                  className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                    cameraPreset === preset
                      ? "bg-(--accent) text-(--accent-contrast)"
                      : "text-(--dim) hover:text-(--text)"
                  }`}
                >
                  {preset === "iso"
                    ? t.cameraIso
                    : preset === "top"
                      ? t.cameraTop
                      : t.cameraPivot}
                </button>
              ))}
            </div>

            {/* Floating Soil Moisture Legend (Bottom-Left inside 3D Stage) */}
            <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 border border-(--border) bg-(--surface-elevated) px-3 py-1.5 font-mono text-[10px] backdrop-blur-md">
              <span className="uppercase tracking-wider text-(--dim)">
                {t.moistureLegend}:
              </span>
              <span className="flex items-center gap-1.5 text-(--soil-dry)">
                <span className="h-2 w-2 bg-(--soil-dry)" />
                {t.dryLabel}
              </span>
              <span className="flex items-center gap-1.5 text-(--soil-optimal)">
                <span className="h-2 w-2 bg-(--soil-optimal)" />
                {t.optimalLabel}
              </span>
              <span className="flex items-center gap-1.5 text-(--soil-wet)">
                <span className="h-2 w-2 bg-(--soil-wet)" />
                {t.wetLabel}
              </span>
            </div>
          </motion.section>
        </div>

        {/* Bottom Editorial Telemetry Strip */}
        <TelemetryStrip
          t={t}
          summary={simState.summary}
          targetHours={params.targetHours}
        />
      </main>
    </div>
  );
}

export default App;

import { describe, expect, it } from "vitest";
import rawDataset from "../data/irrigationDataset.json";
import { fitLinearRegression, predictLinear } from "./regression";
import type { IrrigationDataset } from "./types";
import {
  computeAtmosphereMetrics,
  createInitialSectors,
  SCENARIO_PRESETS,
  stepWaterBalance,
} from "./waterBalance";

const dataset = rawDataset as IrrigationDataset;

describe("AgriSense OLS & Water Balance Engine", () => {
  it("fits OLS regression accurately on Rocketseat's 299-row dados_de_irrigacao.csv", () => {
    expect(dataset.rows).toHaveLength(299);

    const areaPoints = dataset.rows.map((r) => ({ x: r.hours, y: r.area }));
    const anglePoints = dataset.rows.map((r) => ({ x: r.hours, y: r.areaPerAngle }));

    const areaModel = fitLinearRegression(areaPoints);
    const angleModel = fitLinearRegression(anglePoints);

    expect(areaModel.slope).toBeCloseTo(100, 3);
    expect(areaModel.r2).toBeGreaterThan(0.999);
    expect(predictLinear(areaModel, 15)).toBeCloseTo(1500, 2);

    expect(angleModel.slope).toBeCloseTo(66.6667, 2);
    expect(angleModel.r2).toBeGreaterThan(0.999);
  });

  it("keeps sector moisture bounded and advances pivot rotation when pump is active", () => {
    const initial = createInitialSectors(72, 0.45);
    const params = { ...SCENARIO_PRESETS["soybean-loam"] };

    const step1 = stepWaterBalance(initial, 0, 0, 0, params, 1.0);
    expect(step1.pivotAngleDeg).toBeCloseTo(params.pivotSpeedDegPerHour, 4);
    expect(step1.appliedVolumeM3).toBeGreaterThan(0);

    for (const sec of step1.sectors) {
      expect(sec.moisture).toBeGreaterThanOrEqual(0.04);
      expect(sec.moisture).toBeLessThanOrEqual(1.0);
    }

    // Pump off stops rotation and water delivery
    const stepOff = stepWaterBalance(
      step1.sectors,
      step1.pivotAngleDeg,
      step1.elapsedHours,
      step1.appliedVolumeM3,
      { ...params, pumpActive: false },
      1.0,
    );
    expect(stepOff.pivotAngleDeg).toBeCloseTo(step1.pivotAngleDeg, 4);
    expect(stepOff.appliedVolumeM3).toBeCloseTo(step1.appliedVolumeM3, 4);
  });

  it("models faster drainage in sandy soil than clay soil and lower spray efficiency under high wind", () => {
    const initial = createInitialSectors(72, 0.75);
    const sandyDry = stepWaterBalance(
      initial,
      0,
      0,
      0,
      { ...SCENARIO_PRESETS["corn-sandy"], pumpActive: false },
      2.0,
    );
    const clayDry = stepWaterBalance(
      initial,
      0,
      0,
      0,
      { ...SCENARIO_PRESETS["cotton-clay"], pumpActive: false, rainMmPerHour: 0 },
      2.0,
    );

    expect(sandyDry.summary.avgMoisture).toBeLessThan(clayDry.summary.avgMoisture);

    const calm = computeAtmosphereMetrics({ ...SCENARIO_PRESETS["soybean-loam"], windKmh: 4 });
    const windy = computeAtmosphereMetrics({ ...SCENARIO_PRESETS["soybean-loam"], windKmh: 28 });
    expect(windy.sprayEfficiency).toBeLessThan(calm.sprayEfficiency);
    expect(windy.et0MmPerHour).toBeGreaterThan(calm.et0MmPerHour);
  });
});

import type {
  CropId,
  CropProfile,
  SectorState,
  SimulationParams,
  SoilId,
  SoilProfile,
  WaterBalanceSummary,
} from "./types";

export const CROP_PROFILES: Record<CropId, CropProfile> = {
  soybean: {
    id: "soybean",
    kc: 1.05,
    optimalMin: 0.45,
    optimalMax: 0.72,
    rootDepthMm: 120,
  },
  corn: {
    id: "corn",
    kc: 1.18,
    optimalMin: 0.48,
    optimalMax: 0.76,
    rootDepthMm: 135,
  },
  cotton: {
    id: "cotton",
    kc: 0.92,
    optimalMin: 0.40,
    optimalMax: 0.68,
    rootDepthMm: 150,
  },
};

export const SOIL_PROFILES: Record<SoilId, SoilProfile> = {
  loam: {
    id: "loam",
    capacityMm: 140,
    drainageRate: 0.018,
    infiltrationEfficiency: 0.91,
  },
  sandy: {
    id: "sandy",
    capacityMm: 95,
    drainageRate: 0.042,
    infiltrationEfficiency: 0.84,
  },
  clay: {
    id: "clay",
    capacityMm: 175,
    drainageRate: 0.009,
    infiltrationEfficiency: 0.87,
  },
};

export const SCENARIO_PRESETS: Record<
  "soybean-loam" | "corn-sandy" | "cotton-clay",
  SimulationParams
> = {
  "soybean-loam": {
    crop: "soybean",
    soil: "loam",
    pumpActive: true,
    pivotSpeedDegPerHour: 24,
    flowMmPerHour: 8.5,
    temperatureC: 27,
    windKmh: 11,
    rainMmPerHour: 0,
    targetHours: 12,
  },
  "corn-sandy": {
    crop: "corn",
    soil: "sandy",
    pumpActive: true,
    pivotSpeedDegPerHour: 30,
    flowMmPerHour: 11.0,
    temperatureC: 33,
    windKmh: 18,
    rainMmPerHour: 0,
    targetHours: 15,
  },
  "cotton-clay": {
    crop: "cotton",
    soil: "clay",
    pumpActive: true,
    pivotSpeedDegPerHour: 18,
    flowMmPerHour: 6.5,
    temperatureC: 24,
    windKmh: 8,
    rainMmPerHour: 1.2,
    targetHours: 10,
  },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function angularDistanceDeg(a: number, b: number): number {
  const diff = Math.abs(((a - b + 540) % 360) - 180);
  return diff;
}

export function createInitialSectors(count = 72, baseMoisture = 0.44): SectorState[] {
  const sectors: SectorState[] = [];
  for (let i = 0; i < count; i++) {
    const angleDeg = (i / count) * 360;
    const rad = (angleDeg * Math.PI) / 180;
    const elevationBias = Math.sin(rad * 2) * 0.35 + Math.cos(rad * 3) * 0.2;
    // Slight natural spatial moisture variance
    const moisture = clamp(baseMoisture - elevationBias * 0.06, 0.15, 0.85);
    sectors.push({
      index: i,
      angleDeg,
      elevationBias,
      moisture,
    });
  }
  return sectors;
}

/**
 * Compute hourly reference evapotranspiration (ET0) and spray drift losses
 * from temperature & wind speed.
 */
export function computeAtmosphereMetrics(params: SimulationParams): {
  et0MmPerHour: number;
  sprayEfficiency: number;
} {
  const tempFactor = Math.max(0.1, (params.temperatureC - 8) / 28);
  const windFactor = 1 + params.windKmh * 0.015;
  const et0MmPerHour = clamp(0.18 * tempFactor * windFactor, 0.06, 1.45);
  const driftLoss = clamp(0.03 + params.windKmh * 0.0045 + Math.max(0, params.temperatureC - 26) * 0.004, 0.03, 0.28);
  const soilEff = SOIL_PROFILES[params.soil].infiltrationEfficiency;
  return {
    et0MmPerHour,
    sprayEfficiency: clamp((1 - driftLoss) * soilEff, 0.55, 0.96),
  };
}

export function stepWaterBalance(
  sectors: readonly SectorState[],
  pivotAngleDeg: number,
  elapsedHours: number,
  appliedVolumeM3: number,
  params: SimulationParams,
  dtHours: number,
): {
  sectors: SectorState[];
  pivotAngleDeg: number;
  elapsedHours: number;
  appliedVolumeM3: number;
  summary: WaterBalanceSummary;
} {
  const crop = CROP_PROFILES[params.crop];
  const soil = SOIL_PROFILES[params.soil];
  const { et0MmPerHour, sprayEfficiency } = computeAtmosphereMetrics(params);

  const nextPivotAngle = params.pumpActive
    ? (pivotAngleDeg + params.pivotSpeedDegPerHour * dtHours) % 360
    : pivotAngleDeg;
  const nextElapsed = elapsedHours + dtHours;

  // Pivot radius = 400m (~50.26 ha total circle). Spray sector span = ±12 deg.
  const pivotCircleAreaM2 = Math.PI * 400 * 400; // ~502,655 m2
  const beamHalfWidthDeg = 12;
  const sectorWaterDeliveredMm = params.pumpActive
    ? params.flowMmPerHour * dtHours * sprayEfficiency * (360 / (beamHalfWidthDeg * 2))
    : 0;

  let nextAppliedVolume = appliedVolumeM3;
  if (params.pumpActive) {
    // Volume applied across active beam footprint
    const beamFraction = (beamHalfWidthDeg * 2) / 360;
    nextAppliedVolume += (params.flowMmPerHour / 1000) * pivotCircleAreaM2 * beamFraction * dtHours;
  }

  let sumMoisture = 0;
  let optimalCount = 0;
  let stressCount = 0;
  let leachingCount = 0;

  const nextSectors: SectorState[] = sectors.map((sec) => {
    const dist = angularDistanceDeg(sec.angleDeg, nextPivotAngle);
    const inSpray = params.pumpActive && dist <= beamHalfWidthDeg;
    const sprayWeight = inSpray ? Math.cos((dist / beamHalfWidthDeg) * (Math.PI / 2)) : 0;

    const addedMm =
      params.rainMmPerHour * dtHours +
      sectorWaterDeliveredMm * sprayWeight * 0.22;
    const cropLossMm = et0MmPerHour * crop.kc * dtHours;
    const drainageMm = Math.max(0, sec.moisture - 0.55) * soil.capacityMm * soil.drainageRate * dtHours;

    const currentMm = sec.moisture * soil.capacityMm;
    const updatedMm = clamp(currentMm + addedMm - cropLossMm - drainageMm, 4, soil.capacityMm);
    const nextMoisture = clamp(updatedMm / soil.capacityMm, 0.04, 1.0);

    sumMoisture += nextMoisture;
    if (nextMoisture < crop.optimalMin) stressCount++;
    else if (nextMoisture > crop.optimalMax) leachingCount++;
    else optimalCount++;

    return {
      ...sec,
      moisture: nextMoisture,
    };
  });

  const n = Math.max(1, nextSectors.length);
  const avgMoisture = sumMoisture / n;
  const optimalCoveragePct = (optimalCount / n) * 100;
  const stressPct = (stressCount / n) * 100;
  const leachingPct = (leachingCount / n) * 100;

  // Rocketseat baseline correlation (~100 area units/h, ~66.67 area/angle units/h) modulated by physical efficiency
  const predictedArea = params.targetHours * 100 * sprayEfficiency;
  const predictedAreaPerAngle = params.targetHours * (200 / 3) * sprayEfficiency;

  // Optimal hours to reach target mid-band moisture without over-irrigation
  const targetMid = 0.5 * (crop.optimalMin + crop.optimalMax);
  const deficitMm = Math.max(0, (targetMid - avgMoisture) * soil.capacityMm);
  const netRateMmPerHour = Math.max(
    0.8,
    params.flowMmPerHour * sprayEfficiency * 0.35 - et0MmPerHour * crop.kc,
  );
  const recommendedHours = clamp(deficitMm / netRateMmPerHour + 4, 1, 24);

  // Water saved vs. fixed 24h uncalibrated irrigation
  const baselineFullVolume = (params.flowMmPerHour / 1000) * pivotCircleAreaM2 * 0.08 * Math.max(0, 24 - recommendedHours);
  const savedVolumeM3 = Math.max(0, baselineFullVolume);

  return {
    sectors: nextSectors,
    pivotAngleDeg: nextPivotAngle,
    elapsedHours: nextElapsed,
    appliedVolumeM3: nextAppliedVolume,
    summary: {
      pivotAngleDeg: nextPivotAngle,
      elapsedHours: nextElapsed,
      avgMoisture,
      optimalCoveragePct,
      stressPct,
      leachingPct,
      et0MmPerHour,
      effectiveEfficiency: sprayEfficiency,
      appliedVolumeM3: nextAppliedVolume,
      savedVolumeM3,
      recommendedHours,
      predictedArea,
      predictedAreaPerAngle,
    },
  };
}

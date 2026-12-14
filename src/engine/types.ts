export type CropId = "soybean" | "corn" | "cotton";
export type SoilId = "loam" | "sandy" | "clay";
export type CameraPreset = "iso" | "top" | "pivot";
export type ThemeMode = "light" | "dark";
export type Language = "pt" | "en";
export type RegressionMetric = "area" | "areaPerAngle";

export interface IrrigationRow {
  hours: number;
  area: number;
  areaPerAngle: number;
}

export interface IrrigationDataset {
  source: string;
  file: string;
  count: number;
  rows: IrrigationRow[];
}

export interface LinearPoint {
  x: number;
  y: number;
}

export interface OlsModel {
  slope: number;
  intercept: number;
  r2: number;
  rmse: number;
  mae: number;
}

export interface CropProfile {
  id: CropId;
  kc: number;
  optimalMin: number;
  optimalMax: number;
  rootDepthMm: number;
}

export interface SoilProfile {
  id: SoilId;
  capacityMm: number;
  drainageRate: number;
  infiltrationEfficiency: number;
}

export interface SimulationParams {
  crop: CropId;
  soil: SoilId;
  pumpActive: boolean;
  pivotSpeedDegPerHour: number;
  flowMmPerHour: number;
  temperatureC: number;
  windKmh: number;
  rainMmPerHour: number;
  targetHours: number;
}

export interface SectorState {
  index: number;
  angleDeg: number;
  elevationBias: number;
  moisture: number; // normalized 0..1
}

export interface WaterBalanceSummary {
  pivotAngleDeg: number;
  elapsedHours: number;
  avgMoisture: number;
  optimalCoveragePct: number;
  stressPct: number;
  leachingPct: number;
  et0MmPerHour: number;
  effectiveEfficiency: number;
  appliedVolumeM3: number;
  savedVolumeM3: number;
  recommendedHours: number;
  predictedArea: number;
  predictedAreaPerAngle: number;
}

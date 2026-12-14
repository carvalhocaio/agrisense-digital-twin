import type { CropId, Language, SoilId } from "../engine/types";

export interface AgriTranslations {
  brandTitle: string;
  brandSub: string;
  statusOnline: string;
  themeWashi: string;
  themeSumi: string;
  guideBtn: string;
  tabPivot: string;
  tabClimate: string;
  tabRegression: string;
  presetsTitle: string;
  presetSoybean: string;
  presetCorn: string;
  presetCotton: string;
  cropLabel: string;
  soilLabel: string;
  pumpLabel: string;
  pumpOn: string;
  pumpOff: string;
  pivotSpeed: string;
  flowRate: string;
  targetHours: string;
  tempLabel: string;
  windLabel: string;
  rainLabel: string;
  cameraIso: string;
  cameraTop: string;
  cameraPivot: string;
  resetField: string;
  moistureLegend: string;
  dryLabel: string;
  optimalLabel: string;
  wetLabel: string;
  kpiArea: string;
  kpiAreaUnit: string;
  kpiAngleArea: string;
  kpiMoisture: string;
  kpiRecommended: string;
  regressionTitle: string;
  regressionSub: string;
  metricArea: string;
  metricAngle: string;
  baselineLabel: string;
  twinLabel: string;
  equationLabel: string;
  guideTitle: string;
  guideDesc: string;
  guideGoalTitle: string;
  guideGoalBody: string;
  guideRealTitle: string;
  guideRealItems: string[];
  guideTwinTitle: string;
  guideTwinItems: string[];
  guideClose: string;
  crops: Record<CropId, string>;
  soils: Record<SoilId, string>;
}

export const AGRI_TRANSLATIONS: Record<Language, AgriTranslations> = {
  pt: {
    brandTitle: "agrisense",
    brandSub: "gêmeo digital de irrigação & regressão linear",
    statusOnline: "PIVÔ ATIVO",
    themeWashi: "Washi",
    themeSumi: "Sumi",
    guideBtn: "[ guia ]",
    tabPivot: "Pivô",
    tabClimate: "Clima",
    tabRegression: "OLS",
    presetsTitle: "Cenários Pré-calibrados",
    presetSoybean: "Soja · Franco",
    presetCorn: "Milho · Arenoso",
    presetCotton: "Algodão · Argiloso",
    cropLabel: "Cultura (Kc)",
    soilLabel: "Solo",
    pumpLabel: "Bomba do Pivô Central",
    pumpOn: "Irrigando",
    pumpOff: "Desligada",
    pivotSpeed: "Velocidade Angular",
    flowRate: "Lâmina Aplicada",
    targetHours: "Janela (Horas)",
    tempLabel: "Temperatura",
    windLabel: "Vento (Deriva)",
    rainLabel: "Chuva Natural",
    cameraIso: "Isométrica",
    cameraTop: "Satélite",
    cameraPivot: "Torre",
    resetField: "Reiniciar Umidade",
    moistureLegend: "umidade do solo",
    dryLabel: "Déficit",
    optimalLabel: "Ideal",
    wetLabel: "Excesso",
    kpiArea: "Área Irrigada Prevista",
    kpiAreaUnit: "u.a.",
    kpiAngleArea: "Área / Ângulo",
    kpiMoisture: "Umidade Média · Ideal",
    kpiRecommended: "Janela Ótima Estimada",
    regressionTitle: "Regressão Linear OLS · Rocketseat vs. Twin Físico",
    regressionSub: "299 observações reais de dados_de_irrigacao.csv ajustadas por perdas de ET₀ e deriva",
    metricArea: "Área Total",
    metricAngle: "Área / Ângulo",
    baselineLabel: "OLS Rocketseat (ideal)",
    twinLabel: "Curva Física (eficiência)",
    equationLabel: "Equação OLS",
    guideTitle: "AgriSense Digital Twin · Guia de Operação & Dados",
    guideDesc: "Como o desafio de Regressão Linear da Rocketseat se conecta ao Gêmeo Digital 3D",
    guideGoalTitle: "1. Objetivo do Gêmeo Digital",
    guideGoalBody:
      "Simular um pivô central agrícola em 3D para equilibrar horas de irrigação, lâmina de água, vento e evapotranspiração (ET₀), evitando tanto o déficit hídrico quanto a lixiviação.",
    guideRealTitle: "2. Dados Reais (Rocketseat CSV)",
    guideRealItems: [
      "Os 299 registros de dados_de_irrigacao.csv (Horas de Irrigação, Área Irrigada e Área Irrigada por Ângulo) alimentam o gráfico e a Regressão Linear OLS em tempo real.",
      "Os coeficientes (β₀, β₁ = 100.0 e 66.67, R² = 1.000) são calculados ao vivo no navegador.",
    ],
    guideTwinTitle: "3. Motor Agronômico & Terreno 3D",
    guideTwinItems: [
      "O terreno karesansui em Three.js divide o talhão em 72 setores angulares (5° cada), atualizando as cores dos vértices conforme a umidade sobe ou evapora.",
      "Arraste a câmera com o mouse para orbitar o pivô, alterne entre Washi Light e Sumi Dark, e ajuste Vento/Solo na aba Clima.",
    ],
    guideClose: "[ fechar ]",
    crops: {
      soybean: "Soja (Kc 1.05)",
      corn: "Milho (Kc 1.18)",
      cotton: "Algodão (Kc 0.92)",
    },
    soils: {
      loam: "Franco",
      sandy: "Arenoso",
      clay: "Argiloso",
    },
  },
  en: {
    brandTitle: "agrisense",
    brandSub: "center-pivot digital twin & linear regression",
    statusOnline: "PIVOT LIVE",
    themeWashi: "Washi",
    themeSumi: "Sumi",
    guideBtn: "[ guide ]",
    tabPivot: "Pivot",
    tabClimate: "Climate",
    tabRegression: "OLS",
    presetsTitle: "Calibrated Presets",
    presetSoybean: "Soybean · Loam",
    presetCorn: "Corn · Sandy",
    presetCotton: "Cotton · Clay",
    cropLabel: "Crop (Kc)",
    soilLabel: "Soil Type",
    pumpLabel: "Center-Pivot Pump",
    pumpOn: "Irrigating",
    pumpOff: "Standby",
    pivotSpeed: "Angular Speed",
    flowRate: "Application Rate",
    targetHours: "Operation Window",
    tempLabel: "Temperature",
    windLabel: "Wind (Drift)",
    rainLabel: "Rainfall",
    cameraIso: "Isometric",
    cameraTop: "Top-Down",
    cameraPivot: "Tower",
    resetField: "Reset Moisture",
    moistureLegend: "soil moisture",
    dryLabel: "Stress",
    optimalLabel: "Optimal",
    wetLabel: "Excess",
    kpiArea: "Predicted Irrigated Area",
    kpiAreaUnit: "sq.u.",
    kpiAngleArea: "Area / Angle",
    kpiMoisture: "Mean Moisture · Optimal",
    kpiRecommended: "Recommended Window",
    regressionTitle: "OLS Linear Regression · Rocketseat vs. Physical Twin",
    regressionSub: "299 real rows from dados_de_irrigacao.csv adjusted for ET₀ and wind drift losses",
    metricArea: "Total Area",
    metricAngle: "Area / Angle",
    baselineLabel: "Rocketseat OLS (ideal)",
    twinLabel: "Physical Curve (eff.)",
    equationLabel: "OLS Equation",
    guideTitle: "AgriSense Digital Twin · Operations & Data Guide",
    guideDesc: "How Rocketseat's Linear Regression challenge connects to the 3D Center-Pivot Twin",
    guideGoalTitle: "1. Digital Twin Objective",
    guideGoalBody:
      "Operate a 3D center-pivot field to balance irrigation hours, water depth, wind drift, and evapotranspiration (ET₀)—preventing both crop water stress and leaching.",
    guideRealTitle: "2. Real Dataset (Rocketseat CSV)",
    guideRealItems: [
      "All 299 records from dados_de_irrigacao.csv (Irrigation Hours, Irrigated Area, Area per Angle) drive the live OLS Linear Regression chart.",
      "Slope, intercept (β₁ = 100.0 & 66.67, R² = 1.000), and residuals are computed in-browser.",
    ],
    guideTwinTitle: "3. Agronomic Engine & 3D Terrain",
    guideTwinItems: [
      "The Three.js karesansui terrain models 72 angular wedges (5° each), updating vertex moisture colors live as the pivot arm rotates.",
      "Orbit the camera freely with your mouse, toggle Washi Light / Sumi Dark, and tune Soil/Wind in the Climate tab.",
    ],
    guideClose: "[ close ]",
    crops: {
      soybean: "Soybean (Kc 1.05)",
      corn: "Corn (Kc 1.18)",
      cotton: "Cotton (Kc 0.92)",
    },
    soils: {
      loam: "Loam",
      sandy: "Sandy",
      clay: "Clay",
    },
  },
};

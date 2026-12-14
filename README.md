<div align="center">

<img src="public/favicon.svg" alt="AgriSense Digital Twin" width="64" height="64" />

# AgriSense Digital Twin

**3D Center-Pivot Terrain Simulator & OLS Irrigation Regression Workbench**

[![CI & Deploy](https://github.com/carvalhocaio/agrisense-digital-twin/actions/workflows/deploy.yml/badge.svg)](https://github.com/carvalhocaio/agrisense-digital-twin/actions/workflows/deploy.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.177-111114?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-C2410C.svg)](LICENSE)

[**Open Live 3D Twin**](https://carvalhocaio.github.io/agrisense-digital-twin/) · [Features](#features) · [Dataset & OLS Model](#dataset--ols-regression) · [Architecture](#architecture) · [Local Setup](#local-development)

</div>

<p align="center">
  <img src="docs/agrisense.png" alt="AgriSense Digital Twin in Washi Light theme showing 3D Three.js center pivot, live water spray particles, soil moisture vertex shading, shadcn/ui control rail, and React Bits telemetry cards" width="100%" />
</p>

## Overview

**AgriSense Digital Twin** transforms Rocketseat's agricultural linear regression challenge (`dados_de_irrigacao.csv`) into a spatial **3D Center-Pivot Digital Twin** built with **Three.js**, **shadcn/ui** (Radix primitives), **Motion**, and **React Bits**-style micro-interactions (`DecryptedText`, `SpotlightCard`, `NumberTicker`) on a Japanese **Washi / Sumi** editorial design system.

## Features

- **3D Center-Pivot Terrain (`Three.js` + `OrbitControls`)**: Subdivided topographic terrain with karesansui-inspired concentric survey rings, articulated rotating pivot arm, live water spray particles (`THREE.Points`), and 72-sector reactive vertex moisture shading (Dry Terracotta → Optimal Matcha → Saturated Blue).
- **Washi Paper Light & Sumi Ink Dark Themes**: Instant switching between warm paper (`#f6f5f0`) and obsidian ink (`#08080a`), synchronizing both the UI tokens and the 3D scene lighting and fog.
- **OLS Linear Regression Workbench**: Fits ordinary least squares in pure TypeScript on all `299` real records from `dados_de_irrigacao.csv` (`R² = 1.000`, `β₁ = 100.0` for total irrigated area and `66.67` for area per angle) and overlays the physical twin's wind-drift and `ET₀` efficiency curve.
- **Agronomic Water Balance Engine**: Simulates crop coefficients (`Soybean`, `Corn`, `Cotton`), soil water retention & drainage (`Loam`, `Sandy`, `Clay`), temperature, wind drift, rainfall, and recommended operation hours.
- **Spatial Editorial UI (`shadcn/ui` + `Motion`)**: Accessible Radix `Tabs`, `Slider`, `Switch`, `Dialog` guide, and bilingual `PT-BR` / `EN` support.

## Dataset & OLS Regression

| Series | Source | Slope (`β₁`) | `R²` | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| **Irrigated Area vs. Hours** | `dados_de_irrigacao.csv` (`299` rows) | `100.00` | `1.000` | Baseline linear area expansion |
| **Area per Angle vs. Hours** | `dados_de_irrigacao.csv` (`299` rows) | `66.67` | `1.000` | Angular sector coverage rate |
| **Physical Twin Curve** | `waterBalance.ts` | Dynamic | — | Adjusts ideal area by wind drift & soil infiltration efficiency |

## Architecture

```mermaid
flowchart LR
    CSV["dados_de_irrigacao.csv<br/>(299 Rocketseat rows)"] -->|"scripts/prepare_irrigation.py"| JSON["irrigationDataset.json"]
    JSON --> Engine["Pure TS Engine<br/>(regression.ts, waterBalance.ts)"]
    Engine --> Scene["Three.js 3D Stage<br/>(PivotTerrainCanvas.tsx)"]
    Engine --> HUD["Washi/Sumi HUD<br/>(shadcn/ui + React Bits + Motion)"]
```

## Local Development

```bash
git clone https://github.com/carvalhocaio/agrisense-digital-twin.git
cd agrisense-digital-twin
python3 scripts/prepare_irrigation.py   # Optional: refresh dataset from Rocketseat repo
npm install
npm run dev                             # Start Vite dev server
npm test                                # Run Vitest unit & UI tests
npm run lint                            # Run ESLint
npm run build                           # Typecheck (tsc -b) and build dist/
```

## Attribution & License

- Irrigation dataset sourced from [`rocketseat-education/ia-para-produtos-desafio-regressao-linear`](https://github.com/rocketseat-education/ia-para-produtos-desafio-regressao-linear).
- Licensed under the [MIT License](LICENSE).

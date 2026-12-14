import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { CameraPreset, SectorState, ThemeMode } from "@/engine/types";

interface PivotTerrainCanvasProps {
  sectors: SectorState[];
  pivotAngleDeg: number;
  pumpActive: boolean;
  windKmh: number;
  optimalMin: number;
  optimalMax: number;
  theme: ThemeMode;
  cameraPreset: CameraPreset;
}

const PIVOT_RADIUS = 7.2;
const FIELD_SIZE = 22;
const GRID_SEGMENTS = 88;

function sampleTerrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const gentleSlope = Math.sin(x * 0.28) * Math.cos(z * 0.24) * 0.42;
  const ridge = Math.cos(r * 1.15) * 0.055; // Subtle karesansui concentric contour
  const outerDrop = r > PIVOT_RADIUS ? Math.min(0.6, (r - PIVOT_RADIUS) * 0.06) : 0;
  return gentleSlope + ridge - outerDrop;
}

export function PivotTerrainCanvas({
  sectors,
  pivotAngleDeg,
  pumpActive,
  windKmh,
  optimalMin,
  optimalMax,
  theme,
  cameraPreset,
}: PivotTerrainCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Keep latest simulation state in refs so WebGL animation loop reads at 60fps without recreating scene
  const stateRef = useRef({
    sectors,
    pivotAngleDeg,
    pumpActive,
    windKmh,
    optimalMin,
    optimalMax,
    theme,
  });
  stateRef.current = {
    sectors,
    pivotAngleDeg,
    pumpActive,
    windKmh,
    optimalMin,
    optimalMax,
    theme,
  };

  const cameraTargetPresetRef = useRef<CameraPreset | null>(null);
  useEffect(() => {
    cameraTargetPresetRef.current = cameraPreset;
  }, [cameraPreset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 600);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 800) / Math.max(1, container.clientHeight || 600),
      0.1,
      120,
    );
    camera.position.set(11.5, 9.2, 12.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 5;
    controls.maxDistance = 28;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.target.set(0, 0.2, 0);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);
    const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    sunLight.position.set(10, 18, 8);
    scene.add(sunLight);

    // Topographic terrain plane with vertex colors
    const terrainGeo = new THREE.PlaneGeometry(
      FIELD_SIZE,
      FIELD_SIZE,
      GRID_SEGMENTS,
      GRID_SEGMENTS,
    );
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const vertCount = posAttr.count;
    const colorArray = new Float32Array(vertCount * 3);

    for (let i = 0; i < vertCount; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      posAttr.setY(i, sampleTerrainHeight(vx, vz));
    }
    terrainGeo.computeVertexNormals();
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(colorArray, 3));

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.03,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    // Architectural concentric ring lines (karesansui / surveyor rings)
    const ringGroup = new THREE.Group();
    const ringMat = new THREE.LineBasicMaterial({
      color: 0x52525b,
      transparent: true,
      opacity: 0.34,
    });
    for (const r of [2.4, 4.8, PIVOT_RADIUS]) {
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 96; s++) {
        const a = (s / 96) * Math.PI * 2;
        const rx = Math.cos(a) * r;
        const rz = Math.sin(a) * r;
        pts.push(new THREE.Vector3(rx, sampleTerrainHeight(rx, rz) + 0.03, rz));
      }
      const rGeo = new THREE.BufferGeometry().setFromPoints(pts);
      ringGroup.add(new THREE.Line(rGeo, ringMat));
    }
    scene.add(ringGroup);

    // Center Pivot Hub & Rotating Truss Boom
    const pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    const towerMat = new THREE.MeshStandardMaterial({
      color: 0xc2410c,
      roughness: 0.45,
      metalness: 0.4,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.35,
      metalness: 0.65,
    });

    const hubY = sampleTerrainHeight(0, 0);
    const hubTower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.28, 1.35, 8),
      towerMat,
    );
    hubTower.position.set(0, hubY + 0.67, 0);
    scene.add(hubTower);

    // Main horizontal pipe extending along +X inside pivotGroup
    const pipeGeo = new THREE.CylinderGeometry(0.055, 0.055, PIVOT_RADIUS, 8);
    pipeGeo.rotateZ(Math.PI / 2);
    const pipeMesh = new THREE.Mesh(pipeGeo, steelMat);
    pipeMesh.position.set(PIVOT_RADIUS / 2, 1.18, 0);
    pivotGroup.add(pipeMesh);

    // Wheel-drive A-frame towers along the boom
    const wheelTowerGeo = new THREE.BoxGeometry(0.14, 1.15, 0.44);
    for (const span of [2.1, 4.4, 6.6]) {
      const tower = new THREE.Mesh(wheelTowerGeo, steelMat);
      tower.position.set(span, 0.62, 0);
      pivotGroup.add(tower);
    }

    // Water spray particles attached to pivotGroup
    const DROP_COUNT = 360;
    const dropPositions = new Float32Array(DROP_COUNT * 3);
    const dropPhases = new Float32Array(DROP_COUNT);
    for (let i = 0; i < DROP_COUNT; i++) {
      dropPhases[i] = Math.random();
      dropPositions[i * 3] = 0.6 + (i / DROP_COUNT) * (PIVOT_RADIUS - 0.8);
      dropPositions[i * 3 + 1] = 1.15;
      dropPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
    }
    const dropGeo = new THREE.BufferGeometry();
    dropGeo.setAttribute("position", new THREE.BufferAttribute(dropPositions, 3));
    const dropMat = new THREE.PointsMaterial({
      color: 0x0284c7,
      size: 0.11,
      transparent: true,
      opacity: 0.78,
    });
    const sprayPoints = new THREE.Points(dropGeo, dropMat);
    pivotGroup.add(sprayPoints);

    // Pre-allocated color helpers for vertex updates
    const cDry = new THREE.Color();
    const cOptimal = new THREE.Color();
    const cWet = new THREE.Color();
    const cOuter = new THREE.Color();
    const cTemp = new THREE.Color();

    const applyCameraPreset = (preset: CameraPreset) => {
      if (preset === "top") {
        camera.position.set(0.01, 18.5, 0.01);
        controls.target.set(0, 0, 0);
      } else if (preset === "pivot") {
        camera.position.set(6.5, 3.2, 6.5);
        controls.target.set(0, 0.6, 0);
      } else {
        camera.position.set(11.5, 9.2, 12.5);
        controls.target.set(0, 0.2, 0);
      }
      controls.update();
    };

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let lastTheme: ThemeMode | null = null;
    let lastTime = performance.now();

    renderer.setAnimationLoop((now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = stateRef.current;

      // Apply camera preset once when requested
      if (cameraTargetPresetRef.current) {
        applyCameraPreset(cameraTargetPresetRef.current);
        cameraTargetPresetRef.current = null;
      }

      // Sync theme palette & fog
      if (st.theme !== lastTheme) {
        lastTheme = st.theme;
        const isLight = st.theme === "light";
        const bgHex = isLight ? 0xf6f5f0 : 0x08080a;
        scene.fog = new THREE.Fog(bgHex, 15, 30);
        ringMat.color.setHex(isLight ? 0x111114 : 0xf4f4f6);
        ringMat.opacity = isLight ? 0.22 : 0.2;
        towerMat.color.setHex(isLight ? 0xc2410c : 0xf97316);
        dropMat.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
        ambientLight.intensity = isLight ? 0.92 : 0.68;
      }

      const isLight = st.theme === "light";
      cDry.setHex(isLight ? 0xc86d3b : 0x9a3412);
      cOptimal.setHex(isLight ? 0x4d8b55 : 0x16a34a);
      cWet.setHex(isLight ? 0x0284c7 : 0x0ea5e9);
      cOuter.setHex(isLight ? 0xe5e2d7 : 0x131317);

      // Rotate center pivot boom
      const rad = (st.pivotAngleDeg * Math.PI) / 180;
      pivotGroup.rotation.y = -rad;

      // Animate spray droplets
      sprayPoints.visible = st.pumpActive;
      if (st.pumpActive) {
        const dPos = dropGeo.attributes.position as THREE.BufferAttribute;
        const drift = (st.windKmh / 35) * 0.45;
        for (let i = 0; i < DROP_COUNT; i++) {
          dropPhases[i] = (dropPhases[i] + dt * 1.9) % 1;
          const p = dropPhases[i];
          const rx = 0.6 + (i / DROP_COUNT) * (PIVOT_RADIUS - 0.8);
          dPos.setXYZ(
            i,
            rx,
            1.15 - p * 1.1,
            Math.sin(i * 1.7) * (0.12 + p * 0.35) + p * drift,
          );
        }
        dPos.needsUpdate = true;
      }

      // Update terrain vertex moisture colors
      const colAttr = terrainGeo.attributes.color as THREE.BufferAttribute;
      const numSectors = st.sectors.length || 1;
      for (let i = 0; i < vertCount; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const r = Math.hypot(vx, vz);

        if (r > PIVOT_RADIUS) {
          // Smooth karesansui sand fade outside pivot circle
          const blend = Math.min(1, (r - PIVOT_RADIUS) / 0.85);
          const edgeSand = isLight ? 0xd9d4c7 : 0x1c1c22;
          cTemp.setHex(edgeSand).lerp(cOuter, blend);
          colAttr.setXYZ(i, cTemp.r, cTemp.g, cTemp.b);
          continue;
        }

        let angleDeg = (Math.atan2(vz, vx) * 180) / Math.PI;
        if (angleDeg < 0) angleDeg += 360;
        const secIdx = Math.floor((angleDeg / 360) * numSectors) % numSectors;
        const m = st.sectors[secIdx]?.moisture ?? 0.45;

        if (m < st.optimalMin) {
          const t = Math.max(0, m / Math.max(0.01, st.optimalMin));
          cTemp.copy(cDry).lerp(cOptimal, t * 0.75);
        } else if (m <= st.optimalMax) {
          const t = (m - st.optimalMin) / Math.max(0.01, st.optimalMax - st.optimalMin);
          cTemp.copy(cOptimal).lerp(cWet, t * 0.25);
        } else {
          const t = Math.min(1, (m - st.optimalMax) / Math.max(0.01, 1 - st.optimalMax));
          cTemp.copy(cOptimal).lerp(cWet, 0.25 + t * 0.75);
        }

        colAttr.setXYZ(i, cTemp.r, cTemp.g, cTemp.b);
      }
      colAttr.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      ro.disconnect();
      controls.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      pipeGeo.dispose();
      wheelTowerGeo.dispose();
      towerMat.dispose();
      steelMat.dispose();
      dropGeo.dispose();
      dropMat.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full min-h-[360px] select-none"
      aria-label="3D Center Pivot Terrain"
    />
  );
}

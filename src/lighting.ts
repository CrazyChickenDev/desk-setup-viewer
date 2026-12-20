import * as THREE from "three";

export type LightingMode = "day" | "night";

interface Preset {
  background: number;
  ambient: number;
  sun: number;
  lamp: number;
  bulb: number;
  screen: number;
  exposure: number;
}

const PRESETS: Record<LightingMode, Preset> = {
  day: { background: 0xdfe7ee, ambient: 1.1, sun: 2.2, lamp: 0, bulb: 0, screen: 0.15, exposure: 1 },
  night: { background: 0x0d1018, ambient: 0.4, sun: 0, lamp: 5, bulb: 2.5, screen: 1.1, exposure: 1.15 },
};

export class Lighting {
  private readonly ambient = new THREE.HemisphereLight(0xffffff, 0x8a8f98, 1);
  private readonly sun = new THREE.DirectionalLight(0xfff4e0, 2);
  private mode: LightingMode = "day";

  constructor(
    private readonly scene: THREE.Scene,
    private readonly renderer: THREE.WebGLRenderer,
  ) {
    this.sun.position.set(2.5, 4, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -3;
    this.sun.shadow.camera.right = 3;
    this.sun.shadow.camera.top = 3;
    this.sun.shadow.camera.bottom = -3;
    this.sun.shadow.bias = -0.0005;
    scene.add(this.ambient, this.sun);
    this.apply();
  }

  setMode(mode: LightingMode): void {
    this.mode = mode;
    this.apply();
  }

  /** Call again after furniture is rebuilt so new lamps and screens pick up the mode. */
  apply(): void {
    const preset = PRESETS[this.mode];
    this.scene.background = new THREE.Color(preset.background);
    this.ambient.intensity = preset.ambient;
    this.sun.intensity = preset.sun;
    this.renderer.toneMappingExposure = preset.exposure;

    this.scene.traverse((object) => {
      if (object.name === "lamp-light" && object instanceof THREE.SpotLight) {
        object.intensity = preset.lamp;
      }
      if (object.name === "screen-glow" && object instanceof THREE.PointLight) {
        object.intensity = preset.screen * 0.6;
      }
      if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
        if (object.name === "lamp-bulb") object.material.emissiveIntensity = preset.bulb;
        if (object.name === "screen") object.material.emissiveIntensity = preset.screen;
      }
    });
  }
}

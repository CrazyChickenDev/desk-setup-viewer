import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  buildAccessories,
  buildChair,
  buildDesk,
  buildMonitors,
  disposeGroup,
  type DeskConfig,
} from "./furniture";
import { Lighting, type LightingMode } from "./lighting";

const FINISHES: Array<{ name: string; color: number }> = [
  { name: "Oak", color: 0xc9a06a },
  { name: "Walnut", color: 0x6b4630 },
  { name: "White", color: 0xf1f1ee },
  { name: "Black", color: 0x26262a },
];

const config: DeskConfig = { width: 1.4, height: 0.74, finish: FINISHES[0].color, monitors: 2 };

const canvas = document.querySelector<HTMLCanvasElement>("#scene")!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
camera.position.set(2.1, 1.7, 2.6);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.8, 0);
controls.enableDamping = true;
controls.minDistance = 1.2;
controls.maxDistance = 6;
controls.maxPolarAngle = Math.PI / 2 - 0.05;

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(4, 64),
  new THREE.MeshStandardMaterial({ color: 0xb9b2a7, roughness: 0.9 }),
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wall = new THREE.Mesh(
  new THREE.PlaneGeometry(8, 3),
  new THREE.MeshStandardMaterial({ color: 0xe9e4dc, roughness: 1 }),
);
wall.position.set(0, 1.5, -0.6);
wall.receiveShadow = true;
scene.add(wall);

scene.add(buildChair());

const lighting = new Lighting(scene, renderer);

let setup = new THREE.Group();
function rebuild(): void {
  disposeGroup(setup);
  setup = new THREE.Group();
  setup.add(buildDesk(config), buildMonitors(config), buildAccessories(config));
  scene.add(setup);
  lighting.apply();
}
rebuild();

// UI wiring
function bindRange(id: string, onChange: (cm: number) => void): void {
  const input = document.querySelector<HTMLInputElement>(`#${id}`)!;
  const output = document.querySelector<HTMLOutputElement>(`#${id}-value`)!;
  input.addEventListener("input", () => {
    const cm = Number(input.value);
    output.textContent = `${cm} cm`;
    onChange(cm);
    rebuild();
  });
}
bindRange("width", (cm) => (config.width = cm / 100));
bindRange("height", (cm) => (config.height = cm / 100));

function bindSegmented(id: string, onSelect: (button: HTMLButtonElement) => void): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>(`#${id} button`);
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      buttons.forEach((other) => other.classList.toggle("active", other === button));
      onSelect(button);
    }),
  );
}
bindSegmented("monitors", (button) => {
  config.monitors = Number(button.dataset.count) as DeskConfig["monitors"];
  rebuild();
});
bindSegmented("lighting", (button) => lighting.setMode(button.dataset.mode as LightingMode));

const finishes = document.querySelector<HTMLDivElement>("#finishes")!;
FINISHES.forEach((finish, index) => {
  const button = document.createElement("button");
  button.title = finish.name;
  button.setAttribute("aria-label", finish.name);
  button.style.background = `#${finish.color.toString(16).padStart(6, "0")}`;
  button.classList.toggle("active", index === 0);
  button.addEventListener("click", () => {
    finishes.querySelectorAll("button").forEach((other) => other.classList.toggle("active", other === button));
    config.finish = finish.color;
    rebuild();
  });
  finishes.append(button);
});

function resize(): void {
  const { innerWidth: width, innerHeight: height } = window;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});

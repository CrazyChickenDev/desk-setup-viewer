import * as THREE from "three";

/** All dimensions are in metres. */
export interface DeskConfig {
  width: number;
  height: number;
  finish: THREE.ColorRepresentation;
  monitors: 1 | 2 | 3;
}

const DESK_DEPTH = 0.7;
const TOP_THICKNESS = 0.03;

const metal = new THREE.MeshStandardMaterial({ color: 0x2b2b2e, metalness: 0.6, roughness: 0.4 });
const plastic = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.6 });
const fabric = new THREE.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 0.95 });

function box(w: number, h: number, d: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(radius: number, height: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 24), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildDesk(config: DeskConfig): THREE.Group {
  const desk = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: config.finish, roughness: 0.55 });

  const top = box(config.width, TOP_THICKNESS, DESK_DEPTH, wood);
  top.position.y = config.height - TOP_THICKNESS / 2;
  desk.add(top);

  const legHeight = config.height - TOP_THICKNESS;
  const inset = 0.12;
  for (const side of [-1, 1]) {
    const x = side * (config.width / 2 - inset);

    const column = box(0.07, legHeight, 0.05, metal);
    column.position.set(x, legHeight / 2, 0);
    desk.add(column);

    const foot = box(0.07, 0.025, DESK_DEPTH - 0.08, metal);
    foot.position.set(x, 0.0125, 0);
    desk.add(foot);
  }

  const crossbar = box(config.width - inset * 2, 0.04, 0.04, metal);
  crossbar.position.set(0, legHeight - 0.06, -0.1);
  desk.add(crossbar);

  return desk;
}

function buildMonitor(width: number, height: number): THREE.Group {
  const monitor = new THREE.Group();

  const bezel = box(width, height, 0.02, plastic);
  monitor.add(bezel);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.02, height - 0.02),
    new THREE.MeshStandardMaterial({
      color: 0x0b1020,
      emissive: 0x5b84e8,
      emissiveIntensity: 0.35,
      roughness: 0.7,
    }),
  );
  screen.position.z = 0.011;
  screen.name = "screen";
  monitor.add(screen);

  return monitor;
}

/** Monitors on a single pole arm: single, side by side, or one stacked above two. */
export function buildMonitors(config: DeskConfig): THREE.Group {
  const group = new THREE.Group();
  const w = 0.61;
  const h = 0.36;
  const gap = 0.01;
  const baseY = config.height + 0.12 + h / 2;
  const z = -DESK_DEPTH / 2 + 0.16;

  const slots: Array<[number, number, number]> =
    config.monitors === 1
      ? [[0, baseY, 0]]
      : [
          [-(w + gap) / 2, baseY, 0.18],
          [(w + gap) / 2, baseY, -0.18],
        ];
  if (config.monitors === 3) slots.push([0, baseY + h + gap, 0]);

  for (const [x, y, yaw] of slots) {
    const monitor = buildMonitor(w, h);
    monitor.position.set(x, y, z + Math.abs(yaw) * 0.25);
    monitor.rotation.y = yaw;
    if (y > baseY) monitor.rotation.x = 0.12;
    group.add(monitor);
  }

  // Soft light the screens throw onto the desk. Lighting scales it per mode.
  const glow = new THREE.PointLight(0x7aa2ff, 0, 1.6, 2);
  glow.position.set(0, baseY, z + 0.35);
  glow.name = "screen-glow";
  group.add(glow);

  const topY = Math.max(...slots.map((slot) => slot[1]));
  const poleHeight = topY - config.height;
  const pole = cylinder(0.02, poleHeight, metal);
  pole.position.set(0, config.height + poleHeight / 2, z - 0.06);
  group.add(pole);

  const clamp = box(0.1, 0.015, 0.1, metal);
  clamp.position.set(0, config.height + 0.0075, z - 0.06);
  group.add(clamp);

  return group;
}

export function buildAccessories(config: DeskConfig): THREE.Group {
  const group = new THREE.Group();
  const y = config.height;

  const mat = box(0.8, 0.004, 0.3, fabric);
  mat.position.set(0, y + 0.002, 0.12);
  group.add(mat);

  const keyboard = box(0.36, 0.02, 0.13, plastic);
  keyboard.position.set(-0.08, y + 0.014, 0.12);
  group.add(keyboard);

  const mouse = box(0.06, 0.03, 0.1, plastic);
  mouse.position.set(0.24, y + 0.019, 0.13);
  group.add(mouse);

  // Desk lamp with a warm bulb that the night lighting mode switches on.
  const lamp = new THREE.Group();
  const lampBase = cylinder(0.07, 0.015, metal);
  lampBase.position.y = 0.0075;
  const stem = cylinder(0.008, 0.38, metal);
  stem.position.y = 0.2;
  const head = box(0.22, 0.02, 0.05, metal);
  head.position.set(-0.09, 0.39, 0);
  const bulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.004, 0.035),
    new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc46b, emissiveIntensity: 0 }),
  );
  bulb.position.set(-0.09, 0.378, 0);
  bulb.name = "lamp-bulb";
  const lampLight = new THREE.SpotLight(0xffc46b, 0, 2.5, Math.PI / 3, 0.6, 1.5);
  lampLight.position.set(-0.09, 0.37, 0);
  lampLight.target.position.set(-0.09, 0, 0.05);
  lampLight.name = "lamp-light";
  lamp.add(lampBase, stem, head, bulb, lampLight, lampLight.target);
  lamp.position.set(config.width / 2 - 0.14, y, -0.18);
  group.add(lamp);

  return group;
}

export function buildChair(): THREE.Group {
  const chair = new THREE.Group();

  const seat = box(0.48, 0.07, 0.46, fabric);
  seat.position.y = 0.47;
  chair.add(seat);

  const back = box(0.46, 0.56, 0.06, fabric);
  back.position.set(0, 0.82, 0.22);
  back.rotation.x = 0.1;
  chair.add(back);

  const column = cylinder(0.03, 0.36, metal);
  column.position.y = 0.26;
  chair.add(column);

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const spoke = box(0.04, 0.03, 0.3, metal);
    spoke.position.set(Math.sin(angle) * 0.15, 0.07, Math.cos(angle) * 0.15);
    spoke.rotation.y = angle;
    chair.add(spoke);

    const caster = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), plastic);
    caster.position.set(Math.sin(angle) * 0.3, 0.03, Math.cos(angle) * 0.3);
    caster.castShadow = true;
    chair.add(caster);
  }

  for (const side of [-1, 1]) {
    const arm = box(0.05, 0.03, 0.26, plastic);
    arm.position.set(side * 0.27, 0.66, 0.04);
    chair.add(arm);
    const support = box(0.03, 0.18, 0.03, metal);
    support.position.set(side * 0.27, 0.56, 0.08);
    chair.add(support);
  }

  chair.position.set(0.05, 0, 0.75);
  chair.rotation.y = -0.25;
  return chair;
}

/** Free GPU memory for a group that is about to be replaced. */
export function disposeGroup(group: THREE.Object3D): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
    }
  });
  group.removeFromParent();
}

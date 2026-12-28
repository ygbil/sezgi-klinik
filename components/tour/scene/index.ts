import * as THREE from "three";
import { createBuilding } from "./building";
import { furnish, type Live, type SceneTexts } from "./furnish";
import { clamp, createMaterials, mix, palette, smooth } from "./kit";
import { createWalker } from "./person";
import { poses, rooms, route, type Pose } from "./stops";

export type { Live, SceneTexts };

type Options = {
  brand: string;
  texts: SceneTexts;
  live: Live;
  reducedMotion: boolean;
  pins: (HTMLElement | null)[];
  onFinish: (stop: number) => void;
  onPick: (stop: number) => void;
};

const PLAY_SECONDS = 3.4;
const STEP = 0.1;

/** Yolu eşit aralıklı noktalara böler; köşeler hafifçe yuvarlanır. */
function createRoute() {
  const points: [number, number][] = [route[0].at];
  const stops: { distance: number; look: [number, number] }[] = [{ distance: 0, look: route[0].look! }];
  for (let i = 1; i < route.length; i++) {
    const [ax, az] = route[i - 1].at;
    const [bx, bz] = route[i].at;
    const count = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / STEP));
    for (let k = 1; k <= count; k++) points.push([mix(ax, bx, k / count), mix(az, bz, k / count)]);
    if (route[i].stop) stops.push({ distance: (points.length - 1) * STEP, look: route[i].look! });
  }
  const raw = (d: number): [number, number] => {
    const f = clamp(d / STEP, 0, points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(f));
    return [mix(points[i][0], points[i + 1][0], f - i), mix(points[i][1], points[i + 1][1], f - i)];
  };
  const at = (d: number): [number, number] => {
    const [a, b, c] = [raw(d - 0.3), raw(d), raw(d + 0.3)];
    return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  };
  return { at, stops, length: (points.length - 1) * STEP };
}

export function createTour(canvas: HTMLCanvasElement, options: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);
  scene.add(new THREE.HemisphereLight("#ffffff", "#dcdccb", 2.1));
  const sun = new THREE.DirectionalLight("#fff6e8", 2.2);
  sun.position.set(-11, 22, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 18, bottom: -18, near: 4, far: 60 });
  sun.shadow.normalBias = 0.05;
  sun.shadow.radius = 3;
  scene.add(sun);

  const materials = createMaterials();
  const building = createBuilding(materials, options.brand);
  const interior = furnish(materials, options.texts, options.live);
  const walker = createWalker(materials, { top: palette.coral, hair: "#6b3f2a", skin: "#f3cdb0", pants: "#4c5f7a", bun: true });
  scene.add(building.group, interior.group, walker.group);

  // Yerdeki noktalar: hastanın geçtiği yol maviye döner
  const path = createRoute();
  const dotCount = Math.floor(path.length / 0.55);
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.1, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ toneMapped: false }), dotCount);
  const matrix = new THREE.Matrix4();
  const colorPast = new THREE.Color("#1f6b53");
  const colorNext = new THREE.Color("#b3bdb0");
  for (let i = 0; i < dotCount; i++) {
    const [x, z] = path.at(i * 0.55);
    dots.setMatrixAt(i, matrix.makeTranslation(x, 0.045 + i * 0.00003, z));
    dots.setColorAt(i, colorNext);
  }
  scene.add(dots);
  let paintedDots = 0;

  const size = { w: 1, h: 1 };
  let dirty = true;
  let target = 0;
  let current = -1;
  let distance = 0;
  let heading = Math.PI;
  let time = 0;
  const progress = poses.map(() => 0);
  const playing = poses.map(() => false);

  /** Kaydırma oranını "odada dur, sonra yürü" ritmine çevirir. */
  const eased = (p: number) => Math.floor(p) + smooth((p - Math.floor(p) - 0.2) / 0.74);

  /** Kartın kapladığı yeri hesaba katarak odayı boş kalan alana ortalar. */
  function frame(pose: Pose, index: number) {
    const wide = size.w >= 1024;
    const intro = index === 0;
    const freeW = wide && !intro ? 0.62 : 1;
    const freeH = intro ? (wide ? 0.6 : 0.5) : wide ? 0.92 : 0.5;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const reach = Math.max((pose.halfW * (wide ? 1 : 0.92)) / (t * (size.w / size.h) * freeW), pose.halfH / (t * freeH));
    return {
      reach,
      shiftX: ((1 - freeW) / 2) * size.w,
      shiftY: intro ? (wide ? 0.16 : 0.13) * size.h : wide ? 0.02 * size.h : -0.1 * size.h,
    };
  }

  function placeCamera(p: number) {
    const i = Math.min(poses.length - 2, Math.floor(p));
    const f = p - i;
    const [a, b] = [poses[i], poses[i + 1]];
    const [fa, fb] = [frame(a, i), frame(b, i + 1)];
    // Odadan odaya geçerken kamera biraz yükselir
    const lift = Math.sin(f * Math.PI) * (i > 0 && i < 6 ? 5 : 0);
    const reach = mix(fa.reach, fb.reach, f) + lift;
    const turn = mix(a.turn, b.turn, f);
    const tilt = mix(a.tilt, b.tilt, f);
    const focus = new THREE.Vector3(mix(a.x, b.x, f), mix(a.y, b.y, f), mix(a.z, b.z, f));
    camera.position.set(
      focus.x + Math.sin(turn) * Math.cos(tilt) * reach,
      focus.y + Math.sin(tilt) * reach,
      focus.z + Math.cos(turn) * Math.cos(tilt) * reach,
    );
    camera.lookAt(focus);
    camera.setViewOffset(size.w, size.h, -mix(fa.shiftX, fb.shiftX, f), -mix(fa.shiftY, fb.shiftY, f), size.w, size.h);
    camera.updateMatrixWorld();
  }

  function placeWalker(p: number, dt: number) {
    const i = Math.min(path.stops.length - 2, Math.floor(p));
    const f = p - i;
    const next = mix(path.stops[i].distance, path.stops[i + 1].distance, f);
    const step = next - distance;
    distance = next;
    const [x, z] = path.at(distance);
    const [x2, z2] = path.at(distance + (step < 0 ? -0.2 : 0.2));
    const moving = clamp(Math.abs(step) / Math.max(dt, 0.001) / 1.5);

    const nearStop = f < 0.03 ? path.stops[i] : f > 0.97 ? path.stops[i + 1] : null;
    const goal = nearStop ? Math.atan2(nearStop.look[0] - x, nearStop.look[1] - z) : Math.atan2(x2 - x, z2 - z);
    const turn = Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading));
    heading += dt === 0 ? turn : turn * (1 - Math.exp(-dt * 10));

    walker.group.position.x = x;
    walker.group.position.z = z;
    walker.group.rotation.y = heading;
    walker.pose(distance, options.reducedMotion ? 0 : moving);
    building.openDoors(x, z);

    const passed = Math.floor(distance / 0.55);
    if (passed !== paintedDots) {
      for (let k = Math.min(passed, paintedDots); k < Math.max(passed, paintedDots) && k < dotCount; k++) dots.setColorAt(k, k < passed ? colorPast : colorNext);
      paintedDots = passed;
      dots.instanceColor!.needsUpdate = true;
    }
  }

  const point = new THREE.Vector3();
  function placePins(p: number) {
    const visible = clamp(1 - p * 3) + clamp((p - 6.7) * 4);
    options.pins.forEach((pin, i) => {
      if (!pin) return;
      const room = rooms[i];
      point.set((room.x0 + room.x1) / 2, 1.9, (room.z0 + room.z1) / 2).project(camera);
      pin.style.transform = `translate(-50%, -50%) translate(${((point.x + 1) / 2) * size.w}px, ${((1 - point.y) / 2) * size.h}px)`;
      pin.style.opacity = String(visible);
      pin.style.visibility = visible > 0.05 ? "visible" : "hidden";
    });
  }

  function step(dt: number) {
    time += dt;
    const before = current;
    if (current < 0 || options.reducedMotion) current = options.reducedMotion ? Math.round(target) : target;
    else current = Math.abs(target - current) < 0.0004 ? target : mix(current, target, 1 - Math.exp(-dt * 5));

    let busy = current !== before;
    playing.forEach((on, i) => {
      if (!on) return;
      busy = true;
      progress[i] = options.reducedMotion ? 1 : Math.min(1, progress[i] + dt / PLAY_SECONDS);
      if (progress[i] >= 1) {
        playing[i] = false;
        options.onFinish(i);
      }
    });
    const pulse = !options.reducedMotion && progress[3] > 0 && Math.abs(current - 3) < 0.7;
    if (!busy && !pulse && !dirty) return;
    dirty = false;

    const p = eased(current);
    placeCamera(p);
    placeWalker(p, dt);
    interior.update(progress, time);
    placePins(current);
    renderer.render(scene, camera);
  }

  // Yalnızca ekranda görünürken ve bir şey değişirken çizer
  let running = false;
  let last = 0;
  let request = 0;
  const loop = (now: number) => {
    step(Math.min(0.25, (now - last) / 1000)); // yavaş cihazda da gerçek hızda ilerler
    last = now;
    request = requestAnimationFrame(loop);
  };

  function pick(event: MouseEvent) {
    const box = canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera);
    const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    const index = hit ? rooms.findIndex((r) => hit.x > r.x0 && hit.x < r.x1 && hit.z > r.z0 && hit.z < r.z1) : -1;
    if (index >= 0) options.onPick(index + 1);
  }
  canvas.addEventListener("click", pick);

  return {
    resize(w: number, h: number) {
      Object.assign(size, { w, h });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 1024 ? 1.75 : 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dirty = true;
      if (!running) step(0);
    },
    /** 0: genel görünüm, 1-6: odalar, 7: çıkış */
    setProgress(p: number) {
      target = clamp(p, 0, poses.length - 1);
    },
    play(stop: number) {
      progress[stop] = 0;
      playing[stop] = true;
    },
    setLive(next: Live) {
      interior.setLive({ ...next });
      dirty = true;
    },
    run(on: boolean) {
      if (on === running) return;
      running = on;
      cancelAnimationFrame(request);
      if (on) {
        last = performance.now();
        request = requestAnimationFrame(loop);
      }
    },
    dispose() {
      cancelAnimationFrame(request);
      canvas.removeEventListener("click", pick);
      building.dispose();
      interior.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      Object.values(materials).forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}

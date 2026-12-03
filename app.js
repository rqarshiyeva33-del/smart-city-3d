const container = document.getElementById("canvas-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd4f5);
scene.fog = new THREE.FogExp2(0x9bd4f5, 0.0055);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 260);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// Yorug'lik
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.0);
sunLight.position.set(45, 70, 35);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
const shadowBound = 65;
sunLight.shadow.camera.left = -shadowBound;
sunLight.shadow.camera.right = shadowBound;
sunLight.shadow.camera.top = shadowBound;
sunLight.shadow.camera.bottom = -shadowBound;
scene.add(sunLight);

// Yer, trotuar va asfalt yo'llar
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220),
  new THREE.MeshStandardMaterial({ color: 0x2f6f4e, roughness: 0.9 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
const sidewalkNS = new THREE.Mesh(new THREE.BoxGeometry(23, 0.04, 200), sidewalkMat);
sidewalkNS.position.y = 0.02;
sidewalkNS.receiveShadow = true;

const sidewalkEW = new THREE.Mesh(new THREE.BoxGeometry(200, 0.04, 23), sidewalkMat);
sidewalkEW.position.y = 0.02;
sidewalkEW.receiveShadow = true;
scene.add(sidewalkNS, sidewalkEW);

const roadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
const roadNS = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 200), roadMat);
roadNS.position.y = 0.04;
roadNS.receiveShadow = true;

const roadEW = new THREE.Mesh(new THREE.BoxGeometry(200, 0.08, 16), roadMat);
roadEW.position.y = 0.04;
roadEW.receiveShadow = true;
scene.add(roadNS, roadEW);

// Markaziy yo'l chiziqlari
const lineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
for (let i = -84; i <= 84; i += 8) {
  if (Math.abs(i) < 12) continue;
  const m1 = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 3.5), lineMat);
  m1.rotation.x = -Math.PI / 2;
  m1.position.set(0, 0.09, i);

  const m2 = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.35), lineMat);
  m2.rotation.x = -Math.PI / 2;
  m2.position.set(i, 0.09, 0);
  scene.add(m1, m2);
}

// Zebra piyodalar o'tish chiziqlari
[-10.2, 10.2].forEach((pos) => {
  for (let s = -5.5; s <= 5.5; s += 2.2) {
    const zNS = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), lineMat);
    zNS.rotation.x = -Math.PI / 2;
    zNS.position.set(s, 0.09, pos);
    scene.add(zNS);

    const zEW = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.1), lineMat);
    zEW.rotation.x = -Math.PI / 2;
    zEW.position.set(pos, 0.09, s);
    scene.add(zEW);
  }
});

// Osmono'par binolar va deraza chiroqlari
const buildingColors = [0x38bdf8, 0x64748b, 0x0ea5e9, 0x475569, 0x94a3b8];
const windowMats = [];
const spots = [
  [-24, -24], [24, -24], [-24, 24], [24, 24],
  [-48, -24], [48, -24], [-48, 24], [48, 24],
  [-24, -48], [24, -48], [-24, 48], [24, 48]
];

spots.forEach(([x, z], idx) => {
  const h = 16 + ((idx * 7) % 28);
  const w = 11 + ((idx * 3) % 6);
  const bMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, w),
    new THREE.MeshStandardMaterial({
      color: buildingColors[idx % buildingColors.length],
      roughness: 0.35,
      metalness: 0.25
    })
  );
  bMesh.position.set(x, h / 2, z);
  bMesh.castShadow = true;
  bMesh.receiveShadow = true;
  scene.add(bMesh);

  // Tunda yonadigan yorug' deraza belbog'lari
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0xfef08a,
    emissiveIntensity: 0.0
  });
  windowMats.push(winMat);
  for (let wy = 4; wy < h - 3; wy += 4.5) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 1.1, w + 0.12), winMat);
    band.position.set(x, wy, z);
    scene.add(band);
  }
});

// Ko'cha chiroqlari va daraxtlar
const streetLightBulbs = [];
const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 });
[-18, 18, -38, 38].forEach((offset) => {
  [-9.5, 9.5].forEach((side) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.2, 10), poleMat);
    pole.position.set(offset, 3.1, side);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde047,
      emissiveIntensity: 0.1
    });
    streetLightBulbs.push(bulbMat);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), bulbMat);
    lamp.position.set(offset, 6.2, side);
    scene.add(pole, lamp);
  });
});

const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
const crownMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
[
  [-15, -15], [15, -15], [-15, 15], [15, 15],
  [-36, -15], [36, -15], [-36, 15], [36, 15]
].forEach(([tx, tz]) => {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.32, 2.2, 10), trunkMat);
  trunk.position.set(tx, 1.1, tz);
  trunk.castShadow = true;
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1.6, 14, 14), crownMat);
  crown.position.set(tx, 3.1, tz);
  crown.castShadow = true;
  scene.add(trunk, crown);
});

// Svetoforlar
const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4 });
const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.2 });
const nsLights = [];
const ewLights = [];

function makeTrafficLight(x, z, targetArr) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 5.5, 12), roadMat);
  pole.position.set(x, 2.75, z);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.5, 0.7), roadMat);
  box.position.set(x, 5.4, z);
  const rBulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), redMat.clone());
  rBulb.position.set(x, 5.8, z);
  const gBulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), greenMat.clone());
  gBulb.position.set(x, 5.0, z);
  scene.add(pole, box, rBulb, gBulb);
  targetArr.push({ rBulb, gBulb });
}

makeTrafficLight(9.2, 9.2, nsLights);
makeTrafficLight(-9.2, -9.2, nsLights);
makeTrafficLight(-9.2, 9.2, ewLights);
makeTrafficLight(9.2, -9.2, ewLights);

// Avtomobillar va avtobus
const vehicles = [];
let heroBus = null;

function createVehicle(opts) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(opts.w, opts.h, opts.l),
    new THREE.MeshStandardMaterial({ color: opts.color, roughness: 0.3, metalness: 0.2 })
  );
  body.position.y = opts.h / 2 + 0.35;
  body.castShadow = true;
  group.add(body);

  // Old faralar
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 0.9 });
  [-opts.w * 0.32, opts.w * 0.32].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), headMat);
    hl.position.set(hx, 0.85, opts.l / 2 + 0.04);
    group.add(hl);
  });

  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.35, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
  [
    [-opts.w / 2, 0.42, opts.l * 0.32],
    [opts.w / 2, 0.42, opts.l * 0.32],
    [-opts.w / 2, 0.42, -opts.l * 0.32],
    [opts.w / 2, 0.42, -opts.l * 0.32]
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    group.add(w);
  });

  group.position.set(opts.x, 0, opts.z);
  group.rotation.y = opts.rotY;
  scene.add(group);

  const item = { ...opts, mesh: group, speed: opts.maxSpeed };
  vehicles.push(item);
  if (opts.isHeroBus) heroBus = item;
  return item;
}

[-3.8, 3.8].forEach((laneX, idx) => {
  const dir = laneX > 0 ? 1 : -1;
  for (let k = -1; k <= 1; k++) {
    createVehicle({
      axis: "ns",
      dir,
      w: 2.1,
      h: 1.4,
      l: 4.3,
      color: idx === 0 ? 0xf97316 : 0x38bdf8,
      x: laneX,
      z: k * 28,
      rotY: dir > 0 ? 0 : Math.PI,
      maxSpeed: 0.24
    });
  }
});

[-3.8, 3.8].forEach((laneZ, idx) => {
  const dir = laneZ > 0 ? -1 : 1;
  for (let k = -1; k <= 1; k++) {
    const isBus = idx === 0 && k === 0;
    createVehicle({
      axis: "ew",
      dir,
      w: 2.4,
      h: isBus ? 2.4 : 1.4,
      l: isBus ? 8.2 : 4.3,
      color: isBus ? 0x10b981 : idx === 0 ? 0xeab308 : 0xf43f5e,
      x: k * 30,
      z: laneZ,
      rotY: dir > 0 ? Math.PI / 2 : -Math.PI / 2,
      maxSpeed: isBus ? 0.18 : 0.23,
      isHeroBus: isBus
    });
  }
});

document.getElementById("stat-cars").textContent = `${vehicles.length} ta`;

// Piyodalar
const pedestrians = [];
const shirtColors = [0xf43f5e, 0x38bdf8, 0xfacc15, 0xa855f7, 0x2dd4bf, 0xfb923c];

function createPedestrian(opts) {
  const group = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirt, roughness: 0.6 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.5 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.25), shirtMat);
  torso.position.y = 1.05;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), skinMat);
  head.position.y = 1.56;
  head.castShadow = true;

  const legGeo = new THREE.BoxGeometry(0.16, 0.72, 0.16);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.12, 0.36, 0);
  legL.castShadow = true;

  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.12, 0.36, 0);
  legR.castShadow = true;

  group.add(torso, head, legL, legR);
  group.position.set(opts.x, 0, opts.z);
  scene.add(group);

  pedestrians.push({
    ...opts,
    mesh: group,
    legL,
    legR,
    phase: Math.random() * Math.PI * 2
  });
}

for (let i = 0; i < 12; i++) {
  const alongX = i % 2 === 0;
  const dir = i % 4 < 2 ? 1 : -1;
  const side = i % 8 < 4 ? 10.2 : -10.2;
  createPedestrian({
    alongX,
    dir,
    x: alongX ? -55 + i * 9 : side,
    z: alongX ? side : -55 + i * 9,
    speed: 0.045 + (i % 3) * 0.012,
    shirt: shirtColors[i % shirtColors.length]
  });
}

document.getElementById("stat-peds").textContent = `${pedestrians.length} ta`;

// Yomg'ir zarralari
const rainCount = 900;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i++) {
  rainPos[i * 3] = (Math.random() - 0.5) * 140;
  rainPos[i * 3 + 1] = Math.random() * 60;
  rainPos[i * 3 + 2] = (Math.random() - 0.5) * 140;
}
rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
const rainPoints = new THREE.Points(
  rainGeo,
  new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.35, transparent: true, opacity: 0.7 })
);
rainPoints.visible = false;
scene.add(rainPoints);

// Boshqaruv holatlari
let camMode = "drone";
let lightMode = "auto";
let nsGreen = true;
let timer = 0;
let freePos = new THREE.Vector3(0, 18, 42);
let yaw = 0;
let pitch = -0.35;
const keys = {};

window.addEventListener("keydown", (e) => (keys[e.code] = true));
window.addEventListener("keyup", (e) => (keys[e.code] = false));

renderer.domElement.addEventListener("click", () => {
  if (camMode === "free" && document.pointerLockElement !== renderer.domElement) {
    renderer.domElement.requestPointerLock?.();
  }
});

document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-cam]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    camMode = btn.dataset.cam;
    if (camMode === "free") {
      freePos.copy(camera.position);
      renderer.domElement.requestPointerLock?.();
    } else if (document.pointerLockElement === renderer.domElement) {
      document.exitPointerLock?.();
    }
  });
});

document.addEventListener("mousemove", (e) => {
  if (camMode === "free" && document.pointerLockElement === renderer.domElement) {
    yaw -= e.movementX * 0.0022;
    pitch = Math.max(-1.4, Math.min(1.4, pitch - e.movementY * 0.0022));
  }
});

document.querySelectorAll("[data-light]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-light]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    lightMode = btn.dataset.light;
  });
});

document.querySelectorAll("[data-time]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-time]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const t = btn.dataset.time;
    const isNight = t === "night";
    windowMats.forEach((m) => (m.emissiveIntensity = isNight ? 0.85 : 0.0));
    streetLightBulbs.forEach((m) => (m.emissiveIntensity = isNight ? 1.6 : 0.1));

    if (t === "day") {
      scene.background = new THREE.Color(0x9bd4f5);
      scene.fog.color.setHex(0x9bd4f5);
      sunLight.intensity = 1.0;
      hemiLight.intensity = 0.85;
    } else if (t === "sunset") {
      scene.background = new THREE.Color(0xf59e0b);
      scene.fog.color.setHex(0xf59e0b);
      sunLight.intensity = 0.65;
      hemiLight.intensity = 0.55;
    } else {
      scene.background = new THREE.Color(0x091322);
      scene.fog.color.setHex(0x091322);
      sunLight.intensity = 0.18;
      hemiLight.intensity = 0.28;
    }
  });
});

document.querySelectorAll("[data-weather]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-weather]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const w = btn.dataset.weather;
    rainPoints.visible = w === "rain";
    scene.fog.density = w === "fog" ? 0.022 : w === "rain" ? 0.011 : 0.0055;
    document.getElementById("stat-weather").textContent =
      w === "rain" ? "Yomg'irli" : w === "fog" ? "Tumanli" : "Ochiq havo";
  });
});

// Radar xaritasi
const radarCanvas = document.getElementById("radar");
const rCtx = radarCanvas.getContext("2d");

function drawRadar() {
  const w = radarCanvas.width;
  const h = radarCanvas.height;
  rCtx.clearRect(0, 0, w, h);
  rCtx.fillStyle = "#071620";
  rCtx.fillRect(0, 0, w, h);

  rCtx.fillStyle = "#1e293b";
  rCtx.fillRect(w / 2 - 8, 0, 16, h);
  rCtx.fillRect(0, h / 2 - 8, w, 16);

  vehicles.forEach((v) => {
    const rx = w / 2 + (v.mesh.position.x / 180) * w;
    const rz = h / 2 + (v.mesh.position.z / 180) * h;
    rCtx.fillStyle = v.isHeroBus ? "#10b981" : "#38bdf8";
    rCtx.beginPath();
    rCtx.arc(rx, rz, v.isHeroBus ? 4.5 : 3, 0, Math.PI * 2);
    rCtx.fill();
  });

  pedestrians.forEach((p) => {
    const px = w / 2 + (p.mesh.position.x / 180) * w;
    const pz = h / 2 + (p.mesh.position.z / 180) * h;
    rCtx.fillStyle = "#facc15";
    rCtx.beginPath();
    rCtx.arc(px, pz, 2.2, 0, Math.PI * 2);
    rCtx.fill();
  });
}

function updateTrafficAndPedestrians() {
  timer += 0.016;
  if (lightMode === "auto" && timer > 6) {
    timer = 0;
    nsGreen = !nsGreen;
  }

  let nsGo = false;
  let ewGo = false;
  let label = "BARCHASI QIZIL";

  if (lightMode === "ns" || (lightMode === "auto" && nsGreen)) {
    nsGo = true;
    label = "Shim-Jan YASHIL";
  } else if (lightMode === "ew" || (lightMode === "auto" && !nsGreen)) {
    ewGo = true;
    label = "Sharq-G'arb YASHIL";
  }

  document.getElementById("stat-light").textContent = label;

  nsLights.forEach((l) => {
    l.gBulb.material.emissiveIntensity = nsGo ? 1.5 : 0.1;
    l.rBulb.material.emissiveIntensity = nsGo ? 0.1 : 1.5;
  });
  ewLights.forEach((l) => {
    l.gBulb.material.emissiveIntensity = ewGo ? 1.5 : 0.1;
    l.rBulb.material.emissiveIntensity = ewGo ? 0.1 : 1.5;
  });

  // Transport harakati
  vehicles.forEach((v) => {
    let shouldStop = false;
    if (v.axis === "ns" && !nsGo) {
      if ((v.dir > 0 && v.mesh.position.z < -11.5 && v.mesh.position.z > -22) ||
          (v.dir < 0 && v.mesh.position.z > 11.5 && v.mesh.position.z < 22)) {
        shouldStop = true;
      }
    }
    if (v.axis === "ew" && !ewGo) {
      if ((v.dir > 0 && v.mesh.position.x < -11.5 && v.mesh.position.x > -22) ||
          (v.dir < 0 && v.mesh.position.x > 11.5 && v.mesh.position.x < 22)) {
        shouldStop = true;
      }
    }

    const targetSpeed = shouldStop ? 0 : v.maxSpeed;
    v.speed += (targetSpeed - v.speed) * 0.12;

    if (v.axis === "ns") {
      v.mesh.position.z += v.speed * v.dir;
      if (v.mesh.position.z > 90) v.mesh.position.z = -90;
      if (v.mesh.position.z < -90) v.mesh.position.z = 90;
    } else {
      v.mesh.position.x += v.speed * v.dir;
      if (v.mesh.position.x > 90) v.mesh.position.x = -90;
      if (v.mesh.position.x < -90) v.mesh.position.x = 90;
    }
  });

  // Piyodalar harakati (zebra o'tish joyida svetoforga amal qiladi)
  const ewCrossSafe = nsGo;
  const nsCrossSafe = ewGo;

  pedestrians.forEach((p) => {
    let canMove = true;

    if (p.alongX) {
      const nextX = p.mesh.position.x + p.speed * p.dir;
      if (!ewCrossSafe && Math.abs(nextX) > 8.4 && Math.abs(nextX) < 12.2 && Math.sign(p.dir) !== Math.sign(p.mesh.position.x)) {
        canMove = false;
      }
      if (canMove) {
        p.mesh.position.x = nextX;
        if (p.mesh.position.x > 65) p.mesh.position.x = -65;
        if (p.mesh.position.x < -65) p.mesh.position.x = 65;
      }
      p.mesh.rotation.y = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      const nextZ = p.mesh.position.z + p.speed * p.dir;
      if (!nsCrossSafe && Math.abs(nextZ) > 8.4 && Math.abs(nextZ) < 12.2 && Math.sign(p.dir) !== Math.sign(p.mesh.position.z)) {
        canMove = false;
      }
      if (canMove) {
        p.mesh.position.z = nextZ;
        if (p.mesh.position.z > 65) p.mesh.position.z = -65;
        if (p.mesh.position.z < -65) p.mesh.position.z = 65;
      }
      p.mesh.rotation.y = p.dir > 0 ? 0 : Math.PI;
    }

    if (canMove) {
      p.phase += 0.18;
      const swing = Math.sin(p.phase) * 0.55;
      p.legL.rotation.x = swing;
      p.legR.rotation.x = -swing;
    } else {
      p.legL.rotation.x = 0;
      p.legR.rotation.x = 0;
    }
  });
}

function updateCamera(t) {
  if (camMode === "drone") {
    const x = Math.sin(t * 0.25) * 44;
    const z = Math.cos(t * 0.25) * 44;
    const y = 28 + Math.sin(t * 0.6) * 3;
    camera.position.set(x, y, z);
    camera.lookAt(0, 2, 0);
    document.getElementById("stat-alt").textContent = `${y.toFixed(1)} m`;
  } else if (camMode === "cctv") {
    camera.position.set(14, 11, 14);
    camera.lookAt(-4, 1.5, -4);
    document.getElementById("stat-alt").textContent = "11.0 m";
  } else if (camMode === "bus" && heroBus) {
    const p = heroBus.mesh.position;
    camera.position.set(p.x + heroBus.dir * 2.5, 3.2, p.z);
    camera.lookAt(p.x + heroBus.dir * 22, 2.0, p.z);
    document.getElementById("stat-alt").textContent = "3.2 m";
  } else if (camMode === "free") {
    const speed = keys["ShiftLeft"] ? 0.9 : 0.45;
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const rgt = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    if (keys["KeyW"]) freePos.addScaledVector(fwd, speed);
    if (keys["KeyS"]) freePos.addScaledVector(fwd, -speed);
    if (keys["KeyD"]) freePos.addScaledVector(rgt, speed);
    if (keys["KeyA"]) freePos.addScaledVector(rgt, -speed);
    camera.position.copy(freePos);
    camera.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, "YXZ"));
    document.getElementById("stat-alt").textContent = `${freePos.y.toFixed(1)} m`;
  }
}

let simTime = 0;
function animate() {
  requestAnimationFrame(animate);
  simTime += 0.016;

  updateTrafficAndPedestrians();
  updateCamera(simTime);

  if (rainPoints.visible) {
    const arr = rainGeo.attributes.position.array;
    for (let i = 1; i < arr.length; i += 3) {
      arr[i] -= 1.2;
      if (arr[i] < 0) arr[i] = 60;
    }
    rainGeo.attributes.position.needsUpdate = true;
  }

  drawRadar();
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
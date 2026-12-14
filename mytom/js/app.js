const container = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc456);

const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.set(0, 1.35, 5.2);
camera.lookAt(0, 1.05, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.insertBefore(renderer.domElement, container.firstChild);

const ambient = new THREE.AmbientLight(0xffffff, 0.8);
const dirLight = new THREE.DirectionalLight(0xfff6d6, 0.85);
dirLight.position.set(-3, 5, 4);
scene.add(ambient, dirLight);

const { rooms, door, lampLight } = window.createRooms(scene);

// Материалы: тёмный матовый силуэт + белые сложные детали
const blackMat = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.88 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x222222 });

// --- ТОЧНЫЙ СКЕЛЕТ КОТЁНКА ТОМА ПО СЕТКЕ SKETCHFAB ---
const tom = new THREE.Group();
scene.add(tom);

// 1. Короткое пухлое туловище (груша)
const belly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), blackMat);
belly.scale.set(1.05, 1.05, 0.92);
belly.position.set(0, 0.56, 0);

const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.34, 20), blackMat);
chest.position.set(0, 0.82, 0);
tom.add(belly, chest);

// 2. Короткие ножки и ступни с 3 пальчиками (как на сетке)
[-0.17, 0.17].forEach((x, idx) => {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.24, 14), blackMat);
  leg.position.set(x, 0.22, 0);
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), blackMat);
  foot.scale.set(1.05, 0.55, 1.35);
  foot.position.set(x, 0.08, 0.08);
  tom.add(leg, foot);

  // 3 пальчика на ноге
  for (let t = -1; t <= 1; t++) {
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), blackMat);
    toe.position.set(x + t * 0.045, 0.06, 0.22);
    tom.add(toe);
  }
});

// 3. Ручки в стороны (A-pose как на референсе) с пальчиками
[-1, 1].forEach(side => {
  const armGroup = new THREE.Group();
  armGroup.position.set(side * 0.28, 0.86, 0);
  armGroup.rotation.z = side * -0.45; // слегка опущены из T-pose

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.36, 14), blackMat);
  arm.position.set(side * 0.18, 0, 0);
  arm.rotation.z = Math.PI / 2;

  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), blackMat);
  palm.scale.set(1.15, 0.7, 1.0);
  palm.position.set(side * 0.38, 0, 0);
  armGroup.add(arm, palm);

  // Пальчики на лапке
  for (let f = -1; f <= 1; f++) {
    const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.1, 8), blackMat);
    finger.position.set(side * 0.48, 0, f * 0.035);
    finger.rotation.z = Math.PI / 2;
    armGroup.add(finger);
  }
  tom.add(armGroup);
});

// 4. Хвост сзади
const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.48, 12), blackMat);
tail.position.set(0.24, 0.38, -0.25);
tail.rotation.set(-0.5, 0, -0.7);
tom.add(tail);

// --- 5. ОГРОМНАЯ ГОЛОВА КОТЁНКА ТОМА ---
const head = new THREE.Group();
head.position.set(0, 1.42, 0.02);
tom.add(head);

// Черепная коробка
const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.46, 26, 26), blackMat);
cranium.scale.set(1.06, 0.96, 0.96);
cranium.position.set(0, 0.08, -0.02);

// Широкие пухлые щёки (главная черта сетки baby Tom)
const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 22), blackMat);
cheekL.scale.set(1.25, 0.82, 1.05);
cheekL.position.set(-0.26, -0.14, 0.14);

const cheekR = cheekL.clone();
cheekR.position.x = 0.26;

// Подбородок
const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 18), blackMat);
jaw.scale.set(1.2, 0.65, 0.95);
jaw.position.set(0, -0.24, 0.18);

// Надбровные дуги (как на wireframe)
const browL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), blackMat);
browL.scale.set(1.3, 0.6, 0.8);
browL.position.set(-0.18, 0.22, 0.36);
browL.rotation.z = 0.15;

const browR = browL.clone();
browR.position.x = 0.18;
browR.rotation.z = -0.15;

head.add(cranium, cheekL, cheekR, jaw, browL, browR);

// Большие заострённые уши с ушными раковинами
[-0.4, 0.4].forEach((x, i) => {
  const ear = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 16), blackMat);
  ear.scale.set(1.05, 1.0, 0.55);
  ear.position.set(x, 0.44, -0.02);
  ear.rotation.z = i === 0 ? 0.52 : -0.52;
  head.add(ear);
});

// --- БЕЛЫЕ ЗАГЛУШКИ СЛОЖНЫХ ЧАСТЕЙ (ГЛАЗА, НОС, РОТ, АКСЕССУАРЫ) ---
// 1. Большие выразительные глаза (овальные, слегка раскосые)
const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), whiteMat);
leftEye.scale.set(1.15, 0.92, 0.45);
leftEye.position.set(-0.18, 0.06, 0.43);
leftEye.rotation.y = -0.18;

const rightEye = leftEye.clone();
rightEye.position.x = 0.18;
rightEye.rotation.y = 0.18;
head.add(leftEye, rightEye);

// 2. Треугольный носик и линия рта (белые заглушки мимики)
const nose = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.09, 3), whiteMat);
nose.rotation.x = Math.PI;
nose.position.set(0, -0.06, 0.51);

const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 8, 20, Math.PI), whiteMat);
mouth.rotation.z = Math.PI;
mouth.position.set(0, -0.14, 0.48);
head.add(nose, mouth);

// 3. Белый монокль
const monocle = new THREE.Group();
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.02, 10, 24), whiteMat);
ring.position.set(-0.18, 0.06, 0.47);
monocle.add(ring);
head.add(monocle);

// 4. Белый осьминог-шапка на голове
const hat = new THREE.Group();
const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 18), whiteMat);
dome.position.set(0, 0.62, 0.02);
hat.add(dome);
for (let i = 0; i < 4; i++) {
  const tent = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 10), whiteMat);
  const a = (i - 1.5) * 0.42;
  tent.position.set(Math.sin(a) * 0.2, 0.44, 0.2);
  tent.rotation.set(2.3, 0, a * 0.7);
  hat.add(tent);
}
head.add(hat);

// --- КНОПКИ ВЕРХНЕГО БАННЕРА ---
document.getElementById('btn-hat').onclick = (e) => {
  hat.visible = !hat.visible;
  e.target.classList.toggle('active', hat.visible);
};
document.getElementById('btn-mono').onclick = (e) => {
  monocle.visible = !monocle.visible;
  e.target.classList.toggle('active', monocle.visible);
};
let wire = false;
document.getElementById('btn-wire').onclick = (e) => {
  wire = !wire;
  blackMat.wireframe = whiteMat.wireframe = wire;
  e.target.classList.toggle('active', wire);
};

// --- ПЕРЕКЛЮЧЕНИЕ 4 КОМНАТ ---
let currentRoom = 'living';
let lightOn = true;
const bubble = document.getElementById('action-bubble');
const kitchenUI = document.getElementById('kitchen-ui');

document.querySelectorAll('.hud-btn[data-room]').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.hud-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    currentRoom = btn.dataset.room;
    Object.keys(rooms).forEach(k => rooms[k].visible = (k === currentRoom));

    document.querySelectorAll('.pct').forEach(p => p.classList.toggle('hidden', currentRoom === 'living'));
    kitchenUI.classList.toggle('hidden', currentRoom !== 'kitchen');

    tom.position.set(0, 0, 0);
    door.visible = false;

    if (currentRoom === 'living') {
      bubble.classList.remove('hidden');
      bubble.textContent = '🎮';
      bubble.style.left = '84px';
    } else if (currentRoom === 'kitchen') {
      bubble.classList.add('hidden');
      tom.position.set(0, 0.15, -0.35);
    } else if (currentRoom === 'bathroom') {
      bubble.classList.remove('hidden');
      bubble.textContent = '🚪';
      bubble.style.left = '240px';
      tom.position.set(0, 0.1, -0.1);
    } else if (currentRoom === 'bedroom') {
      bubble.classList.remove('hidden');
      bubble.textContent = '💡';
      bubble.style.left = '315px';
      tom.position.set(0, 0.25, -0.1);
    }
  };
});

bubble.onclick = () => {
  if (currentRoom === 'bathroom') {
    door.visible = !door.visible;
  } else if (currentRoom === 'bedroom') {
    lightOn = !lightOn;
    ambient.intensity = lightOn ? 0.8 : 0.15;
    dirLight.intensity = lightOn ? 0.85 : 0.05;
    lampLight.intensity = lightOn ? 1.5 : 0;
  }
};

let bounce = 0;
renderer.domElement.addEventListener('pointerdown', () => { bounce = 0.12; });

window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});

const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const t = clock.getElapsedTime();

  belly.scale.y = 1.05 + Math.sin(t * 2.5) * 0.025;
  tail.rotation.z = -0.7 + Math.sin(t * 3.0) * 0.15;

  if (bounce !== 0) {
    head.position.y += bounce;
    bounce -= 0.015;
    if (head.position.y <= 1.42) { head.position.y = 1.42; bounce = 0; }
  }
  renderer.render(scene, camera);
}
loop();
               

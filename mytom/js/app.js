const container = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc456);

const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.set(0, 1.55, 5.4);
camera.lookAt(0, 1.15, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.insertBefore(renderer.domElement, container.firstChild);

const ambient = new THREE.AmbientLight(0xffffff, 0.75);
const dirLight = new THREE.DirectionalLight(0xfff6d6, 0.85);
dirLight.position.set(-3, 5, 4);
scene.add(ambient, dirLight);

const { rooms, door, lampLight } = window.createRooms(scene);

// Материалы: чёрный силуэт + ярко-белые заглушки сложных деталей
const blackMat = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.85 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x222222 });

// Сборка 3D Тома
const tom = new THREE.Group();
scene.add(tom);

const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 20), blackMat);
torso.scale.set(0.95, 1.25, 0.85);
torso.position.y = 0.78;
tom.add(torso);

[-0.2, 0.2].forEach(x => {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.45, 12), blackMat);
  leg.position.set(x, 0.24, 0);
  tom.add(leg);
});

[-0.44, 0.44].forEach((x, i) => {
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.5, 12), blackMat);
  arm.position.set(x, 0.76, 0.05);
  arm.rotation.z = i === 0 ? 0.3 : -0.3;
  tom.add(arm);
});

const head = new THREE.Group();
head.position.set(0, 1.56, 0.05);
tom.add(head);

const skull = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 24), blackMat);
skull.scale.set(1.12, 0.94, 0.96);
head.add(skull);

[-0.42, 0.42].forEach((x, i) => {
  const ear = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 12), blackMat);
  ear.position.set(x, 0.48, 0);
  ear.rotation.z = i === 0 ? 0.35 : -0.35;
  head.add(ear);
});

// БЕЛЫЕ ЗАГЛУШКИ (сложные детали)
const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), whiteMat);
muzzle.scale.set(1.25, 0.75, 0.65);
muzzle.position.set(0, -0.14, 0.46);
head.add(muzzle);

const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), whiteMat);
leftEye.scale.set(1, 1.15, 0.55);
leftEye.position.set(-0.21, 0.08, 0.49);

const rightEye = leftEye.clone();
rightEye.position.x = 0.21;
head.add(leftEye, rightEye);

// Белый монокль-заглушка
const monocle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 10, 20), whiteMat);
monocle.position.set(-0.21, 0.08, 0.55);
head.add(monocle);

// Белый осьминог-заглушка на голове
const hat = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), whiteMat);
hat.position.set(0, 0.68, 0.02);
head.add(hat);

// Управление кнопками сверху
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

// Переключение 4 комнат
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

    // Показываем проценты над кнопками во всех комнатах кроме гостиной (как на скринах 2-4)
    document.querySelectorAll('.pct').forEach(p => p.classList.toggle('hidden', currentRoom === 'living'));
    kitchenUI.classList.toggle('hidden', currentRoom !== 'kitchen');

    // Позиция Тома и всплывающей кнопки под каждую комнату
    tom.position.set(0, 0, 0);
    door.visible = false;

    if (currentRoom === 'living') {
      bubble.classList.remove('hidden');
      bubble.textContent = '🎮';
      bubble.style.left = '84px';
    } else if (currentRoom === 'kitchen') {
      bubble.classList.add('hidden');
      tom.position.set(0, 0.15, -0.35); // сидит за столом
    } else if (currentRoom === 'bathroom') {
      bubble.classList.remove('hidden');
      bubble.textContent = '🚪';
      bubble.style.left = '240px';
      tom.position.set(0, 0.1, -0.1); // сидит на унитазе
    } else if (currentRoom === 'bedroom') {
      bubble.classList.remove('hidden');
      bubble.textContent = '💡';
      bubble.style.left = '315px';
      tom.position.set(0, 0.25, -0.1); // лежит в кровати
    }
  };
});

// Действие всплывающей кнопки (дверь в ванной / свет в спальне)
bubble.onclick = () => {
  if (currentRoom === 'bathroom') {
    door.visible = !door.visible; // закрывает/открывает зелёно-фиолетовую дверь
  } else if (currentRoom === 'bedroom') {
    lightOn = !lightOn;
    ambient.intensity = lightOn ? 0.75 : 0.15;
    dirLight.intensity = lightOn ? 0.85 : 0.05;
    lampLight.intensity = lightOn ? 1.5 : 0;
  }
};

// Тап по Тому (подпрыгивание)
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

  torso.scale.y = 1.25 + Math.sin(t * 2.5) * 0.025;
  if (bounce !== 0) {
    head.position.y += bounce;
    bounce -= 0.015;
    if (head.position.y <= 1.56) { head.position.y = 1.56; bounce = 0; }
  }
  renderer.render(scene, camera);
}
loop();
  

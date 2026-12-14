window.createRooms = function(scene) {
  const rooms = {
    living: new THREE.Group(),
    kitchen: new THREE.Group(),
    bathroom: new THREE.Group(),
    bedroom: new THREE.Group()
  };

  Object.values(rooms).forEach(g => { g.visible = false; scene.add(g); });
  rooms.living.visible = true;

  const mat = (c) => new THREE.MeshStandardMaterial({ color: c });

  // Общий пол и стены
  const addBox = (grp, w, h, d, c, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z); m.rotation.y = ry; grp.add(m); return m;
  };

  // 1. ГОСТИНАЯ (Скрин 1)
  addBox(rooms.living, 10, 0.1, 10, 0xc5a44d, 0, -0.05, 0); // пол
  addBox(rooms.living, 10, 7, 0.1, 0xa3cc52, 0, 3.5, -2.5); // стена
  addBox(rooms.living, 3.4, 0.04, 2.1, 0x8cd600, 0, 0.02, -0.2); // ковёр
  addBox(rooms.living, 1.1, 1.0, 0.08, 0xd99b26, 0.1, 2.75, -2.42); // картина
  addBox(rooms.living, 1.2, 1.1, 1.0, 0xe82c17, -1.35, 0.55, -1.25); // кресло
  addBox(rooms.living, 1.3, 1.1, 0.9, 0xf57c16, 1.35, 0.85, -1.35, -0.2); // ТВ
  addBox(rooms.living, 0.85, 0.8, 0.05, 0xa6cfd5, 1.25, 0.85, -0.9, -0.2); // экран ТВ

  // 2. КУХНЯ (Скрин 2)
  addBox(rooms.kitchen, 10, 7, 0.1, 0xa3cc52, 0, 3.5, -2.5);
  addBox(rooms.kitchen, 1.4, 3.2, 1.2, 0xf1c40f, -1.5, 1.6, -1.6); // жёлтый холодильник
  addBox(rooms.kitchen, 1.6, 1.8, 0.1, 0x9ce5ff, 0.8, 2.3, -2.42); // окно
  addBox(rooms.kitchen, 4.2, 0.9, 1.4, 0xf9ca24, 0, 0.45, 0.65); // жёлтый стол перед Томом

  // 3. ВАННАЯ (Скрин 3)
  addBox(rooms.bathroom, 10, 0.1, 10, 0xbbe535, 0, -0.05, 0); // зелёный пол
  addBox(rooms.bathroom, 10, 7, 0.1, 0x9b89b3, 0, 3.5, -2.5); // фиолетовая стена
  addBox(rooms.bathroom, 2.6, 0.05, 1.4, 0xa55eea, 0, 0.03, 0.9); // фиолетовый коврик
  addBox(rooms.bathroom, 0.85, 0.75, 0.9, 0xffffff, 0, 0.38, -0.1); // унитаз
  // Та самая зелёно-фиолетовая дверь/шторка перед Томом
  const door = new THREE.Group();
  addBox(door, 2.5, 2.2, 0.08, 0x8cd600, 0, 1.55, 0.55);
  addBox(door, 2.5, 0.65, 0.1, 0xa29bfe, 0, 1.55, 0.56);
  door.visible = false; // закрывается при нажатии на кнопку туалета
  rooms.bathroom.add(door);

  // 4. СПАЛЬНЯ (Скрин 4)
  addBox(rooms.bedroom, 10, 7, 0.1, 0xa3cc52, 0, 3.5, -2.5);
  addBox(rooms.bedroom, 1.1, 0.9, 0.08, 0x8e44ad, -0.2, 2.8, -2.42); // картина со звездой
  addBox(rooms.bedroom, 2.6, 1.4, 0.15, 0xb86b28, 0, 1.2, -0.8); // спинка кровати
  addBox(rooms.bedroom, 2.4, 0.75, 2.2, 0xe67e22, 0, 0.45, 0.45); // кровать и одеяло
  const lampLight = new THREE.PointLight(0xfff200, 1.5, 6);
  lampLight.position.set(1.5, 1.5, 0.2);
  rooms.bedroom.add(lampLight);
  addBox(rooms.bedroom, 0.55, 0.65, 0.55, 0xf6e58d, 1.45, 1.15, -0.2); // абажур лампы

  return { rooms, door, lampLight };
};

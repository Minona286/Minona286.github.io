const GameEngine = (() => {
  const { Engine, Render, Runner, World, Bodies, Body, Events, Mouse, MouseConstraint, Constraint, Composite } = Matter;

  const engine = Engine.create();
  const world = engine.world;
  const canvas = document.getElementById('game');
  const width = window.innerWidth;
  const height = window.innerHeight;

  const render = Render.create({
    canvas, engine,
    options: { width, height, wireframes: false, background: '#7ec0ee' }
  });

  Render.run(render);
  Runner.run(Runner.create(), engine);

  let score = 0;
  let currentLevelIdx = 0;
  let birdQueue = [];
  let activeBird = null;
  let sling = null;
  let isFired = false;
  let abilityUsed = false;
  let isKingPigMode = false;
  let isBirdFrenzy = false;

  const scoreEl = document.getElementById('score');
  const titleEl = document.getElementById('level-title');
  const slingPos = { x: Math.min(220, width * 0.18), y: height - 155 };

  const BIRD_TO_PIG = {
    red: 'red_pig',
    blues: 'blue_pig',
    chuck: 'yellow_pig',
    bomb: 'bomb_pig',
    matilda: 'egg_pig',
    hal: 'green_pig',
    terence: 'big_pig'
  };

  const ground = Bodies.rectangle(width / 2, height - 30, width * 2, 60, {
    isStatic: true, label: 'ground', render: { fillStyle: '#4a7c10' }
  });

  function getSpriteTexture(type, customSprite) {
    if (customSprite) return customSprite;
    if (isKingPigMode) {
      const pigKey = BIRD_TO_PIG[type] || 'red_pig';
      const frames = SpriteLoader.data.pigs[pigKey];
      if (frames && frames[0]) return frames[0];
    }
    const frames = SpriteLoader.data.birds[type];
    if (frames && frames[0]) return frames[0];
    return null;
  }

  function createProjectile(type, x, y, customObj = null) {
    const radius = type === 'terence' ? 28 : (type === 'blues' ? 15 : 21);
    const tex = getSpriteTexture(type, customObj ? customObj.spriteUrl : null);

    const body = Bodies.circle(x, y, radius, {
      density: type === 'terence' ? 0.012 : 0.0045,
      restitution: 0.45,
      label: 'projectile',
      render: tex ? {
        sprite: { texture: tex, xScale: 0.65, yScale: 0.65 }
      } : {
        fillStyle: isKingPigMode ? '#5cd65c' : '#d92626'
      }
    });
    body.birdType = customObj ? customObj.hybrid : type;
    body.isHybrid = !!customObj;
    return body;
  }

  function spawnNextBird(customObj = null) {
    const nextType = customObj ? customObj.hybrid : (isBirdFrenzy ? 'chuck' : birdQueue.shift());
    if (!nextType) return;

    isFired = false;
    abilityUsed = false;
    activeBird = createProjectile(nextType, slingPos.x, slingPos.y, customObj);
    sling = Constraint.create({
      pointA: slingPos,
      bodyB: activeBird,
      stiffness: 0.05,
      length: 1,
      render: { strokeStyle: '#3b1e08', lineWidth: 5 }
    });
    World.add(world, [activeBird, sling]);
  }

  function setCustomBird(hybridObj) {
    if (activeBird) World.remove(world, activeBird);
    if (sling) World.remove(world, sling);
    spawnNextBird(hybridObj);
  }

  // Активация способности в полёте по клику/тапу
  canvas.addEventListener('pointerdown', () => {
    if (!isFired || abilityUsed || !activeBird) return;
    abilityUsed = true;
    const t = activeBird.birdType;
    const pos = activeBird.position;
    const vel = activeBird.velocity;

    if (t === 'chuck' || t === 'missy_goldcrest') {
      SoundManager.play('boost');
      if (t === 'missy_goldcrest') {
        // В утечке Hatchery жёлто-чёрный гибрид исчезал с хлопком POOF
        explodeAt(pos.x, pos.y, 90);
        World.remove(world, activeBird);
      } else {
        Body.setVelocity(activeBird, { x: vel.x * 1.9, y: vel.y * 1.3 });
      }
    } else if (t === 'blues' || t === 'lady_grant') {
      SoundManager.play('split');
      [-14, 14].forEach(dy => {
        const clone = createProjectile(t, pos.x, pos.y + dy);
        World.add(world, clone);
        Body.setVelocity(clone, { x: vel.x, y: vel.y + dy * 0.25 });
      });
    } else if (t === 'bomb' || t === 'senor_redshark') {
      SoundManager.play('tnt');
      explodeAt(pos.x, pos.y, 175);
      World.remove(world, activeBird);
    } else if (t === 'matilda') {
      SoundManager.play('eggDrop');
      const egg = Bodies.circle(pos.x, pos.y + 24, 14, { density: 0.02, render: { fillStyle: '#fff' } });
      World.add(world, egg);
      Body.setVelocity(egg, { x: 0, y: 18 });
      Body.setVelocity(activeBird, { x: vel.x + 8, y: -14 });
    } else if (t === 'hal') {
      SoundManager.play('boomerang');
      Body.setVelocity(activeBird, { x: -Math.abs(vel.x) * 1.4, y: vel.y - 3 });
    }
  });

  const mouse = Mouse.create(render.canvas);
  const mouseConstraint = MouseConstraint.create(engine, {
    mouse, constraint: { stiffness: 0.2, render: { visible: false } }
  });

  Events.on(mouseConstraint, 'startdrag', (e) => {
    if (e.body === activeBird) SoundManager.play('stretch', 0.6);
  });

  Events.on(mouseConstraint, 'enddrag', (e) => {
    if (e.body === activeBird && !isFired) {
      isFired = true;
      SoundManager.play('shot', 0.8);
      setTimeout(() => {
        if (sling) sling.bodyB = null;
        setTimeout(() => {
          if (birdQueue.length > 0 || isBirdFrenzy) spawnNextBird();
        }, 1800);
      }, 25);
    }
  });

  // Отрисовка фона Poached Eggs (171720.png) и деревянной рогатки поверх Canvas
  Events.on(render, 'beforeRender', () => {
    const ctx = render.context;
    const bg = SpriteLoader.data.bg;
    if (bg) {
      // Небо (левый нижний угол 171720.png)
      ctx.drawImage(bg, 0, 415, 450, 235, 0, 0, width, height);
      // Солнце
      ctx.drawImage(bg, 470, 420, 260, 120, width * 0.42, height * 0.25, 260, 120);
      // Холмы
      ctx.drawImage(bg, 0, 145, 890, 65, 0, height - 160, width, 110);
    }
  });

  Events.on(render, 'afterRender', () => {
    const ctx = render.context;
    // Стойка рогатки
    ctx.fillStyle = '#5c3310';
    ctx.fillRect(slingPos.x - 6, slingPos.y, 12, height - 60 - slingPos.y);
    ctx.beginPath();
    ctx.arc(slingPos.x, slingPos.y, 14, 0, Math.PI);
    ctx.strokeStyle = '#3b1e08';
    ctx.lineWidth = 8;
    ctx.stroke();
  });

  Events.on(engine, 'collisionStart', (event) => {
    event.pairs.forEach(pair => {
      const speed = Math.hypot(
        pair.bodyA.velocity.x - pair.bodyB.velocity.x,
        pair.bodyA.velocity.y - pair.bodyB.velocity.y
      );
      if (speed > 3.8) {
        [pair.bodyA, pair.bodyB].forEach(b => {
          if (b.hp !== undefined) {
            b.hp -= speed * 1.6;
            if (b.hp <= 0) {
              if (b.isTNT) {
                SoundManager.play('tnt');
                explodeAt(b.position.x, b.position.y, 180);
              } else if (b.isTarget) {
                SoundManager.play('pigPop');
                score += 5000;
              } else {
                SoundManager.play('woodBreak', 0.5);
                score += 500;
              }
              scoreEl.innerText = score;
              World.remove(world, b);
            }
          }
        });
      }
    });
  });

  function buildLevelObjects(lvl) {
    const baseX = Math.max(width - 420, width * 0.62);
    const baseY = height - 60;
    const blkTex = SpriteLoader.data.blocks;

    lvl.blocks.forEach(item => {
      if (item.type.startsWith('pig_')) {
        const pigKey = item.type.replace('pig_', '');
        const pigTex = ASSETS.pigs[pigKey] || ASSETS.pigs.small;
        const pig = Bodies.circle(baseX + item.x, baseY + item.y, item.r || 22, {
          hp: pigKey === 'king' ? 45 : (pigKey === 'helmet' ? 32 : 16),
          label: 'target',
          render: { sprite: { texture: pigTex, xScale: 0.55, yScale: 0.55 } }
        });
        pig.isTarget = true;
        World.add(world, pig);
      } else {
        const isTNT = item.type === 'tnt';
        const isEgg = item.type === 'goldenEgg';
        const matHp = item.type.startsWith('stone') ? 60 : (item.type.startsWith('glass') ? 12 : 28);
        const tex = blkTex[item.type];

        const block = Bodies.rectangle(baseX + item.x, baseY + item.y, item.w, item.h, {
          hp: isTNT ? 8 : matHp,
          label: 'block',
          render: tex ? {
            sprite: { texture: tex, xScale: item.w / 100, yScale: item.h / 30 }
          } : {
            fillStyle: isTNT ? '#e63946' : (isEgg ? '#ffd700' : '#b5651d')
          }
        });
        block.isTNT = isTNT;
        block.isTarget = isEgg;
        World.add(world, block);
      }
    });
  }

  function applyApptivityMode(mode) {
    isKingPigMode = (mode === 'KING_PIG');
    isBirdFrenzy = (mode === 'BIRD_FRENZY');

    if (isKingPigMode && activeBird) {
      const tex = getSpriteTexture(activeBird.birdType);
      if (tex && activeBird.render.sprite) activeBird.render.sprite.texture = tex;
    }

    if (mode === 'MATERIAL_MIXUP') {
      const colors = ['#aaddff', '#b5651d', '#8d99ae'];
      Composite.allBodies(world).forEach(b => {
        if (b.label === 'block' && !b.isTNT) {
          b.hp = [12, 28, 60][Math.floor(Math.random() * 3)];
          if (!b.render.sprite) b.render.fillStyle = colors[Math.floor(Math.random() * 3)];
        }
      });
    }

    if (isBirdFrenzy && (!sling || !sling.bodyB)) spawnNextBird();
  }

  function explodeAt(x, y, radius) {
    Composite.allBodies(world).forEach(b => {
      if (b.isStatic) return;
      const dx = b.position.x - x;
      const dy = b.position.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        if (b.hp !== undefined && dist < radius * 0.75) {
          score += 500;
          scoreEl.innerText = score;
          World.remove(world, b);
        } else {
          Body.applyForce(b, b.position, { x: (dx / (dist || 1)) * 0.2, y: -0.2 });
        }
      }
    });
  }

  function spawnConceptEagle() {
    SoundManager.play('redFly', 0.9);
    const frames = SpriteLoader.data.birds.eagle || [];
    const eagle = Bodies.circle(80, 60, 44, {
      density: 0.06,
      render: frames[1] ? { sprite: { texture: frames[1], xScale: 0.65, yScale: 0.65 } } : { fillStyle: '#222' }
    });
    World.add(world, eagle);
    Body.setVelocity(eagle, { x: 28, y: 13 });
  }

  function loadLevel(idx) {
    currentLevelIdx = idx;
    resetLevel();
  }

  function resetLevel() {
    World.clear(world);
    Engine.clear(engine);
    score = 0;
    scoreEl.innerText = score;
    isKingPigMode = false;
    isBirdFrenzy = false;
    if (window.ApptivityToy) ApptivityToy.clearMode();

    const lvl = LevelsData[currentLevelIdx] || LevelsData[0];
    titleEl.innerText = lvl.name;
    birdQueue = [...lvl.birds];

    World.add(world, [ground, mouseConstraint]);
    spawnNextBird();
    buildLevelObjects(lvl);
  }

  return { resetLevel, loadLevel, spawnConceptEagle, applyApptivityMode, explodeAt, setCustomBird };
})();

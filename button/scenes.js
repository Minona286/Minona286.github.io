window.applyScene = function(step, btnMeta, actor, actorTop, actorSide, eyeIris, propLayer) {
  actor.style.width = '184px';
  actor.style.height = '196px';
  actor.style.transform = 'translate(0px, 0px)';
  actor.classList.remove('deformed');
  actorTop.style.background = step.darkDim ? '#9c1414' : btnMeta.top;
  actorSide.style.background = step.darkDim ? '#5c0808' : btnMeta.side;
  eyeIris.style.background = btnMeta.iris;
  propLayer.innerHTML = '';

  if (step.warmGlow) {
    propLayer.innerHTML = '<div style="width:240px;height:240px;border-radius:50%;background:radial-gradient(circle, rgba(245,166,35,0.22) 0%, transparent 70%);"></div>';
  }

  const s = step.scene;
  if (!s) return;

  if (s.startsWith('doorbell')) {
    actor.style.width = '104px'; actor.style.height = '112px'; actor.style.transform = 'translate(0px, -22px)';
    actorTop.style.background = '#e2e6ea'; actorSide.style.background = '#9aa3ab';
    const snow = s === 'doorbell_snow' ? '<div style="position:absolute;inset:0;background:radial-gradient(circle at 20% 30%, #fff 2px, transparent 3px), radial-gradient(circle at 80% 60%, #fff 3px, transparent 4px);opacity:0.7;"></div>' : '';
    propLayer.innerHTML = snow + '<div style="width:154px;height:215px;background:#6c7278;border-radius:20px;box-shadow:0 12px 0 #474c52;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:22px;"><div style="width:94px;height:24px;background:#d8dde2;border-radius:6px;margin-bottom:16px;"></div><div style="width:14px;height:14px;border-radius:50%;background:#3a3e42;"></div></div>';
  } else if (s.startsWith('elevator')) {
    actor.style.width = '114px'; actor.style.height = '122px'; actor.style.transform = 'translate(-56px, -36px)';
    actorTop.style.background = '#cfd5db'; actorSide.style.background = '#8e969e';
    const floorNum = (s.includes('5') || s.includes('lighter')) ? '5' : '';
    const lighter = s === 'elevator_lighter' ? '<div style="position:absolute;bottom:22%;right:14%;font-size:52px;transform:rotate(-35deg);">🔥</div>' : '';
    propLayer.innerHTML = '<div style="width:255px;height:235px;background:#484d52;border-radius:22px;position:relative;padding:20px;"><div style="position:absolute;top:26px;right:24px;width:82px;height:40px;background:#1d2124;border-radius:8px;color:#4cd137;font-weight:800;font-size:22px;display:flex;align-items:center;justify-content:center;">' + floorNum + '</div><div style="position:absolute;bottom:22px;right:28px;display:flex;flex-direction:column;gap:10px;"><div style="width:48px;height:48px;border-radius:50%;background:#636a70;display:flex;align-items:center;justify-content:center;color:#222;">▲</div><div style="width:48px;height:48px;border-radius:50%;background:#636a70;display:flex;align-items:center;justify-content:center;color:#222;">▼</div></div></div>' + lighter;
  } else if (s === 'remote') {
    actor.style.width = '92px'; actor.style.height = '98px'; actor.style.transform = 'translate(46px, -78px)';
    actorTop.style.background = '#d8dde2'; actorSide.style.background = '#979fa6';
    let dots = '<div style="width:32px;height:32px;border-radius:50%;background:#8c4a4a;"></div>';
    for (let k = 1; k < 8; k++) dots += '<div style="width:32px;height:32px;border-radius:50%;background:#7c838a;"></div>';
    propLayer.innerHTML = '<div style="width:225px;height:315px;background:#575c61;border-radius:26px;padding:26px;display:flex;flex-direction:column;justify-content:space-between;"><div style="display:flex;justify-content:space-between;"><div style="display:flex;flex-direction:column;gap:10px;"><div style="width:44px;height:44px;border-radius:50%;background:#7c838a;display:flex;align-items:center;justify-content:center;">▲</div><div style="width:44px;height:44px;border-radius:50%;background:#7c838a;display:flex;align-items:center;justify-content:center;">▼</div></div><div style="width:92px;height:92px;border-radius:18px;background:#b8bfc7;margin-top:98px;display:flex;align-items:center;justify-content:center;font-weight:900;color:#333;font-size:24px;">−</div></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">' + dots + '</div></div>';
  } else if (s.startsWith('alarm')) {
    actor.style.width = '164px'; actor.style.height = '112px';
    actorTop.style.background = '#c8cfd6'; actorSide.style.background = '#8c949c';
    const hand = s === 'alarm_hand' ? '<div style="position:absolute;right:-10px;top:38%;font-size:68px;">👊</div>' : '';
    propLayer.innerHTML = '<div style="width:225px;height:225px;border-radius:50%;background:#4f5459;border:6px solid #6b7278;position:relative;"><div style="position:absolute;top:12px;left:12px;width:44px;height:44px;border-radius:50%;background:#8d959e;"></div><div style="position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:50%;background:#8d959e;"></div></div>' + hand;
  } else if (s.startsWith('lamp')) {
    const isBroken = s === 'lamp_broken', isOn = s === 'lamp_on';
    actor.style.width = '126px'; actor.style.height = '134px';
    actor.style.transform = isBroken ? 'translate(26px, 0px) rotate(-14deg)' : 'translate(34px, 0px)';
    actorTop.style.background = isOn ? '#ffe066' : (isBroken ? '#99733d' : '#e69d35');
    actorSide.style.background = isBroken ? '#5c4321' : '#a86c19';
    propLayer.innerHTML = '<div style="width:225px;height:175px;background:' + (isBroken ? '#4d3c2b' : '#7d6246') + ';border-radius:22px;transform:' + (isBroken ? 'rotate(-14deg)' : 'none') + ';display:flex;align-items:center;padding-left:22px;"><div style="width:44px;height:44px;border-radius:50%;background:#4a3826;"></div></div>';
  } else if (s.startsWith('phone')) {
    actor.style.width = '88px'; actor.style.height = '94px'; actor.style.transform = 'translate(76px, -110px)';
    actorTop.style.background = '#2589ff'; actorSide.style.background = '#125bb5';
    const finger = s === 'phone_finger' ? '<div style="position:absolute;bottom:24%;right:16%;font-size:66px;">👆</div>' : '';
    let keys = '';
    for (let k = 0; k < 18; k++) keys += '<div style="height:28px;background:#4b5259;border-radius:6px;"></div>';
    propLayer.innerHTML = '<div style="width:265px;height:335px;background:#32383e;border-radius:26px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;"><div style="width:140px;height:46px;background:#4b5259;border-radius:12px;"></div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-top:20px;">' + keys + '</div><div style="width:120px;height:28px;background:#4b5259;border-radius:8px;margin:8px auto 0;"></div></div>' + finger;
  } else if (s === 'hazard') {
    propLayer.innerHTML = '<div style="width:245px;height:245px;border-radius:26px;background:repeating-linear-gradient(45deg,#ffd000,#ffd000 14px,#1c1c1c 14px,#1c1c1c 28px);padding:16px;display:flex;align-items:center;justify-content:center;"><div style="width:100%;height:100%;background:#7c8287;border-radius:16px;"></div></div>';
  } else if (s.startsWith('orbit_')) {
    const colors = ['#e61919', '#f5b82e', '#7c8287', '#8c9298', '#f0f2f5', '#b8bfc7', '#3b82f6'];
    const count = Number(s.replace('orbit_', ''));
    const list = colors.slice(0, count);
    propLayer.innerHTML = list.map((col, idx) => {
      const angle = Math.PI * 0.15 + (idx / Math.max(1, list.length - 1)) * Math.PI * 0.7;
      return '<div style="position:absolute;width:44px;height:44px;border-radius:50%;background:' + col + ';box-shadow:0 4px 0 rgba(0,0,0,0.4);transform:translate(' + (Math.cos(angle) * 118) + 'px, ' + (Math.sin(angle) * 112 + 12) + 'px);"></div>';
    }).join('');
  } else if (s.startsWith('windows')) {
    const rows = s === 'windows_big' ? 5 : 3;
    let html = '<div style="display:flex;flex-direction:column;gap:14px;margin-top:210px;">';
    for (let r = 0; r < rows; r++) {
      html += '<div style="display:flex;gap:16px;justify-content:center;">';
      for (let c = 0; c < 5; c++) html += '<div style="width:16px;height:16px;background:' + (r < rows - 1 ? '#d4af37' : '#2d2d2d') + ';border-radius:2px;"></div>';
      html += '</div>';
    }
    propLayer.innerHTML = html + '</div>';
  } else if (s === 'traffic') {
    actor.style.width = '112px'; actor.style.height = '120px'; actor.style.transform = 'translate(-56px, -24px)';
    propLayer.innerHTML = '<div style="width:265px;height:165px;background:#4f5459;border-radius:22px;padding:18px;display:flex;justify-content:space-between;align-items:center;"><div style="margin-top:95px;width:54px;height:36px;background:#363a3e;border-radius:8px;display:flex;align-items:center;justify-content:center;">▲</div><div style="display:flex;flex-direction:column;gap:10px;"><div style="width:22px;height:22px;border-radius:50%;background:#f5b82e;"></div><div style="width:22px;height:22px;border-radius:50%;background:#363a3e;"></div><div style="width:22px;height:22px;border-radius:50%;background:#363a3e;"></div></div></div>';
  } else if (s === 'ad_close') {
    actor.style.width = '54px'; actor.style.height = '58px'; actor.style.transform = 'translate(105px, -110px)';
    propLayer.innerHTML = '<div style="width:255px;height:215px;background:#e9edf0;border-radius:18px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;"><div style="width:100%;height:115px;background:#f59e0b;border-radius:12px;padding:14px;"><div style="width:48px;height:48px;border-radius:50%;background:#fde68a;"></div></div><div style="width:84px;height:28px;background:#3b82f6;border-radius:14px;"></div></div>';
  } else if (s === 'alarms_4') {
    const pos = [{x:-118,y:-45},{x:118,y:-45},{x:-118,y:45},{x:118,y:45}];
    propLayer.innerHTML = pos.map(p => '<div style="position:absolute;width:68px;height:68px;border-radius:50%;background:#5c6268;border:3px solid #7c8287;transform:translate(' + p.x + 'px,' + p.y + 'px);display:flex;align-items:center;justify-content:center;font-size:22px;">🕒</div>').join('');
  } else if (s.startsWith('floors_4')) {
      } else if (s.startsWith('floors_4')) {
    const lit = s.includes('lit') || s.includes('9');
    const items = [
      { x: -115, y: -52, l: '2▲', a: false },
      { x: 115, y: -52, l: (s.includes('9') ? '9' : '8') + '▼', a: lit },
      { x: -115, y: 45, l: '4▼', a: false },
      { x: 115, y: 45, l: '6▲', a: false }
    ];
    propLayer.innerHTML = items.map(it =>
      `<div style="position:absolute;width:66px;height:44px;border-radius:10px;
       background:${it.a ? '#c4a668' : '#4f5459'};
       color:${it.a ? '#1c1c1c' : '#d4af37'};
       font-weight:800;font-size:18px;display:flex;align-items:center;
       justify-content:center;transform:translate(${it.x}px,${it.y}px);">${it.l}</div>`
    ).join('');
  } else if (s.startsWith('fingers_')) {
    const count = Number(s.replace('fingers_', ''));
    const coords = [{ x: 0, y: 145 }, { x: -115, y: 125 }, { x: 115, y: 125 }].slice(0, count);
    propLayer.innerHTML = coords.map(p =>
      `<div style="position:absolute;font-size:64px;transform:translate(${p.x}px,${p.y}px);">👆</div>`
    ).join('');
  } else if (s.startsWith('items_')) {
    const n = Number(s.replace('items_', ''));
    let html = `<div style="position:absolute;transform:translate(0, 145px);width:54px;height:66px;
      background:#4f5459;border-radius:12px;display:flex;align-items:center;justify-content:center;">
      <div style="width:22px;height:36px;background:#cfd5db;border-radius:4px;"></div></div>`;
    if (n >= 2) {
      html += `<div style="position:absolute;transform:translate(-90px, 145px);width:54px;height:54px;
        background:#4f5459;border-radius:12px;display:flex;align-items:center;justify-content:center;">▲</div>`;
    }
    if (n >= 3) {
      html += `<div style="position:absolute;transform:translate(90px, 145px);width:54px;height:54px;
        background:#4f5459;border-radius:12px;display:flex;align-items:center;justify-content:center;
        color:#e53e3e;font-size:24px;">❤</div>`;
    }
    propLayer.innerHTML = html;
  } else if (s === 'bed_lamp_final') {
    propLayer.innerHTML = `<div style="position:absolute;transform:translate(0, 155px);width:86px;height:86px;
      border-radius:50%;background:radial-gradient(circle,#ffe066 35%,#9c7a24 70%,transparent 72%);
      display:flex;align-items:center;justify-content:center;">
      <div style="width:16px;height:16px;border-radius:50%;background:#5c4314;"></div></div>`;
  }
};

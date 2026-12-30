window.ZmajHud3D = (() => {
  const GL = window.ZmajGL3D;

  function drawAnalogDial(ctx, cx, cy, r, title, valText, ratio, opts = {}) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer brass bezel
    const bez = ctx.createLinearGradient(-r, -r, r, r);
    bez.addColorStop(0, '#e4be6d');
    bez.addColorStop(0.5, '#7d5a24');
    bez.addColorStop(1, '#d9a951');
    ctx.fillStyle = bez;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Dark vintage dial face
    ctx.fillStyle = opts.warn ? '#241314' : '#141920';
    ctx.beginPath();
    ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
    ctx.fill();

    // Red danger arc
    if (opts.redArc) {
      ctx.strokeStyle = '#d63939';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r - 8, opts.redArc[0], opts.redArc[1]);
      ctx.stroke();
    }

    // Tick marks (220 degree sweep from 135° to 405°)
    const startA = Math.PI * 0.75;
    const sweepA = Math.PI * 1.5;
    for (let i = 0; i <= 10; i++) {
      const a = startA + (i / 10) * sweepA;
      const major = i % 2 === 0;
      const r0 = r - 5;
      const r1 = r - (major ? 11 : 8.5);
      ctx.strokeStyle = major ? '#f2e4c9' : 'rgba(242,228,201,0.5)';
      ctx.lineWidth = major ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }

    // Dial label & digital-style engraved number
    ctx.fillStyle = '#d4a44c';
    ctx.font = `bold ${Math.max(7, r * 0.22)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(title, 0, -r * 0.26);

    ctx.fillStyle = opts.warn ? '#ff7c6e' : '#f7eedc';
    ctx.font = `bold ${Math.max(10, r * 0.34)}px Georgia, serif`;
    ctx.fillText(valText, 0, r * 0.44);

    // Brass needle
    const clamped = Math.max(0, Math.min(1, ratio));
    const needleA = startA + clamped * sweepA;
    ctx.strokeStyle = opts.needleColor || '#f2cd77';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-Math.cos(needleA) * 4, -Math.sin(needleA) * 4);
    ctx.lineTo(Math.cos(needleA) * (r - 9), Math.sin(needleA) * (r - 9));
    ctx.stroke();

    // Center brass cap
    ctx.fillStyle = '#d4a44c';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    // Subtle glass reflection glint
    ctx.fillStyle = 'rgba(255,250,240,0.09)';
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.25, r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBankHorizonDial(ctx, cx, cy, r, roll, pitch) {
    ctx.save();
    ctx.translate(cx, cy);

    // Brass bezel
    ctx.strokeStyle = '#c99842';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#121820';
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
    ctx.fill();

    // Inner miniature artificial horizon rotating with real 3D aircraft roll & pitch!
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
    ctx.clip();

    ctx.rotate(-roll);
    const pitchShift = pitch * (r * 1.15);
    // Sky half
    ctx.fillStyle = '#2d5f8a';
    ctx.fillRect(-r * 1.6, -r * 1.6 + pitchShift, r * 3.2, r * 1.6);
    // Ground half
    ctx.fillStyle = '#6a5238';
    ctx.fillRect(-r * 1.6, pitchShift, r * 3.2, r * 1.6);
    // Horizon line
    ctx.strokeStyle = '#f3e6cc';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r, pitchShift);
    ctx.lineTo(r, pitchShift);
    ctx.stroke();
    ctx.restore();

    // Fixed aircraft reference wings
    ctx.strokeStyle = '#f2cd77';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, 0); ctx.lineTo(-r * 0.16, 0); ctx.lineTo(0, 3); ctx.lineTo(r * 0.16, 0); ctx.lineTo(r * 0.56, 0);
    ctx.stroke();

    // Curved brass slip-ball tube at bottom (classic 1930s Libelle / Wendezeiger!)
    ctx.strokeStyle = '#8f6828';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -r * 0.12, r * 0.66, Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();

    const ballOffset = Math.max(-0.55, Math.min(0.55, -Math.sin(roll) * 0.55));
    const ballA = Math.PI * 0.5 + ballOffset * 1.15;
    const bx = Math.cos(ballA) * (r * 0.66);
    const by = -r * 0.12 + Math.sin(ballA) * (r * 0.66);
    ctx.fillStyle = '#f7eedc';
    ctx.beginPath();
    ctx.arc(bx, by, 3.3, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.fillStyle = '#d4a44c';
    ctx.font = `bold ${Math.max(7, r * 0.21)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('LIBELLE', 0, -r * 0.55);

    ctx.restore();
  }

  function drawCompass(ctx, cx, cy, w, h, yaw) {
    // yaw = 0 -> North (-Z); headingDeg = ((-yaw * 180/PI) % 360 + 360) % 360
    const hdgDeg = ((-yaw * 180) / Math.PI % 360 + 360) % 360;
    ctx.save();
    ctx.translate(cx, cy);

    // Brass casing
    ctx.fillStyle = '#8f6828';
    ctx.strokeStyle = '#e4be6d';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-w * 0.5 - 3, -h * 0.5 - 3, w + 6, h + 6);
    ctx.strokeRect(-w * 0.5 - 3, -h * 0.5 - 3, w + 6, h + 6);

    // Dark compass window
    ctx.fillStyle = '#121820';
    ctx.fillRect(-w * 0.5, -h * 0.5, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(-w * 0.5, -h * 0.5, w, h);
    ctx.clip();

    const cardinals = { 0: 'N', 90: 'O', 180: 'S', 270: 'W' };
    const pxPerDeg = w / 120;
    for (let d = -90; d <= 450; d += 15) {
      const rel = ((d - hdgDeg + 540) % 360) - 180;
      const sx = rel * pxPerDeg;
      if (Math.abs(sx) > w * 0.55) continue;
      const norm = ((d % 360) + 360) % 360;
      const isCard = cardinals[norm];
      ctx.strokeStyle = isCard ? '#f2e4c9' : 'rgba(242,228,201,0.45)';
      ctx.lineWidth = isCard ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(sx, -h * 0.5);
      ctx.lineTo(sx, -h * 0.5 + (isCard ? 6 : 3.5));
      ctx.stroke();
      if (isCard) {
        ctx.fillStyle = norm === 0 ? '#e85a64' : '#f2cd77';
        ctx.font = 'bold 10px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(cardinals[norm], sx, h * 0.22);
      }
    }
    ctx.restore();

    // Lubber line (center brass triangle)
    ctx.fillStyle = '#d63939';
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.5 + 1);
    ctx.lineTo(-4, -h * 0.5 - 5);
    ctx.lineTo(4, -h * 0.5 - 5);
    ctx.closePath();
    ctx.fill();

    // Heading readout
    ctx.fillStyle = '#f7eedc';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(hdgDeg).toString().padStart(3, '0')}°`, w * 0.5 - 4, h * 0.38);

    ctx.restore();
  }

  function drawCockpitDashboard(ctx, w, h, player, camMode, time) {
    const fullCockpit = camMode === 'cockpit';
    const compact = camMode === 'wide';

    if (!fullCockpit && !compact) {
      // In 3rd-person chase mode, draw only a sleek compact vintage gauge strip at bottom center!
      const barW = 300, barH = 38;
      const bx = w * 0.5 - barW * 0.5, by = h - 52;
      ctx.save();
      ctx.fillStyle = 'rgba(16, 24, 34, 0.8)';
      ctx.strokeStyle = 'rgba(212, 164, 76, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.fillRect(bx, by, barW, barH);
      ctx.strokeRect(bx, by, barW, barH);
      const kmh = Math.round(player.speed * 3.6);
      const alt = Math.round(player.pos[1] * 10 + 220);
      const hdg = Math.round((((-player.yaw * 180) / Math.PI) % 360 + 360) % 360);
      ctx.fillStyle = '#d4a44c';
      ctx.font = 'bold 9px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('FAHRT', bx + 55, by + 13);
      ctx.fillText('HÖHE', bx + 150, by + 13);
      ctx.fillText('KURS', bx + 245, by + 13);
      ctx.fillStyle = '#f7eedc';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(`${kmh} km/h`, bx + 55, by + 31);
      ctx.fillText(`${alt} m`, bx + 150, by + 31);
      ctx.fillText(`${hdg}°`, bx + 245, by + 31);
      ctx.restore();
      return;
    }

    const dashH = fullCockpit ? Math.min(148, Math.max(118, h * 0.175)) : 66;
    const topY = h - dashH;
    const cx = w * 0.5;

    ctx.save();

    if (fullCockpit) {
      // Subtle brass windscreen upper rim & wooden A-pillars framing the open cockpit
      ctx.strokeStyle = 'rgba(212, 164, 76, 0.36)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.24, topY - 18);
      ctx.lineTo(cx - w * 0.16, topY - h * 0.24);
      ctx.quadraticCurveTo(cx, topY - h * 0.31, cx + w * 0.16, topY - h * 0.24);
      ctx.lineTo(cx + w * 0.24, topY - 18);
      ctx.stroke();

      // Padded leather side cowling pillars curving down to dashboard
      const sideGrad = ctx.createLinearGradient(0, topY - 40, 0, h);
      sideGrad.addColorStop(0, '#3d2516');
      sideGrad.addColorStop(1, '#21130b');
      ctx.fillStyle = sideGrad;
      ctx.beginPath();
      ctx.moveTo(0, topY - 22);
      ctx.quadraticCurveTo(w * 0.14, topY + 16, w * 0.22, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, topY - 22);
      ctx.quadraticCurveTo(w * 0.86, topY + 16, w * 0.78, h);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }

    // Main Walnut Wooden Instrument Panel (Zmaj Fizir FN dashboard!)
    const woodGrad = ctx.createLinearGradient(0, topY, 0, h);
    woodGrad.addColorStop(0, '#4e3220');
    woodGrad.addColorStop(0.32, '#362114');
    woodGrad.addColorStop(1, '#1e120b');
    ctx.fillStyle = woodGrad;

    ctx.beginPath();
    ctx.moveTo(w * 0.11, h);
    ctx.lineTo(w * 0.17, topY + 26);
    ctx.quadraticCurveTo(w * 0.5, topY - 8, w * 0.83, topY + 26);
    ctx.lineTo(w * 0.89, h);
    ctx.closePath();
    ctx.fill();

    // Padded leather coaming lip & brass trim along top edge
    ctx.strokeStyle = '#1f120a';
    ctx.lineWidth = fullCockpit ? 11 : 7;
    ctx.beginPath();
    ctx.moveTo(w * 0.17, topY + 26);
    ctx.quadraticCurveTo(w * 0.5, topY - 8, w * 0.83, topY + 26);
    ctx.stroke();

    ctx.strokeStyle = '#d4a44c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.17, topY + 31);
    ctx.quadraticCurveTo(w * 0.5, topY - 3, w * 0.83, topY + 31);
    ctx.stroke();

    if (fullCockpit) {
      const r = Math.min(36, dashH * 0.27);
      const dialY = topY + dashH * 0.54;
      const spacing = Math.min(88, w * 0.075);

      // Compass centered at top crest of dashboard
      drawCompass(ctx, cx, topY + 16, Math.min(120, w * 0.14), 22, player.yaw);

      // 1. Fahrtmesser (km/h)
      const kmh = Math.round(player.speed * 3.6);
      const spdRatio = (player.speed * 3.6) / 290;
      drawAnalogDial(ctx, cx - spacing * 1.65, dialY, r, 'KM/H', String(kmh), spdRatio, {
        redArc: [Math.PI * 1.98, Math.PI * 2.25]
      });

      // 2. Höhenmesser (m)
      const altM = Math.round(player.pos[1] * 10 + 220);
      const altRatio = player.pos[1] / 245;
      drawAnalogDial(ctx, cx - spacing * 0.62, dialY, r, 'HÖHE M', String(altM), altRatio, {
        needleColor: '#8ad4ff'
      });

      // 3. Libelle / Künstlicher Horizont (center-left/right!)
      drawBankHorizonDial(ctx, cx + spacing * 0.44, dialY, r * 1.04, player.roll, player.pitch);

      // 4. Rumpf / Motor-Status dial + Warning Lamp!
      const hpRatio = Math.max(0, player.hp / player.maxHp);
      const damaged = hpRatio < 0.36;
      drawAnalogDial(ctx, cx + spacing * 1.52, dialY, r, 'RUMPF', `${Math.ceil(hpRatio * 100)}%`, hpRatio, {
        warn: damaged,
        redArc: [Math.PI * 0.75, Math.PI * 1.15],
        needleColor: damaged ? '#ff5c5c' : '#7ae59e'
      });

      // Vintage Brass Factory Nameplate beneath dials: ФАЈЗИР ФН · ЖМАЈ ЗЕМУН
      const plateW = 156, plateH = 18;
      ctx.fillStyle = '#8f6828';
      ctx.strokeStyle = '#e4be6d';
      ctx.lineWidth = 1;
      ctx.fillRect(cx - plateW * 0.5, h - 22, plateW, plateH);
      ctx.strokeRect(cx - plateW * 0.5, h - 22, plateW, plateH);
      ctx.fillStyle = '#161616';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('ФАЈЗИР ФН · ЖМАЈ ЗЕМУН', cx, h - 9);

      // Status indicator lamps beside nameplate (MG-Überladung & Gefahr!)
      if (player.overdriveTimer > 0) {
        ctx.fillStyle = Math.sin(time * 18) > 0 ? '#ffe17d' : '#d4882a';
        ctx.beginPath();
        ctx.arc(cx - plateW * 0.5 - 16, h - 13, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe17d';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('MG+', cx - plateW * 0.5 - 25, h - 10);
      }
      if (damaged) {
        ctx.fillStyle = Math.sin(time * 14) > 0 ? '#ff4646' : '#7a1818';
        ctx.beginPath();
        ctx.arc(cx + plateW * 0.5 + 16, h - 13, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff7a7a';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('ALARM', cx + plateW * 0.5 + 25, h - 10);
      }

      // Brass corner rivets on wood panel
      ctx.fillStyle = '#d4a44c';
      [cx - spacing * 2.3, cx - spacing * 1.15, cx + spacing * 0.95, cx + spacing * 2.25].forEach((rx) => {
        ctx.beginPath();
        ctx.arc(rx, dialY - r - 8, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Wide Cockpit View: sleek compact brass instrument bar along the bottom
      const kmh = Math.round(player.speed * 3.6);
      const altM = Math.round(player.pos[1] * 10 + 220);
      const hpPct = Math.ceil((player.hp / player.maxHp) * 100);
      const hdg = Math.round((((-player.yaw * 180) / Math.PI) % 360 + 360) % 360);

      ctx.fillStyle = 'rgba(16, 24, 34, 0.9)';
      ctx.strokeStyle = '#d4a44c';
      ctx.lineWidth = 1.5;
      ctx.fillRect(cx - 210, h - 48, 420, 36);
      ctx.strokeRect(cx - 210, h - 48, 420, 36);

      ctx.fillStyle = '#d4a44c';
      ctx.font = 'bold 9px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('FAHRT', cx - 150, h - 36);
      ctx.fillText('HÖHE', cx - 50, h - 36);
      ctx.fillText('KURS', cx + 50, h - 36);
      ctx.fillText('RUMPF', cx + 150, h - 36);

      ctx.fillStyle = '#f7eedc';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(`${kmh} km/h`, cx - 150, h - 20);
      ctx.fillText(`${altM} m`, cx - 50, h - 20);
      ctx.fillText(`${hdg}°`, cx + 50, h - 20);
      ctx.fillStyle = hpPct < 35 ? '#ff6b6b' : '#7ae59e';
      ctx.fillText(`${hpPct}%`, cx + 150, h - 20);
    }

    ctx.restore();
  }

  function drawWindscreenDamage(ctx, w, h, hpRatio, camMode) {
    if (camMode === 'chase' || hpRatio > 0.58) return;
    const severity = Math.min(1, (0.58 - hpRatio) / 0.5);
    ctx.save();
    const cx = w * 0.5, cy = h * 0.45;
    ctx.strokeStyle = `rgba(235, 245, 255, ${0.28 + severity * 0.34})`;
    ctx.lineWidth = 1.4;
    const cracks = [
      [[0, -70], [-35, -115], [-90, -145]],
      [[-35, -115], [10, -138]],
      [[0, -70], [48, -108], [98, -112]],
      [[0, -70], [-24, -18]],
      [[48, -108], [62, -52]]
    ];
    cracks.forEach((pts) => {
      ctx.beginPath();
      pts.forEach(([ox, oy], idx) => {
        if (idx === 0) ctx.moveTo(cx + ox, cy + oy);
        else ctx.lineTo(cx + ox, cy + oy);
      });
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawGunsight(ctx, gx, gy, hitMarkerTimer, overdrive) {
    ctx.save();
    ctx.translate(gx, gy);

    // Classic 1930s luminous brass ring sight
    ctx.strokeStyle = overdrive ? '#fff1a8' : '#f2cd77';
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();

    // Inner beads & crosshair ticks
    ctx.beginPath();
    ctx.moveTo(-31, 0); ctx.lineTo(-14, 0);
    ctx.moveTo(31, 0); ctx.lineTo(14, 0);
    ctx.moveTo(0, -31); ctx.lineTo(0, -14);
    ctx.moveTo(0, 31); ctx.lineTo(0, 14);
    ctx.stroke();

    // Glowing center bead
    ctx.fillStyle = '#ffdf82';
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Hitmarker flash X on successful hit!
    if (hitMarkerTimer > 0) {
      ctx.strokeStyle = '#ff6b4a';
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = Math.min(1, hitMarkerTimer * 5);
      const d = 8, o = 12;
      ctx.beginPath();
      ctx.moveTo(-o, -o); ctx.lineTo(-d, -d);
      ctx.moveTo(o, -o); ctx.lineTo(d, -d);
      ctx.moveTo(-o, o); ctx.lineTo(-d, d);
      ctx.moveTo(o, o); ctx.lineTo(d, d);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawRadar(ctx, w, h, player, enemies, pickups, camMode) {
    const rx = w - 78;
    const ry = camMode === 'cockpit' ? h - 205 : h - 80;
    const rad = 44;

    ctx.save();
    ctx.translate(rx, ry);

    // Brass bezel
    ctx.fillStyle = 'rgba(12, 20, 30, 0.82)';
    ctx.strokeStyle = 'rgba(212, 164, 76, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner range rings
    ctx.strokeStyle = 'rgba(212, 164, 76, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.52, 0, Math.PI * 2);
    ctx.stroke();

    // Player heading arrow at center pointing UP (heading-up tactical scope!)
    ctx.fillStyle = '#f2cd77';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(-4, 4);
    ctx.lineTo(0, 2);
    ctx.lineTo(4, 4);
    ctx.closePath();
    ctx.fill();

    // Rotate world offsets into player's local heading plane (forward = -Z, right = +X)
    const cy = Math.cos(player.yaw), sy = Math.sin(player.yaw);
    const radarRange = 420;
    const plotDot = (pos, color, size, diamond = false) => {
      const dx = pos[0] - player.pos[0];
      const dz = pos[2] - player.pos[2];
      // Forward vector is (-sy, -cy), Right vector is (cy, -sy)
      const localRight = dx * cy - dz * sy;
      const localFwd = -dx * sy - dz * cy;
      let px = (localRight / radarRange) * rad * 0.92;
      let py = -(localFwd / radarRange) * rad * 0.92;
      const d = Math.hypot(px, py);
      if (d > rad - 5) {
        px = (px / d) * (rad - 5);
        py = (py / d) * (rad - 5);
      }
      ctx.fillStyle = color;
      if (diamond) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(Math.PI * 0.25);
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    enemies.forEach((e) => {
      plotDot(e.pos, e.type === 'ace' ? '#ff5252' : '#ff964f', e.type === 'ace' ? 3.6 : 2.7, true);
    });
    pickups.forEach((p) => {
      plotDot(p.pos, '#6ee69b', 3.0, false);
    });

    ctx.fillStyle = '#d4a44c';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('RADAR', 0, rad + 12);

    ctx.restore();
  }

  function draw3DTargets(ctx, w, h, viewProj, player, enemies, floatingTexts) {
    const padX = 38;
    const padTop = 112;
    const padBot = (player.camMode === 'cockpit' ? 175 : 78);
    const cx = w * 0.5, cy = h * 0.5;

    // Project enemy planes & draw brass brackets, HP bars, lead pipper, and off-screen arrows!
    const usedLabels = [];
    for (const e of enemies) {
      const proj = GL.Mat4.projectToScreen(e.pos, viewProj, w, h);
      const dist = GL.Vec3.dist(e.pos, player.pos);

      const onScreen = proj.inFront && proj.x > 30 && proj.x < w - 30 && proj.y > 95 && proj.y < h - padBot + 10;

      if (onScreen) {
        const boxR = Math.max(14, Math.min(44, 2200 / Math.max(40, dist))) * (e.type === 'bomber' ? 1.25 : 1);
        const isLocked = e.inSight;
        const col = isLocked ? '#ffe082' : e.type === 'ace' ? '#ff6b6b' : '#f2e4c9';

        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = isLocked ? 2.1 : 1.3;
        ctx.globalAlpha = isLocked ? 0.95 : 0.72;
        const c = Math.min(9, boxR * 0.35);
        ctx.beginPath();
        ctx.moveTo(proj.x - boxR, proj.y - boxR + c); ctx.lineTo(proj.x - boxR, proj.y - boxR); ctx.lineTo(proj.x - boxR + c, proj.y - boxR);
        ctx.moveTo(proj.x + boxR - c, proj.y - boxR); ctx.lineTo(proj.x + boxR, proj.y - boxR); ctx.lineTo(proj.x + boxR, proj.y - boxR + c);
        ctx.moveTo(proj.x + boxR, proj.y + boxR - c); ctx.lineTo(proj.x + boxR, proj.y + boxR); ctx.lineTo(proj.x + boxR - c, proj.y + boxR);
        ctx.moveTo(proj.x - boxR + c, proj.y + boxR); ctx.lineTo(proj.x - boxR, proj.y + boxR); ctx.lineTo(proj.x - boxR, proj.y + boxR - c);
        ctx.stroke();

        // Mini HP bar & distance label
        ctx.fillStyle = 'rgba(12, 18, 26, 0.72)';
        ctx.fillRect(proj.x - boxR, proj.y - boxR - 9, boxR * 2, 4.5);
        ctx.fillStyle = e.type === 'ace' ? '#e63946' : '#e89b3c';
        ctx.fillRect(proj.x - boxR + 1, proj.y - boxR - 8, (boxR * 2 - 2) * Math.max(0, e.hp / e.maxHp), 2.8);

        const lblY = proj.y - boxR - 13;
        ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = col;
        ctx.strokeStyle = 'rgba(10,16,24,0.85)';
        ctx.lineWidth = 2.2;
        const lbl = `${e.spec.shortName} · ${Math.round(dist)}m`;
        ctx.strokeText(lbl, proj.x, lblY);
        ctx.fillText(lbl, proj.x, lblY);
        usedLabels.push({ x: proj.x, y: lblY });

        // Golden Lead Indicator circle (where to aim for twin Darne MG intercept!)
        if (isLocked && e.leadPos) {
          const lp = GL.Mat4.projectToScreen(e.leadPos, viewProj, w, h);
          if (lp.inFront) {
            ctx.strokeStyle = '#ffd166';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(lp.x, lp.y, 8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#ffd166';
            ctx.beginPath();
            ctx.arc(lp.x, lp.y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      } else {
        // Off-screen directional arrow chevron pointing toward enemy!
        let dx = proj.inFront ? proj.x - cx : cx - proj.x;
        let dy = proj.inFront ? proj.y - cy : cy - proj.y;
        if (!proj.inFront && Math.abs(dx) < 10) dx = Math.sin(stateTimeAngle(e)) * 200;
        const ang = Math.atan2(dy, dx);
        const marginX = 48;
        const marginTop = padTop + 18;
        const marginBot = h - padBot - 18;

        const vx = Math.cos(ang), vy = Math.sin(ang);
        const maxX = vx > 0 ? (w - marginX - cx) / (vx || 0.0001) : (marginX - cx) / (vx || 0.0001);
        const maxY = vy > 0 ? (marginBot - cy) / (vy || 0.0001) : (marginTop - cy) / (vy || 0.0001);
        const t = Math.min(Math.abs(maxX), Math.abs(maxY));
        let ax = cx + vx * t;
        let ay = cy + vy * t;

        // Avoid overlapping nearby off-screen arrows
        for (const u of usedLabels) {
          if (Math.hypot(ax - u.x, ay - u.y) < 48) {
            ay = Math.max(marginTop, Math.min(marginBot, ay + (ay >= cy ? 28 : -28)));
          }
        }
        usedLabels.push({ x: ax, y: ay });

        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.fillStyle = e.type === 'ace' ? '#ff5c5c' : '#f2cd77';
        ctx.strokeStyle = 'rgba(12, 18, 26, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-6, -7);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-6, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 10px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f7eedc';
        ctx.strokeStyle = 'rgba(10,16,24,0.88)';
        ctx.lineWidth = 3;
        const lbl = `${e.spec.shortName} ${Math.round(dist)}m`;
        const lx = clampLbl(ax - vx * 36, 65, w - 65);
        const ly = clampLbl(ay - vy * 18 + (vy > 0 ? -12 : 14), 106, h - padBot + 2);
        ctx.strokeText(lbl, lx, ly);
        ctx.fillText(lbl, lx, ly);
        ctx.restore();
      }
    }

    // Floating 3D-projected combat callouts
    for (const ft of floatingTexts) {
      const pr = GL.Mat4.projectToScreen(ft.pos, viewProj, w, h);
      if (!pr.inFront) continue;
      const ratio = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.8);
      ctx.font = ft.big ? 'bold 18px Georgia, serif' : 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(10, 15, 22, 0.9)';
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, pr.x, pr.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, pr.x, pr.y);
      ctx.restore();
    }
  }

  function clampLbl(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function stateTimeAngle(e) {
    return (e.phase || 1) * 2.1;
  }

  function drawFeedbackOverlays(ctx, w, h, player, damageFlash, dodgeFlash, time) {
    // Ground proximity warning (Bodennähe!)
    if (player && player.pos[1] < 26 && !player.isDead) {
      ctx.save();
      const pulse = 0.65 + 0.35 * Math.sin(time * 14);
      ctx.fillStyle = `rgba(214, 57, 57, ${pulse * 0.9})`;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ BODENNÄHE — HOCHZIEHEN! ⚠', w * 0.5, h * 0.68);
      ctx.restore();
    }

    // Damage directional arc around gunsight
    if (player && player.hitDirTimer > 0) {
      const alpha = Math.min(1, player.hitDirTimer * 1.8);
      const gx = w * 0.5, gy = h * 0.5;
      ctx.save();
      ctx.strokeStyle = `rgba(235, 58, 58, ${alpha})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(gx, gy, 76, player.hitDirAngle - 0.42, player.hitDirAngle + 0.42);
      ctx.stroke();
      ctx.restore();
    }

    // Damage red vignette
    if (damageFlash > 0) {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
      g.addColorStop(0, 'rgba(214, 45, 45, 0)');
      g.addColorStop(1, `rgba(214, 45, 45, ${damageFlash * 0.52})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // Barrel-roll dodge golden frame
    if (dodgeFlash > 0) {
      ctx.strokeStyle = `rgba(242, 205, 119, ${dodgeFlash * 0.65})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
    }
  }

  function drawAll(ctx, w, h, state) {
    ctx.clearRect(0, 0, w, h);
    if (state.mode === 'menu') return;

    const p = state.player;
    if (!p) return;

    drawWindscreenDamage(ctx, w, h, p.hp / p.maxHp, p.camMode);
    draw3DTargets(ctx, w, h, state.renderer.viewProj, p, state.enemies, state.floatingTexts);

    const gx = w * 0.5;
    const gy = p.camMode === 'chase' ? h * 0.45 : h * 0.5;
    drawGunsight(ctx, gx, gy, p.hitMarkerTimer, p.overdriveTimer > 0);
    drawCockpitDashboard(ctx, w, h, p, p.camMode, state.time);
    drawRadar(ctx, w, h, p, state.enemies, state.pickups, p.camMode);
    drawFeedbackOverlays(ctx, w, h, p, state.damageFlash, state.dodgeFlash, state.time);
  }

  return { drawAll };
})();

(() => {
  const CFG = window.ZMAJ3D_CONFIG;
  const Audio = window.Zmaj3DAudio;
  const GL = window.ZmajGL3D;
  const World3D = window.ZmajWorld3D;
  const Hud3D = window.ZmajHud3D;
  const { Vec3, Mat4 } = GL;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  // ===================== DOM ELEMENTS =====================
  const glCanvas = document.getElementById('gl-canvas');
  const hudCanvas = document.getElementById('hud-canvas');
  const hudCtx = hudCanvas.getContext('2d');

  const hud = document.getElementById('hud');
  const hudPlaneName = document.getElementById('hud-plane-name');
  const hudViewLabel = document.getElementById('hud-view-label');
  const hudHpText = document.getElementById('hud-hp-text');
  const hudHpBar = document.getElementById('hud-hp-bar');
  const hudRollBadge = document.getElementById('hud-roll-badge');
  const hudRollCd = document.getElementById('hud-roll-cd');
  const hudLoopBadge = document.getElementById('hud-loop-badge');
  const hudLoopCd = document.getElementById('hud-loop-cd');
  const hudWaveLabel = document.getElementById('hud-wave-label');
  const hudWaveTitle = document.getElementById('hud-wave-title');
  const hudRadioBox = document.getElementById('hud-radio-box');
  const hudRadioText = document.getElementById('hud-radio-text');
  const hudScore = document.getElementById('hud-score');
  const hudComboWrap = document.getElementById('hud-combo-wrap');
  const hudCombo = document.getElementById('hud-combo');
  const hudCityText = document.getElementById('hud-city-text');
  const hudCityBar = document.getElementById('hud-city-bar');
  const hudBossWrap = document.getElementById('hud-boss-wrap');
  const hudBossName = document.getElementById('hud-boss-name');
  const hudBossBar = document.getElementById('hud-boss-bar');
  const hudAnnouncement = document.getElementById('hud-announcement');
  const announceKicker = document.getElementById('announce-kicker');
  const announceTitle = document.getElementById('announce-title');
  const announceSub = document.getElementById('announce-sub');
  const hudControlsHint = document.getElementById('hud-controls-hint');

  const screenMenu = document.getElementById('screen-menu');
  const screenPause = document.getElementById('screen-pause');
  const screenGameover = document.getElementById('screen-gameover');
  const webglErrorEl = document.getElementById('webgl-error');

  const aircraftCardsEl = document.getElementById('aircraft-cards');
  const menuHighscoreEl = document.getElementById('menu-highscore');
  const btnStart = document.getElementById('btn-start');
  const btnControlMode = document.getElementById('btn-control-mode');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const btnInvertPitch = document.getElementById('btn-invert-pitch');
  const controlModeDesc = document.getElementById('control-mode-desc');
  const btnCam = document.getElementById('btn-cam');
  const btnMute = document.getElementById('btn-mute');
  const btnPause = document.getElementById('btn-pause');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseCam = document.getElementById('btn-pause-cam');
  const btnPauseSound = document.getElementById('btn-pause-sound');
  const btnPauseMenu = document.getElementById('btn-pause-menu');
  const btnRestart = document.getElementById('btn-restart');
  const btnGameoverMenu = document.getElementById('btn-gameover-menu');

  const reportKicker = document.getElementById('report-kicker');
  const reportTitle = document.getElementById('report-title');
  const reportRank = document.getElementById('report-rank');
  const repScore = document.getElementById('rep-score');
  const repWave = document.getElementById('rep-wave');
  const repKills = document.getElementById('rep-kills');
  const repCombo = document.getElementById('rep-combo');
  const reportSummary = document.getElementById('report-summary');
  const reportRecordBadge = document.getElementById('report-record-badge');

  // ===================== INIT WEBGL 3D RENDERER =====================
  const renderer = new GL.Renderer3D(glCanvas);
  if (!renderer.ok) {
    webglErrorEl.classList.remove('hidden');
    screenMenu.classList.add('hidden');
    return;
  }

  let W = 1280, H = 720, dpr = 1;
  function resizeCanvases() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    glCanvas.width = Math.floor(W * dpr);
    glCanvas.height = Math.floor(H * dpr);
    hudCanvas.width = Math.floor(W * dpr);
    hudCanvas.height = Math.floor(H * dpr);
    hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvases);
  resizeCanvases();

  function loadHighscore() {
    try { return parseInt(localStorage.getItem('zmaj_fizir_3d_highscore') || '0', 10) || 0; } catch (_) { return 0; }
  }
  function saveHighscore(val) {
    try { localStorage.setItem('zmaj_fizir_3d_highscore', String(val)); } catch (_) {}
  }

  // ===================== GAME STATE =====================
  const VIEW_MODES = ['cockpit', 'wide', 'chase'];
  const VIEW_LABELS = {
    cockpit: 'COCKPIT-SICHT [C]',
    wide: 'WEIT-COCKPIT [C]',
    chase: 'AUSSENANSICHT [C]'
  };
  const VIEW_SHORT = {
    cockpit: 'Cockpit',
    wide: 'Weit-Cockpit',
    chase: 'Außenansicht'
  };

  const state = {
    mode: 'menu',
    selectedAircraftIndex: 0,
    controlMode: 'keyboard', // 'keyboard' | 'mouse'
    invertPitch: false,
    camMode: 'cockpit',
    highscore: loadHighscore(),
    time: 0,
    propSpin: 0,
    renderer,
    world: World3D.buildAllWorld(renderer, CFG.AIRCRAFT[0]),

    player: null,
    enemies: [],
    bullets: [],
    bombs: [],
    pickups: [],
    particles: [],
    floatingTexts: [],

    wave: 1,
    waveDef: CFG.getWaveDef(1),
    waveQueue: [],
    spawnTimer: 0,
    waveCooldown: 0,
    waveClearedThisTick: false,

    score: 0,
    comboCount: 0,
    comboTimer: 0,
    maxCombo: 1,
    kills: 0,
    killsByType: { recon: 0, fighter: 0, bomber: 0, ace: 0 },
    rollDodges: 0,
    cityIntegrity: CFG.WORLD.initialCityIntegrity,
    radioTimer: 0,
    announceTimer: 0,
    playTime: 0,
    damageFlash: 0,
    dodgeFlash: 0,
    greenFlash: 0,
    deathTimer: 0,
    deathReason: 'player',
    lastDodgeAwardTime: -10,

    // Menu showcase hero plane
    menuPlane: {
      pos: [0, 74, -10],
      yaw: 0.4,
      pitch: 0.04,
      roll: 0.22
    }
  };

  // Input state
  const keys = new Set();
  let wantRollQueued = false;
  let wantLoopQueued = false;
  const mouse = { x: W * 0.5, y: H * 0.5, leftDown: false, active: false };

  // ===================== UI HELPERS =====================
  function renderAircraftCards() {
    aircraftCardsEl.innerHTML = '';
    CFG.AIRCRAFT.forEach((ac, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'aircraft-card' + (idx === state.selectedAircraftIndex ? ' selected' : '');
      const renderPips = (val) =>
        Array.from({ length: 5 }, (_, i) => `<span class="ac-pip${i < val ? ' filled' : ''}"></span>`).join('');

      card.innerHTML = `
        <div class="ac-header">
          <span class="ac-name">${ac.name}</span>
          <span class="ac-tag">${ac.tag}</span>
        </div>
        <div class="ac-desc">${ac.desc}</div>
        <div class="ac-stats">
          <div class="ac-stat-row"><span>Tempo</span><div class="ac-pips">${renderPips(ac.stats.speed)}</div></div>
          <div class="ac-stat-row"><span>Wendigkeit</span><div class="ac-pips">${renderPips(ac.stats.agility)}</div></div>
          <div class="ac-stat-row"><span>Panzerung</span><div class="ac-pips">${renderPips(ac.stats.armor)}</div></div>
          <div class="ac-stat-row"><span>Feuerkraft</span><div class="ac-pips">${renderPips(ac.stats.firepower)}</div></div>
        </div>
      `;
      card.addEventListener('click', () => {
        state.selectedAircraftIndex = idx;
        Audio.ensureContext();
        Audio.playUiClick();
        state.world.playerMeshes = World3D.rebuildPlayerMeshes(renderer, ac);
        renderAircraftCards();
      });
      aircraftCardsEl.appendChild(card);
    });
    menuHighscoreEl.textContent = `FLUGBUCH-REKORD: ${state.highscore.toLocaleString('de-DE')}`;
  }

  function updateSoundButtons() {
    const m = Audio.isMuted();
    btnMute.textContent = m ? '🔇' : '🔊';
    btnSoundToggle.textContent = m ? 'Sound: Aus' : 'Sound: An';
    btnSoundToggle.classList.toggle('active', !m);
    btnPauseSound.textContent = m ? 'Ton: Aus' : 'Ton: An';
  }

  function updateViewLabels() {
    hudViewLabel.textContent = VIEW_LABELS[state.camMode];
    btnPauseCam.textContent = `Kamera: ${VIEW_SHORT[state.camMode]}`;
  }

  function cycleCameraMode() {
    const idx = (VIEW_MODES.indexOf(state.camMode) + 1) % VIEW_MODES.length;
    state.camMode = VIEW_MODES[idx];
    if (state.player) state.player.camMode = state.camMode;
    updateViewLabels();
  }

  function setControlMode(mode) {
    state.controlMode = mode;
    if (mode === 'keyboard') {
      btnControlMode.textContent = 'Tastatur';
      controlModeDesc.innerHTML = 'Fliege direkt aus dem offenen Cockpit des <b>Zmaj Fizir FN</b> mit <b>WASD</b> / <b>Pfeiltasten</b>, <b>Leertaste</b> feuert.';
    } else {
      btnControlMode.textContent = 'Maus + Tastatur';
      controlModeDesc.innerHTML = 'Bewege die <b>Maus</b> wie einen Steuerknüppel, <b>Linksklick</b> feuert die MGs, <b>Rechtsklick</b> macht eine Fassrolle.';
    }
  }

  function showRadio(text, duration = 4.8) {
    hudRadioText.textContent = text;
    hudRadioBox.classList.add('flash');
    state.radioTimer = duration;
    Audio.playRadioBeep();
  }

  function showAnnouncement(kicker, title, sub, duration = 2.6) {
    announceKicker.textContent = kicker;
    announceTitle.textContent = title;
    announceSub.textContent = sub;
    hudAnnouncement.classList.remove('hidden');
    state.announceTimer = duration;
  }

  function addFloatingText(pos, text, color, big = false) {
    state.floatingTexts.push({
      pos: [pos[0], pos[1] + 5, pos[2]],
      text,
      color,
      big,
      life: big ? 1.35 : 1.0,
      maxLife: big ? 1.35 : 1.0
    });
  }

  // ===================== PLAYER CREATION & MANEUVERS =====================
  function createPlayer3D(spec) {
    return {
      spec,
      pos: [0, 66, 175],
      yaw: 0,          // facing North (-Z) straight across Sava-Danube toward Kalemegdan & Zemun!
      pitch: 0.01,
      roll: 0,
      speed: spec.cruiseSpeed,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      rollCooldown: 0,
      rolling: false,
      rollTimer: 0,
      rollProgress: 0,
      loopCooldown: 0,
      looping: false,
      loopTimer: 0,
      loopStartPos: [0, 66, 175],
      loopFwdHoriz: [0, 0, -1],
      loopRadius: 26,
      loopDrift: 34,
      loopYaw: 0,
      overdriveTimer: 0,
      fireCooldown: 0,
      muzzleFlashL: 0,
      muzzleFlashR: 0,
      leftGunNext: false,
      stickX: 0,
      stickY: 0,
      hitFlash: 0,
      hitMarkerTimer: 0,
      invulnTimer: 1.0,
      hitDirTimer: 0,
      hitDirAngle: 0,
      camMode: state.camMode,
      isDead: false
    };
  }

  function trigger3DRoll(p) {
    if (p.isDead || p.rolling || p.looping || p.rollCooldown > 0) return;
    p.rolling = true;
    p.rollTimer = p.spec.rollDuration;
    p.rollProgress = 0;
    p.rollCooldown = p.spec.rollCooldown;
    p.invulnTimer = Math.max(p.invulnTimer, p.spec.rollDuration + 0.12);
    p.speed = Math.min(p.spec.maxSpeed * 1.15, p.speed + 18);
    Audio.playManeuver();
  }

  function trigger3DLoop(p) {
    if (p.isDead || p.rolling || p.looping || p.loopCooldown > 0) return;
    const R = 26;
    const minAlt = 28;
    const maxAlt = CFG.WORLD.maxAltitude - R * 2 - 10;
    const startY = clamp(p.pos[1] < minAlt + R ? minAlt + R : p.pos[1], minAlt + R, maxAlt);
    p.looping = true;
    p.loopTimer = p.spec.loopDuration;
    p.loopStartPos = [p.pos[0], startY, p.pos[2]];
    const fwd = GL.getForwardVec(p.yaw, 0);
    p.loopFwdHoriz = Vec3.normalize([fwd[0], 0, fwd[2]]);
    p.loopRadius = R;
    p.loopDrift = 42;
    p.loopYaw = p.yaw;
    p.loopCooldown = p.spec.loopCooldown;
    p.invulnTimer = Math.max(p.invulnTimer, p.spec.loopDuration + 0.18);
    Audio.playManeuver();
  }

  // ===================== PARTICLES & EXPLOSIONS =====================
  function spawnExplosion3D(pos, large) {
    const count = large ? 24 : 14;
    for (let i = 0; i < count; i++) {
      const dir = Vec3.normalize([Math.random() - 0.5, Math.random() - 0.35, Math.random() - 0.5]);
      const spd = (large ? 18 : 10) + Math.random() * (large ? 34 : 20);
      const fire = i < count * 0.6;
      state.particles.push({
        pos: pos.slice(),
        vel: Vec3.scale(dir, spd),
        size: fire ? (large ? 3.8 + Math.random() * 3.4 : 2.2 + Math.random() * 2.0) : (large ? 5.5 + Math.random() * 4.5 : 3.6 + Math.random() * 2.8),
        grow: fire ? 4.5 : 6.2,
        color: fire ? (Math.random() < 0.5 ? [1.0, 0.78, 0.28] : [0.95, 0.36, 0.14]) : [0.18, 0.19, 0.22],
        alpha: fire ? 0.95 : 0.76,
        emissive: fire ? 0.85 : 0,
        gravity: fire ? 2 : -1.5,
        life: fire ? (large ? 0.42 + Math.random() * 0.24 : 0.3 + Math.random() * 0.18) : (large ? 1.1 + Math.random() * 0.6 : 0.7 + Math.random() * 0.4),
        maxLife: 1.2
      });
    }
  }

  // ===================== ENEMY SPAWNING & 3D AI =====================
  function createEnemy3D(type, waveNum, player) {
    const base = CFG.ENEMY_TYPES[type];
    const diffScale = 1 + Math.min(0.45, (waveNum - 1) * 0.06);

  // Spawn gracefully ahead/around player within visible engagement airspace!
    const spawnAhead = type === 'bomber' || state.enemies.length === 0;
    const ang = player.yaw + (spawnAhead ? (Math.random() - 0.5) * 0.9 : (Math.random() - 0.5) * 1.9);
    const dist = type === 'bomber' ? 195 + Math.random() * 45 : 145 + Math.random() * 65;
    const posX = clamp(player.pos[0] - Math.sin(ang) * dist, -320, 320);
    const posZ = clamp(player.pos[2] - Math.cos(ang) * dist, -320, 320);
    const posY = clamp(type === 'bomber' ? 86 + Math.random() * 28 : player.pos[1] + 6 + (Math.random() - 0.5) * 36, 48, 165);

    // Face roughly toward center / Belgrade
    const toCenterYaw = Math.atan2(posX, posZ);

    const maxHp = Math.round(base.maxHp * (type === 'ace' ? (1 + (waveNum - 4) * 0.11) : diffScale));
    const speed = base.speed * (1 + Math.min(0.24, (waveNum - 1) * 0.03));

    return {
      type,
      spec: base,
      pos: [posX, posY, posZ],
      vel: [0, 0, 0],
      yaw: toCenterYaw + (Math.random() - 0.5) * 0.8,
      pitch: 0,
      roll: 0,
      speed,
      hp: maxHp,
      maxHp,
      fireCooldown: 1.2 + Math.random() * 1.2,
      burstLeft: 0,
      burstTimer: 0,
      hitFlash: 0,
      phase: Math.random() * Math.PI * 2,
      evadeTimer: 0,
      smokeTimer: 0,
      bombsLeft: type === 'bomber' ? 2 : 0,
      bombTimer: 3.0 + Math.random() * 1.5,
      inSight: false,
      leadPos: [posX, posY, posZ],
      isDead: false
    };
  }

  function fireEnemyBullet3D(enemy, player, waveNum) {
    const fwd = Vec3.normalize(Vec3.sub(player.pos, enemy.pos));
    // Slight fair inaccuracy so player can dodge in 3D!
    const spread = enemy.type === 'ace' ? 0.065 : 0.085;
    const dir = Vec3.normalize([
      fwd[0] + (Math.random() - 0.5) * spread,
      fwd[1] + (Math.random() - 0.5) * spread,
      fwd[2] + (Math.random() - 0.5) * spread
    ]);
    const bPos = Vec3.add(enemy.pos, Vec3.scale(dir, 5.5));
    state.bullets.push({
      pos: bPos,
      vel: Vec3.scale(dir, enemy.spec.bulletSpeed),
      damage: enemy.spec.bulletDamage + Math.min(4, Math.floor((waveNum - 1) * 0.45)),
      isEnemy: true,
      life: 1.7
    });
    Audio.playEnemyMG();
  }

  function updateEnemy3D(e, dt, player) {
    if (e.hitFlash > 0) e.hitFlash -= dt;
    if (e.fireCooldown > 0) e.fireCooldown -= dt;
    if (e.burstTimer > 0) e.burstTimer -= dt;
    if (e.evadeTimer > 0) e.evadeTimer -= dt;
    e.phase += dt * 2.1;

    const toPlayer = Vec3.sub(player.pos, e.pos);
    const distToPlayer = Vec3.len(toPlayer);
    const toPlayerDir = Vec3.normalize(toPlayer);

    let desiredDir = [0, 0, -1];
    let targetSpeed = e.speed;

    // Soft airspace leash around Belgrade & Zemun so fights stay dramatic & close
    const distFromCenter = Math.hypot(e.pos[0], e.pos[2]);
    if (distFromCenter > 345) {
      desiredDir = Vec3.normalize([-e.pos[0] + (Math.random() - 0.5) * 30, 0, -e.pos[2] + (Math.random() - 0.5) * 30]);
    } else if (e.type === 'bomber') {
      // Bombers circle Belgrade / Zemun / Bežanija and drop bombs onto landmarks!
      const fwd = GL.getForwardVec(e.yaw, 0);
      desiredDir = Vec3.normalize([fwd[0], Math.sin(e.phase * 0.6) * 0.08, fwd[2]]);
      if (e.bombsLeft > 0) {
        e.bombTimer -= dt;
        if (e.bombTimer <= 0) {
          e.bombsLeft--;
          e.bombTimer = 3.2;
          state.bombs.push({
            pos: [e.pos[0], e.pos[1] - 2, e.pos[2]],
            vel: [e.vel[0] * 0.35, -6, e.vel[2] * 0.35],
            life: 5.0
          });
          showRadio('„Achtung! Bomber wirft Bomben auf Belgrad ab — abfangen!“', 3.4);
        }
      }
      // Gentle bank turn around the airspace
      if (distFromCenter > 145) {
        const turnToCenter = Vec3.normalize([-e.pos[0], 0, -e.pos[2]]);
        desiredDir = Vec3.normalize(Vec3.lerp(desiredDir, turnToCenter, 0.35));
      }
    } else {
      // Dogfight AI for Recon, Fighter, Ace!
      if (e.evadeTimer > 0) {
        // Sharp climbing/banking break turn when damaged
        const side = Math.sin(e.phase * 2.2) >= 0 ? 1 : -1;
        const fwd = GL.getForwardVec(e.yaw + side * 1.15, e.pitch + 0.25);
        desiredDir = fwd;
        targetSpeed = e.speed * 1.15;
      } else if (e.type === 'recon') {
        // Wide patrolling arcs that cross in front of the player
        const weave = Math.sin(e.phase) * 0.38;
        const fwd = GL.getForwardVec(e.yaw + weave * 0.45, Math.cos(e.phase * 0.7) * 0.16);
        desiredDir = Vec3.normalize(Vec3.lerp(fwd, toPlayerDir, distToPlayer < 140 ? 0.28 : 0.14));
      } else if (e.type === 'fighter') {
        // Aggressive pursuit with lateral jinking
        const right = GL.getRightVec(e.yaw);
        const jink = Vec3.scale(right, Math.sin(e.phase * 1.6) * 16);
        const targetPt = Vec3.add(player.pos, jink);
        desiredDir = Vec3.normalize(Vec3.sub(targetPt, e.pos));
        if (distToPlayer < 42) e.evadeTimer = 0.65;
      } else if (e.type === 'ace') {
        // Elite Ace: aggressive corkscrew pursuit!
        const right = GL.getRightVec(e.yaw);
        const weave = Vec3.add(Vec3.scale(right, Math.sin(e.phase * 1.9) * 22), [0, Math.cos(e.phase * 1.4) * 14, 0]);
        desiredDir = Vec3.normalize(Vec3.sub(Vec3.add(player.pos, weave), e.pos));
        targetSpeed = e.speed * (1 + 0.12 * Math.sin(e.phase));
      }
    }

    // Keep inside safe altitude ceiling & above ground
    const groundY = World3D.terrainHeight(e.pos[0], e.pos[2]) + 24;
    if (e.pos[1] < Math.max(32, groundY)) desiredDir[1] = Math.max(desiredDir[1], 0.45);
    if (e.pos[1] > CFG.WORLD.maxAltitude - 18) desiredDir[1] = Math.min(desiredDir[1], -0.4);
    desiredDir = Vec3.normalize(desiredDir);

    // Smoothly steer yaw, pitch & roll toward desiredDir
    const targetYaw = Math.atan2(-desiredDir[0], -desiredDir[2]);
    const targetPitch = clamp(Math.asin(clamp(desiredDir[1], -0.85, 0.85)), -0.62, 0.62);

    const yawDiff = normAngle(targetYaw - e.yaw);
    const maxTurn = e.spec.turnRate * dt;
    const yawStep = clamp(yawDiff, -maxTurn, maxTurn);
    e.yaw = normAngle(e.yaw + yawStep);
    e.pitch += (targetPitch - e.pitch) * Math.min(1, dt * 3.2);
    e.roll += (clamp(yawDiff * 1.4, -0.9, 0.9) - e.roll) * Math.min(1, dt * 4.0);

    const fwd = GL.getForwardVec(e.yaw, e.pitch);
    e.vel = Vec3.scale(fwd, targetSpeed);
    e.pos = Vec3.add(e.pos, Vec3.scale(e.vel, dt));
    e.pos[1] = clamp(e.pos[1], 20, CFG.WORLD.maxAltitude + 10);

    // Fire aimed MG bursts when roughly facing player in 3D!
    const curFwd = GL.getForwardVec(e.yaw, e.pitch);
    const alignment = Vec3.dot(curFwd, toPlayerDir);
    if (e.burstLeft > 0) {
      if (e.burstTimer <= 0) {
        fireEnemyBullet3D(e, player, state.wave);
        e.burstLeft--;
        e.burstTimer = 0.15;
      }
    } else if (e.fireCooldown <= 0 && distToPlayer < 195 && distToPlayer > 22 && alignment > 0.87 && !player.isDead) {
      e.burstLeft = e.spec.burstCount;
      e.burstTimer = 0;
      e.fireCooldown = e.spec.fireInterval * (0.85 + Math.random() * 0.3);
    }

    // Smoke trail when damaged
    e.smokeTimer -= dt;
    const hpRatio = e.hp / e.maxHp;
    if (e.smokeTimer <= 0 && (hpRatio < 0.55 || e.type === 'ace')) {
      e.smokeTimer = hpRatio < 0.35 ? 0.06 : 0.11;
      state.particles.push({
        pos: Vec3.sub(e.pos, Vec3.scale(curFwd, 4)),
        vel: Vec3.scale(e.vel, 0.2),
        size: hpRatio < 0.35 ? 2.6 : 1.7,
        grow: 3.2,
        color: e.type === 'ace' ? [0.12, 0.13, 0.16] : [0.28, 0.3, 0.34],
        alpha: 0.68,
        emissive: 0,
        gravity: -0.6,
        life: 0.65,
        maxLife: 0.65
      });
    }
  }

  // ===================== MISSION & WAVE CONTROL =====================
  function startNewGame() {
    Audio.ensureContext();
    const spec = CFG.AIRCRAFT[state.selectedAircraftIndex];
    state.world.playerMeshes = World3D.rebuildPlayerMeshes(renderer, spec);
    state.mode = 'playing';
    state.player = createPlayer3D(spec);
    state.enemies = [];
    state.bullets = [];
    state.bombs = [];
    state.pickups = [];
    state.particles = [];
    state.floatingTexts = [];

    state.wave = 1;
    state.score = 0;
    state.comboCount = 0;
    state.comboTimer = 0;
    state.maxCombo = 1;
    state.kills = 0;
    state.killsByType = { recon: 0, fighter: 0, bomber: 0, ace: 0 };
    state.rollDodges = 0;
    state.cityIntegrity = CFG.WORLD.initialCityIntegrity;
    state.playTime = 0;
    state.damageFlash = 0;
    state.dodgeFlash = 0;
    state.greenFlash = 0;
    state.deathTimer = 0;
    state.lastDodgeAwardTime = -10;

    hudPlaneName.textContent = spec.name.toUpperCase();
    updateViewLabels();
    hudControlsHint.classList.remove('dimmed');

    screenMenu.classList.add('hidden');
    screenPause.classList.add('hidden');
    screenGameover.classList.add('hidden');
    hud.classList.remove('hidden');
    hudBossWrap.classList.add('hidden');

    Audio.startEngine();
    startWave(1);
    updateHUD();
  }

  function startWave(waveNum) {
    state.wave = waveNum;
    const def = CFG.getWaveDef(waveNum);
    state.waveDef = def;
    state.waveQueue = def.spawns.slice();
    state.spawnTimer = 0.65;
    state.waveCooldown = 0;
    state.waveClearedThisTick = false;

    hudWaveLabel.textContent = `WELLE ${waveNum}`;
    hudWaveTitle.textContent = def.title;
    showAnnouncement(`3D-EINSATZ ÜBER BELGRAD · WELLE ${waveNum}`, def.title.toUpperCase(), def.subtitle, 2.6);
    showRadio(def.radio, 5.0);
  }

  function completeWave() {
    if (state.waveClearedThisTick) return;
    state.waveClearedThisTick = true;
    const waveBonus = 220 + state.wave * 55;
    state.score += waveBonus;
    const p = state.player;
    if (p && !p.isDead) {
      p.hp = Math.min(p.maxHp, p.hp + 18);
      state.cityIntegrity = Math.min(100, state.cityIntegrity + 8);
      const fwd = GL.getForwardVec(p.yaw, 0);
      const dropPos = Vec3.add(p.pos, Vec3.scale(fwd, 65));
      dropPos[1] = clamp(dropPos[1] + 6, 38, 140);
      const pickType = p.hp < p.maxHp * 0.72 ? 'repair' : (state.cityIntegrity < 72 ? 'city' : 'overdrive');
      state.pickups.push({ pos: dropPos, type: pickType, phase: Math.random() * 6, life: 18 });
      addFloatingText(p.pos, `WELLE GESICHERT +${waveBonus}`, '#f2cd77', true);
    }
    showAnnouncement('LUFTRAUM GESICHERT', `WELLE ${state.wave} GESICHERT`, `Reparatur-Bonus +${waveBonus} Punkte`, 2.4);
    showRadio('„Ausgezeichnet geflogen, Zmaj-01! Kiste voraus — bereit machen für die nächste Welle!“', 3.8);
    state.waveCooldown = 2.6;
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      screenPause.classList.remove('hidden');
      Audio.stopEngine();
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      screenPause.classList.add('hidden');
      Audio.ensureContext();
      Audio.startEngine();
    }
  }

  function returnToMenu() {
    state.mode = 'menu';
    screenPause.classList.add('hidden');
    screenGameover.classList.add('hidden');
    hud.classList.add('hidden');
    screenMenu.classList.remove('hidden');
    Audio.stopEngine();
    menuHighscoreEl.textContent = `FLUGBUCH-REKORD: ${state.highscore.toLocaleString('de-DE')}`;
  }

  function endMission(reason) {
    state.mode = 'gameover';
    Audio.stopEngine();
    hud.classList.add('hidden');
    screenGameover.classList.remove('hidden');

    const isNewRecord = state.score > state.highscore;
    if (isNewRecord) {
      state.highscore = state.score;
      saveHighscore(state.highscore);
    }

    if (reason === 'city') {
      reportKicker.textContent = 'EINSATZBERICHT · VERTEIDIGUNG GEBROCHEN';
      reportTitle.textContent = 'Belgrad & Zemun gefallen';
    } else {
      reportKicker.textContent = 'EINSATZBERICHT · FLUGBUCH BEŽANIJA';
      reportTitle.textContent = 'Zmaj Fizir über Belgrad abgeschossen';
    }
    reportRank.textContent = `DIENSTGRAD: ${CFG.getRank(state.score).toUpperCase()}`;
    repScore.textContent = state.score.toLocaleString('de-DE');
    repWave.textContent = String(state.wave);
    repKills.textContent = String(state.kills);
    repCombo.textContent = `x${state.maxCombo}`;
    reportSummary.textContent =
      `Ausweichrollen: ${state.rollDodges} · Belgrad-Integrität: ${Math.round(state.cityIntegrity)}% · ` +
      `Aufklärer: ${state.killsByType.recon} · Jäger: ${state.killsByType.fighter} · ` +
      `Bomber: ${state.killsByType.bomber} · Asse: ${state.killsByType.ace}`;
    reportRecordBadge.classList.toggle('hidden', !isNewRecord);
  }

  function destroyEnemy3D(e) {
    e.isDead = true;
    const large = e.type === 'bomber' || e.type === 'ace';
    spawnExplosion3D(e.pos, large);
    Audio.playExplosion(large);

    state.kills++;
    state.killsByType[e.type] = (state.killsByType[e.type] || 0) + 1;
    state.comboCount++;
    state.comboTimer = CFG.WORLD.comboWindow;
    const mult = Math.min(CFG.WORLD.maxComboMult, state.comboCount);
    if (mult > state.maxCombo) state.maxCombo = mult;

    let gained = e.spec.score * mult;
    let extra = false;
    if (e.type === 'bomber' && e.bombsLeft > 0) {
      gained += 160;
      state.cityIntegrity = Math.min(100, state.cityIntegrity + 7);
      extra = true;
    }
    state.score += gained;
    addFloatingText(e.pos, `+${gained}${mult > 1 ? ` (x${mult})` : ''}${extra ? ' · BELGRAD GERETTET!' : ''}`, '#ffe082', true);

    if (extra) {
      showRadio('„Bomber vor dem Ziel zerstört! Belgrad & Zemun sind geschützt!“', 3.6);
    } else if (e.type === 'ace') {
      showRadio('„Phänomenal, Zmaj-01! Das feindliche Ass stürzt brennend in die Save!“', 4.5);
      showAnnouncement('ASS BESIEGT', 'ROTER DOPPELDECKER ABGESCHOSSEN', `+${gained} Punkte für Belgrad!`, 2.3);
    }

    if (Math.random() < e.spec.dropChance && state.player) {
      let pickType = 'overdrive';
      if (state.player.hp < state.player.maxHp * 0.68) pickType = 'repair';
      else if (state.cityIntegrity < 75 && Math.random() < 0.5) pickType = 'city';
      else if (Math.random() < 0.45) pickType = 'repair';
      state.pickups.push({ pos: e.pos.slice(), type: pickType, phase: Math.random() * 6, life: 18 });
    }
  }

  function damagePlayer3D(dmg, hitFromPos) {
    const p = state.player;
    if (!p || p.isDead) return;
    p.hp -= dmg;
    p.hitFlash = 0.18;
    p.invulnTimer = Math.max(p.invulnTimer, 0.32);
    state.damageFlash = Math.min(1, state.damageFlash + 0.88);
    Audio.playPlayerHit();

    // Compute relative hit direction around cockpit gunsight!
    const M = Mat4.fromPose(p.pos, p.yaw, p.pitch, p.roll);
    const rel = Vec3.normalize(Vec3.sub(hitFromPos, p.pos));
    const rComp = Vec3.dot(rel, [M[0], M[1], M[2]]);
    const fComp = Vec3.dot(rel, [-M[8], -M[9], -M[10]]);
    p.hitDirAngle = Math.atan2(-fComp, rComp);
    p.hitDirTimer = 1.15;

    if (p.hp <= 0) {
      p.hp = 0;
      p.isDead = true;
      state.mode = 'dying';
      state.deathReason = 'player';
      state.deathTimer = 1.5;
      spawnExplosion3D(p.pos, true);
      Audio.playExplosion(true);
      showRadio('„Zmaj-01 schwer getroffen! Flug abgebrochen.“', 3.0);
    } else if (p.hp < p.maxHp * 0.36 && Math.random() < 0.35) {
      showRadio('„Starke Rauchentwicklung im Cockpit! Rumpf kritisch!“', 3.2);
    }
  }

  // ===================== PLAYER FLIGHT & FIRING =====================
  function firePlayer3DMG(p, M) {
    if (p.fireCooldown > 0 || p.isDead || p.looping) return;
    const overdrive = p.overdriveTimer > 0;
    p.fireCooldown = 1 / (p.spec.fireRate * (overdrive ? 1.5 : 1.0));

    const fwd = Vec3.normalize([-M[8], -M[9], -M[10]]);
    const right = Vec3.normalize([M[0], M[1], M[2]]);
    const up = Vec3.normalize([M[4], M[5], M[6]]);

    const side = p.leftGunNext ? -1 : 1;
    p.leftGunNext = !p.leftGunNext;
    if (side === -1) p.muzzleFlashL = 0.055;
    else p.muzzleFlashR = 0.055;

    const gunPos = Vec3.add(p.pos, Vec3.add(Vec3.scale(fwd, 3.2), Vec3.add(Vec3.scale(right, side * 0.26), Vec3.scale(up, 0.25))));

    // Subtle generous auto-aim magnetism if an enemy plane is close to the cockpit gunsight!
    let aimDir = fwd;
    let bestDot = Math.cos(p.spec.aimAssistAngle);
    let targetEnemy = null;
    for (const e of state.enemies) {
      if (e.isDead) continue;
      const d = Vec3.sub(e.pos, gunPos);
      const dist = Vec3.len(d);
      if (dist > 255 || dist < 5) continue;
      const dn = Vec3.scale(d, 1 / dist);
      const dot = Vec3.dot(fwd, dn);
      if (dot > bestDot) {
        bestDot = dot;
        targetEnemy = e;
      }
    }

    if (targetEnemy) {
      // Predict lead intercept point!
      const dist = Vec3.dist(targetEnemy.pos, gunPos);
      const tLead = dist / p.spec.bulletSpeed;
      const leadPt = Vec3.add(targetEnemy.pos, Vec3.scale(targetEnemy.vel, tLead * 0.92));
      aimDir = Vec3.normalize(Vec3.sub(leadPt, gunPos));
    } else {
      const spread = [
        (Math.random() - 0.5) * p.spec.spread,
        (Math.random() - 0.5) * p.spec.spread,
        (Math.random() - 0.5) * p.spec.spread
      ];
      aimDir = Vec3.normalize(Vec3.add(fwd, spread));
    }

    state.bullets.push({
      pos: gunPos,
      vel: Vec3.scale(aimDir, p.spec.bulletSpeed + p.speed * 0.35),
      damage: p.spec.bulletDamage * (overdrive ? 1.32 : 1.0),
      isEnemy: false,
      life: 1.15
    });
    Audio.playMG();
  }

  function updatePlayer3D(p, dt) {
    const spec = p.spec;
    if (p.rollCooldown > 0) p.rollCooldown = Math.max(0, p.rollCooldown - dt);
    if (p.loopCooldown > 0) p.loopCooldown = Math.max(0, p.loopCooldown - dt);
    if (p.overdriveTimer > 0) p.overdriveTimer = Math.max(0, p.overdriveTimer - dt);
    if (p.fireCooldown > 0) p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    if (p.muzzleFlashL > 0) p.muzzleFlashL -= dt;
    if (p.muzzleFlashR > 0) p.muzzleFlashR -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;
    if (p.hitMarkerTimer > 0) p.hitMarkerTimer -= dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hitDirTimer > 0) p.hitDirTimer -= dt;

    // Read controls
    let turnInput = 0; // -1 left, +1 right
    let pitchInput = 0; // +1 nose up, -1 nose down
    if (keys.has('KeyA') || keys.has('ArrowLeft')) turnInput -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) turnInput += 1;
    let rawPitch = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) rawPitch += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) rawPitch -= 1;
    pitchInput = state.invertPitch ? -rawPitch : rawPitch;

    // Optional Mouse Flight Stick mode
    if (state.controlMode === 'mouse' && mouse.active) {
      const nx = clamp((mouse.x - W * 0.5) / (W * 0.34), -1, 1);
      const ny = clamp((mouse.y - H * 0.5) / (H * 0.34), -1, 1);
      if (Math.abs(nx) > 0.08) turnInput = clamp(turnInput + nx, -1, 1);
      if (Math.abs(ny) > 0.08) pitchInput = clamp(pitchInput + (state.invertPitch ? ny : -ny), -1, 1);
    }

    p.stickX += (turnInput - p.stickX) * Math.min(1, dt * 8);
    p.stickY += (pitchInput - p.stickY) * Math.min(1, dt * 8);

    if (wantRollQueued) trigger3DRoll(p);
    if (wantLoopQueued) trigger3DLoop(p);
    wantRollQueued = false;
    wantLoopQueued = false;

    // --- 3D VERTICAL LOOPING (Full 360° loop-the-loop!) ---
    if (p.looping) {
      p.loopTimer -= dt;
      const total = spec.loopDuration;
      const t = clamp(1 - p.loopTimer / total, 0, 1);
      const a = t * Math.PI * 2;
      const R = p.loopRadius;
      const f = p.loopFwdHoriz;
      const drift = p.loopDrift * t;

      p.pos = [
        p.loopStartPos[0] + f[0] * (R * Math.sin(a) + drift),
        clamp(p.loopStartPos[1] + R * (1 - Math.cos(a)), 22, CFG.WORLD.maxAltitude - 4),
        p.loopStartPos[2] + f[2] * (R * Math.sin(a) + drift)
      ];
      p.pitch = a;
      p.roll = 0;
      p.speed = spec.cruiseSpeed * 1.18;

      if (p.loopTimer <= 0) {
        p.looping = false;
        p.pitch = 0.04;
        p.roll = 0;
        p.speed = spec.cruiseSpeed * 1.14;
      }
      return;
    }

    // --- 3D BARREL ROLL (360° corkscrew!) ---
    if (p.rolling) {
      p.rollTimer -= dt;
      p.rollProgress = clamp(1 - p.rollTimer / spec.rollDuration, 0, 1);
      const rollDir = turnInput > 0.1 ? -1 : 1;
      p.roll = rollDir * (p.rollProgress * Math.PI * 2);
      p.pitch += Math.sin(p.rollProgress * Math.PI * 2) * 0.02;
      p.speed = Math.max(p.speed, spec.cruiseSpeed * 1.15);
      if (p.rollTimer <= 0) {
        p.rolling = false;
        p.roll = 0;
      }
    } else {
      // --- STANDARD BIPLANE BANKED FLIGHT ---
      // Steering left (turnInput < 0) -> positive roll (left wing down, banks left) -> yaw increases -> forward turns LEFT (-X)!
      // Steering right (turnInput > 0) -> negative roll (right wing down, banks right) -> yaw decreases -> forward turns RIGHT (+X)!
      const targetRoll = -turnInput * 0.96;
      p.roll += (targetRoll - p.roll) * Math.min(1, dt * 5.2);
      // Coordinated bank-to-turn coupling (roll direction matches flight turn direction!)
      p.yaw = normAngle(p.yaw + Math.sin(p.roll) * spec.yawTurnFactor * dt);

      // Pitch control (climb / dive) with gentle level stabilization when neutral
      if (Math.abs(pitchInput) > 0.05) {
        p.pitch += pitchInput * spec.pitchRate * dt * 0.92;
        p.pitch = clamp(p.pitch, -0.82, 0.82);
      } else {
        // Gently level pitch toward horizon so flight stays joyful and controllable
        p.pitch += (0 - p.pitch) * Math.min(1, dt * 2.8);
      }
    }

    // Energy speed physics: diving builds speed, climbing trims speed, banking adds slight drag
    const diveBoost = Math.max(0, -Math.sin(p.pitch)) * 16;
    const climbDrag = Math.max(0, Math.sin(p.pitch)) * 8;
    const bankDrag = Math.abs(Math.sin(p.roll)) * 4;
    const targetSpeed = clamp(spec.cruiseSpeed + diveBoost - climbDrag - bankDrag, spec.cruiseSpeed * 0.8, spec.maxSpeed);
    p.speed += (targetSpeed - p.speed) * Math.min(1, dt * 2.8);

    // Move through 3D space!
    const fwd = GL.getForwardVec(p.yaw, p.pitch);
    p.pos = Vec3.add(p.pos, Vec3.scale(fwd, p.speed * dt));

    // Soft airspace boundary around Belgrade & Zemun so you never get lost in empty void
    const distCenter = Math.hypot(p.pos[0], p.pos[2]);
    if (distCenter > CFG.WORLD.mapRadius) {
      const backYaw = Math.atan2(p.pos[0], p.pos[2]);
      const diff = normAngle(backYaw - p.yaw);
      p.yaw = normAngle(p.yaw + clamp(diff, -1.5 * dt, 1.5 * dt));
      if (distCenter > CFG.WORLD.mapRadius + 45) {
        const pull = (distCenter - (CFG.WORLD.mapRadius + 45)) * 0.5;
        p.pos[0] -= (p.pos[0] / distCenter) * pull;
        p.pos[2] -= (p.pos[2] / distCenter) * pull;
      }
    }

    // Altitude ceiling & gentle ground-proximity protection (never insta-crash on prototype!)
    const groundLimit = Math.max(CFG.WORLD.minAltitude, World3D.terrainHeight(p.pos[0], p.pos[2]) + 11);
    if (p.pos[1] < groundLimit) {
      p.pos[1] = groundLimit;
      if (p.pitch < 0) p.pitch = Math.max(0.12, p.pitch * 0.3);
    } else if (p.pos[1] > CFG.WORLD.maxAltitude) {
      p.pos[1] = CFG.WORLD.maxAltitude;
      if (p.pitch > 0) p.pitch = Math.min(-0.1, p.pitch * 0.3);
    }
  }

  // ===================== MAIN UPDATE LOOP =====================
  function updateMenu(dt) {
    state.propSpin += dt * 28;
    const t = state.time * 0.22;

    // Scenic 3D orbit framing Kalemegdan Fortress, Sava Bridge, Zemun Gardoš Tower & golden sky!
    const camR = 152;
    const camPos = [Math.cos(t) * camR, 56 + Math.sin(t * 1.4) * 10, Math.sin(t) * camR + 42];
    const lookAt = [4, 34, -42];
    const view = Mat4.lookAt(camPos, lookAt, [0, 1, 0]);

    // Hero Zmaj Fizir FN banking gracefully right across the Belgrade sky!
    const mp = state.menuPlane;
    const pt = state.time * 0.5;
    mp.pos = [Math.cos(pt) * 58, 64 + Math.sin(pt * 2) * 7, -28 + Math.sin(pt) * 58];
    mp.yaw = -pt;
    mp.pitch = Math.sin(pt * 2) * 0.05;
    mp.roll = -0.34;

    state._menuView = view;
  }

  function buildCameraMatrices() {
    if (state.mode === 'menu') {
      return { view: state._menuView || Mat4.lookAt([130, 72, 110], [0, 22, -28], [0, 1, 0]), fov: 58 };
    }
    const p = state.player;
    if (!p) return { view: Mat4.lookAt([0, 74, 130], [0, 74, 0], [0, 1, 0]), fov: 68 };

    const M = Mat4.fromPose(p.pos, p.yaw, p.pitch, p.roll);
    const right = Vec3.normalize([M[0], M[1], M[2]]);
    const up = Vec3.normalize([M[4], M[5], M[6]]);
    const fwd = Vec3.normalize([-M[8], -M[9], -M[10]]);

    if (p.camMode === 'chase') {
      // 3rd-person chase camera floating behind the complete 3D Zmaj Fizir FN biplane
      const camRoll = p.rolling || p.looping ? p.roll : p.roll * 0.38;
      const Mcam = Mat4.fromPose(p.pos, p.yaw, p.pitch, camRoll);
      const upCam = Vec3.normalize([Mcam[4], Mcam[5], Mcam[6]]);
      const eye = Vec3.add(p.pos, Vec3.add(Vec3.scale(fwd, -13.5), Vec3.scale(up, 3.1)));
      const target = Vec3.add(p.pos, Vec3.scale(fwd, 32));
      return { view: Mat4.lookAt(eye, target, upCam), fov: 68 };
    }

    // Authentic Cockpit Camera!
    // Pilot eyes sit right inside the open cockpit looking through the windscreen & upper Doppeldecker wing!
    const eyeLocal = p.camMode === 'wide' ? [0, 0.72, -0.05] : [0, 0.56, 0.22];
    const eye = Vec3.add(
      p.pos,
      Vec3.add(Vec3.scale(right, eyeLocal[0]), Vec3.add(Vec3.scale(up, eyeLocal[1]), Vec3.scale(fwd, -eyeLocal[2])))
    );
    const target = Vec3.add(eye, Vec3.scale(fwd, 60));
    const fov = p.camMode === 'wide' ? 74 : 70;
    return { view: Mat4.lookAt(eye, target, up), fov };
  }

  function updateGameplay(dt) {
    const p = state.player;
    state.playTime += dt;
    state.propSpin += dt * (28 + (p.speed / p.spec.maxSpeed) * 46);

    if (state.playTime > 9) hudControlsHint.classList.add('dimmed');

    state.damageFlash = Math.max(0, state.damageFlash - dt * 2.3);
    state.dodgeFlash = Math.max(0, state.dodgeFlash - dt * 2.6);
    state.greenFlash = Math.max(0, state.greenFlash - dt * 2.2);
    if (state.radioTimer > 0) {
      state.radioTimer -= dt;
      if (state.radioTimer <= 0) hudRadioBox.classList.remove('flash');
    }
    if (state.announceTimer > 0) {
      state.announceTimer -= dt;
      if (state.announceTimer <= 0) hudAnnouncement.classList.add('hidden');
    }
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.comboCount = 0;
    }

    if (state.mode === 'playing' && !p.isDead) {
      updatePlayer3D(p, dt);
      const M = Mat4.fromPose(p.pos, p.yaw, p.pitch, p.roll);
      const firing = keys.has('Space') || keys.has('KeyJ') || (state.controlMode === 'mouse' && mouse.leftDown);
      if (firing) firePlayer3DMG(p, M);

      const speedRatio = clamp(p.speed / (p.spec.maxSpeed * 1.1), 0.2, 1.35);
      Audio.updateEngine(speedRatio, p.pitch > 0.15, p.hp < p.maxHp * 0.35, p.rolling || p.looping);
    } else if (state.mode === 'dying') {
      state.deathTimer -= dt;
      p.pos[1] = Math.max(6, p.pos[1] - 38 * dt);
      p.pitch = Math.max(-1.1, p.pitch - 0.8 * dt);
      p.roll += 2.2 * dt;
      if (Math.random() < 0.45) {
        state.particles.push({
          pos: p.pos.slice(),
          vel: [0, 5, 0],
          size: 4.2,
          grow: 4.5,
          color: [0.16, 0.17, 0.2],
          alpha: 0.8,
          emissive: 0,
          gravity: -2,
          life: 0.9,
          maxLife: 0.9
        });
      }
      if (state.deathTimer <= 0) {
        endMission(state.deathReason);
        return;
      }
    }

    // --- WAVE SPAWNING ---
    if (state.mode === 'playing') {
      if (state.waveCooldown > 0) {
        state.waveCooldown -= dt;
        if (state.waveCooldown <= 0) startWave(state.wave + 1);
      } else if (state.waveQueue.length > 0) {
        state.spawnTimer -= dt;
        if (state.spawnTimer <= 0) {
          const nextType = state.waveQueue.shift();
          const enemy = createEnemy3D(nextType, state.wave, p);
          state.enemies.push(enemy);
          if (nextType === 'bomber') showRadio('„Achtung! Sturzkampfbomber über Belgrad gesichtet!“', 3.3);
          else if (nextType === 'ace') showRadio('„Achtung Zmaj-01! Das feindliche Ass ist im Luftraum!“', 3.8);
          state.spawnTimer = state.waveDef.spawnInterval * (0.85 + Math.random() * 0.3);
        }
      } else if (state.enemies.length === 0 && state.waveCooldown <= 0) {
        completeWave();
      }
    }

    // --- ENEMIES UPDATE & GUNSIGHT LOCK ---
    const playerFwd = GL.getForwardVec(p.yaw, p.pitch);
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      updateEnemy3D(e, dt, p);
      if (e.isDead) {
        state.enemies.splice(i, 1);
        continue;
      }
      // Check if inside forward gunsight cone & compute 3D Lead Indicator point!
      const toE = Vec3.sub(e.pos, p.pos);
      const dist = Vec3.len(toE);
      const dot = Vec3.dot(playerFwd, Vec3.normalize(toE));
      e.inSight = !p.isDead && dist < 265 && dot > Math.cos(0.22);
      const tLead = clamp(dist / p.spec.bulletSpeed, 0.05, 1.1);
      e.leadPos = Vec3.add(e.pos, Vec3.scale(e.vel, tLead * 0.9));
    }

    // --- 3D BULLETS & COLLISIONS ---
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.pos = Vec3.add(b.pos, Vec3.scale(b.vel, dt));
      b.life -= dt;
      if (b.life <= 0 || b.pos[1] < 1 || b.pos[1] > 290) {
        state.bullets.splice(i, 1);
        continue;
      }

      if (!b.isEnemy) {
        let hit = false;
        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const e = state.enemies[j];
          const dist = Vec3.dist(b.pos, e.pos);
          if (dist < e.spec.radius * 1.45) {
            hit = true;
            e.hp -= b.damage;
            e.hitFlash = 0.1;
            p.hitMarkerTimer = 0.22;
            state.particles.push({
              pos: b.pos.slice(),
              vel: [(Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18],
              size: 2.2,
              grow: 0,
              color: [1.0, 0.88, 0.45],
              alpha: 1,
              emissive: 0.9,
              gravity: 0,
              life: 0.22,
              maxLife: 0.22
            });
            Audio.playHit();
            if (e.hp <= 0) destroyEnemy3D(e);
            else if (e.type !== 'bomber' && Math.random() < 0.3) e.evadeTimer = 0.8;
            break;
          }
        }
        if (hit) state.bullets.splice(i, 1);
      } else if (!p.isDead) {
        const dist = Vec3.dist(b.pos, p.pos);
        if (dist < 4.5) {
          state.bullets.splice(i, 1);
          if (p.invulnTimer > 0) {
            if ((p.rolling || p.looping) && state.playTime - state.lastDodgeAwardTime > 0.4) {
              state.lastDodgeAwardTime = state.playTime;
              state.rollDodges++;
              state.score += 60;
              state.dodgeFlash = 1.0;
              addFloatingText(p.pos, 'AUSGEWICHEN! +60', '#f2cd77', false);
              Audio.playDodge();
            }
          } else {
            damagePlayer3D(b.damage, b.pos);
          }
        }
      }
    }

    // --- 3D ENEMY BOMBS vs BELGRADE & ZEMUN ---
    for (let i = state.bombs.length - 1; i >= 0; i--) {
      const bomb = state.bombs[i];
      bomb.vel[1] -= 58 * dt;
      bomb.pos = Vec3.add(bomb.pos, Vec3.scale(bomb.vel, dt));
      const gY = Math.max(2.2, World3D.terrainHeight(bomb.pos[0], bomb.pos[2]));
      if (bomb.pos[1] <= gY || bomb.life <= 0) {
        state.bombs.splice(i, 1);
        spawnExplosion3D([bomb.pos[0], gY + 3, bomb.pos[2]], true);
        Audio.playExplosion(true);
        if (state.mode === 'playing') {
          state.cityIntegrity = Math.max(0, state.cityIntegrity - CFG.WORLD.bombCityDamage);
          addFloatingText([bomb.pos[0], gY + 12, bomb.pos[2]], `BOMBENTREFFER! -${CFG.WORLD.bombCityDamage}%`, '#ff6b5a', true);
          showRadio('„Bombentreffer in Belgrad/Zemun! Verteidigung sinkt — Bomber abschießen!“', 3.8);
          if (state.cityIntegrity <= 0) {
            state.deathReason = 'city';
            p.isDead = true;
            state.mode = 'dying';
            state.deathTimer = 1.2;
            spawnExplosion3D(p.pos, true);
          }
        }
      }
    }

    // --- 3D SUPPLY PARACHUTES ---
    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const pk = state.pickups[i];
      pk.phase += dt * 2.2;
      pk.pos[0] += Math.sin(pk.phase) * 1.6 * dt;
      pk.pos[1] -= 2.2 * dt;
      const gY = Math.max(4, World3D.terrainHeight(pk.pos[0], pk.pos[2]) + 6);
      if (pk.pos[1] < gY) pk.pos[1] = gY;
      pk.life -= dt;
      if (pk.life <= 0) {
        state.pickups.splice(i, 1);
        continue;
      }
      if (!p.isDead && Vec3.dist(pk.pos, p.pos) < 17) {
        state.pickups.splice(i, 1);
        Audio.playPickup();
        state.greenFlash = 0.85;
        if (pk.type === 'repair') {
          const h = Math.min(p.maxHp - p.hp, 38);
          p.hp += h;
          addFloatingText(p.pos, `+${Math.round(h)} REPARATUR`, '#7ae59e', true);
          showRadio('„Feldreparatur geborgen! Rumpf wieder einsatzbereit.“', 2.8);
        } else if (pk.type === 'overdrive') {
          p.overdriveTimer = p.spec.firepowerDuration;
          addFloatingText(p.pos, 'MG-ÜBERLADUNG!', '#ffe082', true);
          showRadio('„Kühlwasser & Munition geborgen — Schnellfeuer aktiv!“', 2.8);
        } else {
          const r = Math.min(100 - state.cityIntegrity, 18);
          state.cityIntegrity += r;
          state.score += 120;
          addFloatingText(p.pos, `BELGRAD-SCHUTZ +${Math.round(r)}%`, '#7bc0f2', true);
          showRadio('„Flak-Unterstützung Bežanija aktiv — Belgrad verteidigt!“', 2.8);
        }
      }
    }

    // --- PARTICLES & FLOATING TEXT ---
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { state.particles.splice(i, 1); continue; }
      pt.vel[1] -= pt.gravity * dt;
      pt.pos = Vec3.add(pt.pos, Vec3.scale(pt.vel, dt));
      pt.size += pt.grow * dt;
    }
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.pos[1] += 6.5 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    updateHUD();
  }

  function updateHUD() {
    const p = state.player;
    if (!p) return;
    const hpPct = clamp((p.hp / p.maxHp) * 100, 0, 100);
    hudHpBar.style.width = `${hpPct}%`;
    hudHpBar.className = 'meter-fill meter-hp' + (hpPct < 33 ? ' danger' : hpPct < 66 ? ' warn' : '');
    hudHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;

    const cityPct = clamp(state.cityIntegrity, 0, 100);
    hudCityBar.style.width = `${cityPct}%`;
    hudCityBar.className = 'meter-fill meter-city' + (cityPct < 35 ? ' danger' : cityPct < 65 ? ' warn' : '');
    hudCityText.textContent = `${Math.round(cityPct)}%`;

    hudRollBadge.classList.toggle('ready', p.rollCooldown <= 0 && !p.rolling);
    hudRollCd.style.width = `${clamp((1 - p.rollCooldown / p.spec.rollCooldown) * 100, 0, 100)}%`;
    hudLoopBadge.classList.toggle('ready', p.loopCooldown <= 0 && !p.looping);
    hudLoopCd.style.width = `${clamp((1 - p.loopCooldown / p.spec.loopCooldown) * 100, 0, 100)}%`;

    hudScore.textContent = state.score.toLocaleString('de-DE');
    const mult = Math.min(CFG.WORLD.maxComboMult, state.comboCount);
    if (mult >= 2 && state.comboTimer > 0) {
      hudComboWrap.classList.remove('hidden');
      hudCombo.textContent = `x${mult}`;
    } else {
      hudComboWrap.classList.add('hidden');
    }

    const boss = state.enemies.find((e) => e.spec.isBoss && !e.isDead && e.hp > 0);
    if (boss) {
      hudBossWrap.classList.remove('hidden');
      hudBossName.textContent = 'ROTER DOPPELDECKER · FEINDLICHES ASS';
      hudBossBar.style.width = `${clamp((boss.hp / boss.maxHp) * 100, 0, 100)}%`;
    } else {
      hudBossWrap.classList.add('hidden');
    }
  }

  // ===================== 3D SCENE RENDERING =====================
  function render3D() {
    const aspect = W / Math.max(1, H);
    const { view, fov } = buildCameraMatrices();

    renderer.begin(W, H, 0);
    renderer.setFogDensity(0.00185);
    renderer.setCamera(fov, aspect, 0.12, 1250, view);

    const world = state.world;

    // 1. 3D Sky Dome & Glowing Balkan Sun centered around camera
    const camPosApprox = state.mode === 'menu'
      ? [Math.cos(state.time * 0.24) * 148, 72 + Math.sin(state.time * 0.24 * 1.4) * 14, Math.sin(state.time * 0.24) * 148]
      : (state.player ? state.player.pos : [0, 74, 120]);
    const skyM = Mat4.translation(camPosApprox[0], camPosApprox[1] * 0.4, camPosApprox[2]);
    renderer.drawMesh(world.skyDome, skyM, { emissive: 0.95 });

    const sunPos = [camPosApprox[0] + 430, camPosApprox[1] + 340, camPosApprox[2] - 520];
    renderer.drawMesh(world.sun, Mat4.translation(sunPos[0], sunPos[1], sunPos[2]), { emissive: 1.0 });

    // 2. 3D Terrain, Sava & Danube Rivers, Belgrade Fortress, Zemun Gardoš & Bežanija Airfield!
    const ident = Mat4.identity();
    renderer.drawMesh(world.terrain, ident);
    renderer.drawMesh(world.river, ident, { emissive: 0.12 });
    renderer.drawMesh(world.landmarks, ident);
    // Hangar painted signboard "ЖMAЈ · ZEMUN"
    renderer.drawMesh(world.fx.hangarSign, Mat4.translation(72, 2, 86), { tex: world.fx.signTex, emissive: 0.22 });

    // 3. Drifting 3D Puffy Cumulus Clouds over Serbia
    for (const c of world.clouds) {
      const cx = ((c.pos[0] + state.time * c.driftX + 500) % 1000 + 1000) % 1000 - 500;
      const m = Mat4.fromPose([cx, c.pos[1], c.pos[2]], 0, 0, 0, c.scale, c.scale * 0.78, c.scale);
      renderer.drawMesh(world.cloudMesh, m, { emissive: 0.78, alpha: 0.9, tint: [1.0, 0.98, 0.94] });
    }

    // 4. Menu Hero Biplane OR Active Player Zmaj Fizir FN (Cockpit / Chase!)
    if (state.mode === 'menu') {
      const mp = state.menuPlane;
      const pm = Mat4.fromPose(mp.pos, mp.yaw, mp.pitch, mp.roll);
      renderer.drawMesh(world.playerMeshes.exterior, pm);
      // Spinning prop on menu hero plane
      const propM = Mat4.multiply(pm, Mat4.translation(0, -0.06, -3.48));
      renderer.drawMesh(world.playerMeshes.propDisc, Mat4.multiply(propM, Mat4.rotZ(state.propSpin)), { emissive: 0.2 });
    } else if (state.player && (!state.player.isDead || state.mode === 'dying')) {
      const p = state.player;
      const pm = Mat4.fromPose(p.pos, p.yaw, p.pitch, p.roll);
      const meshes = world.playerMeshes;

      if (p.camMode === 'chase') {
        renderer.drawMesh(meshes.exterior, pm);
        const propM = Mat4.multiply(pm, Mat4.translation(0, -0.06, -3.48));
        renderer.drawMesh(meshes.propBlade, Mat4.multiply(propM, Mat4.rotZ(state.propSpin)));
        renderer.drawMesh(meshes.propDisc, Mat4.multiply(propM, Mat4.rotZ(state.propSpin)), { emissive: 0.18 });
      } else {
        // COCKPIT VIEW! Render authentic 3D Zmaj Fizir FN interior cockpit, upper wing, struts, MGs & prop!
        renderer.setFogDensity(0.0); // Zero fog on near-cockpit parts
        renderer.drawMesh(meshes.cockpit, pm);
        const propM = Mat4.multiply(pm, Mat4.translation(0, -0.08, -3.32));
        renderer.drawMesh(meshes.propBlade, Mat4.multiply(propM, Mat4.rotZ(state.propSpin)));
        renderer.drawMesh(meshes.propDisc, Mat4.multiply(propM, Mat4.rotZ(state.propSpin)), { emissive: 0.16 });

        // Visible animated control stick (Knüppel) between pilot's knees!
        const stickBase = Mat4.multiply(pm, Mat4.translation(0, -0.52, -0.58));
        const stickM = Mat4.multiply(stickBase, Mat4.multiply(Mat4.rotZ(-p.stickX * 0.35), Mat4.rotX(p.stickY * 0.3)));
        renderer.drawMesh(meshes.stick, stickM);

        // 3D Muzzle flashes from twin Darne machine guns right in front of the windscreen!
        if (p.muzzleFlashL > 0 || p.muzzleFlashR > 0) {
          if (p.muzzleFlashL > 0) {
            renderer.drawMesh(meshes.muzzle, Mat4.multiply(pm, Mat4.translation(-0.24, 0.25, -2.58)), { emissive: 1.0 });
          }
          if (p.muzzleFlashR > 0) {
            renderer.drawMesh(meshes.muzzle, Mat4.multiply(pm, Mat4.translation(0.24, 0.25, -2.58)), { emissive: 1.0 });
          }
        }
        renderer.setFogDensity(0.00185);
      }
    }

    // 5. 3D Enemy Aircraft
    for (const e of state.enemies) {
      const sm = e.spec.scale;
      const em = Mat4.fromPose(e.pos, e.yaw, e.pitch, e.roll, sm, sm, sm);
      const flash = e.hitFlash > 0 ? 0.9 : 0;
      renderer.drawMesh(world.enemyMeshes[e.type], em, { emissive: flash });
    }

    // 6. 3D Tracers, Bombs, Supply Parachutes & Explosions/Smoke
    for (const b of state.bullets) {
      const dir = Vec3.normalize(b.vel);
      const yaw = Math.atan2(-dir[0], -dir[2]);
      const pitch = Math.asin(clamp(dir[1], -1, 1));
      const bm = Mat4.fromPose(b.pos, yaw, pitch, 0);
      renderer.drawMesh(b.isEnemy ? world.fx.tracerEnemy : world.fx.tracerPlayer, bm, { emissive: 1.0 });
    }

    for (const bomb of state.bombs) {
      const bm = Mat4.multiply(Mat4.translation(bomb.pos[0], bomb.pos[1], bomb.pos[2]), Mat4.rotY(state.time * 4));
      renderer.drawMesh(world.fx.bomb, bm);
    }

    for (const pk of state.pickups) {
      const swing = Math.sin(state.time * 2.8 + pk.phase) * 0.14;
      const cm = Mat4.fromPose(pk.pos, state.time * 0.6 + pk.phase, 0, swing);
      renderer.drawMesh(world.fx.chute, cm, { emissive: 0.14 });
    }

    for (const pt of state.particles) {
      const ratio = Math.max(0, pt.life / pt.maxLife);
      const a = ratio * pt.alpha;
      const s = pt.size;
      const pm = Mat4.translation(pt.pos[0], pt.pos[1], pt.pos[2]);
      // Tint via temporary simple draw — use color baked? Our puff mesh is white, let's scale/emissive
      renderer.drawMesh(world.fx.puff, Mat4.multiply(pm, Mat4.scaling(s, s, s)), { emissive: pt.emissive, alpha: a * 0.85, tint: pt.color });
    }

    // 7. Draw crisp 2D Cockpit Instruments, Gunsight, 3D Target Brackets & Radar on #hud-canvas
    Hud3D.drawAll(hudCtx, W, H, state);
  }

  // ===================== ANIMATION FRAME LOOP =====================
  let lastTs = performance.now();
  function frame(ts) {
    const rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    const dt = Math.min(0.034, Math.max(0.001, rawDt));

    if (state.mode !== 'paused') {
      state.time += dt;
    }

    if (state.mode === 'menu') {
      updateMenu(dt);
    } else if (state.mode === 'playing' || state.mode === 'dying') {
      updateGameplay(dt);
    }

    render3D();
    requestAnimationFrame(frame);
  }

  // ===================== INPUT LISTENERS =====================
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'KeyM' && !e.repeat) {
      Audio.setMuted(!Audio.isMuted());
      updateSoundButtons();
      return;
    }

    if (e.code === 'KeyC' && !e.repeat && (state.mode === 'playing' || state.mode === 'paused')) {
      cycleCameraMode();
      Audio.playUiClick();
      return;
    }

    if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) {
      if (state.mode === 'playing' || state.mode === 'paused') togglePause();
      return;
    }

    if (e.code === 'Enter' && !e.repeat) {
      if (state.mode === 'menu' || state.mode === 'gameover') startNewGame();
      else if (state.mode === 'paused') togglePause();
      return;
    }

    if (state.mode === 'playing') {
      keys.add(e.code);
      if (!e.repeat) {
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') wantRollQueued = true;
        else if (e.code === 'KeyE' || e.code === 'KeyL') wantLoopQueued = true;
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
    mouse.leftDown = false;
    if (state.mode === 'playing') togglePause();
  });

  glCanvas.addEventListener('mousemove', (e) => {
    const rect = glCanvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });

  glCanvas.addEventListener('mousedown', (e) => {
    if (state.mode !== 'playing') return;
    Audio.ensureContext();
    if (e.button === 0) mouse.leftDown = true;
    if (e.button === 2) wantRollQueued = true;
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.leftDown = false;
  });

  glCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

  btnStart.addEventListener('click', () => { Audio.playUiClick(); startNewGame(); });
  btnControlMode.addEventListener('click', () => {
    Audio.ensureContext(); Audio.playUiClick();
    setControlMode(state.controlMode === 'keyboard' ? 'mouse' : 'keyboard');
  });
  btnSoundToggle.addEventListener('click', () => {
    Audio.ensureContext(); Audio.setMuted(!Audio.isMuted()); Audio.playUiClick(); updateSoundButtons();
  });
  btnInvertPitch.addEventListener('click', () => {
    Audio.ensureContext(); Audio.playUiClick();
    state.invertPitch = !state.invertPitch;
    btnInvertPitch.textContent = state.invertPitch ? 'Hochziehen: Invertiert' : 'Hochziehen: Normal';
    btnInvertPitch.classList.toggle('active', state.invertPitch);
  });
  btnCam.addEventListener('click', () => { Audio.playUiClick(); cycleCameraMode(); });
  btnMute.addEventListener('click', () => { Audio.setMuted(!Audio.isMuted()); updateSoundButtons(); });
  btnPause.addEventListener('click', () => { Audio.playUiClick(); togglePause(); });
  btnResume.addEventListener('click', () => { Audio.playUiClick(); togglePause(); });
  btnPauseCam.addEventListener('click', () => { Audio.playUiClick(); cycleCameraMode(); });
  btnPauseSound.addEventListener('click', () => { Audio.setMuted(!Audio.isMuted()); Audio.playUiClick(); updateSoundButtons(); });
  btnPauseMenu.addEventListener('click', () => { Audio.playUiClick(); returnToMenu(); });
  btnRestart.addEventListener('click', () => { Audio.playUiClick(); startNewGame(); });
  btnGameoverMenu.addEventListener('click', () => { Audio.playUiClick(); returnToMenu(); });

  // Expose debug handle for automated browser tests
  window.__ZMAJ3D_GAME__ = state;

  // Init Hangar
  renderAircraftCards();
  updateSoundButtons();
  updateViewLabels();
  setControlMode('keyboard');
  requestAnimationFrame(frame);
})();

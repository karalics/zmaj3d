window.ZMAJ3D_CONFIG = (() => {
  const I18N = window.Zmaj3DI18N;

  const AIRCRAFT = [
    {
      id: 'fizir-fn',
      name: 'Zmaj Fizir FN',
      code: 'ZMAJ-01',
      maxHp: 115,
      cruiseSpeed: 52,
      maxSpeed: 74,
      pitchRate: 1.55,
      rollRate: 2.65,
      yawTurnFactor: 1.48,
      fireRate: 9.2,
      bulletSpeed: 225,
      bulletDamage: 17,
      spread: 0.014,
      aimAssistAngle: 0.12,
      rollCooldown: 1.9,
      rollDuration: 0.62,
      loopCooldown: 5.2,
      loopDuration: 1.55,
      firepowerDuration: 10.0,
      visualColor: [0.91, 0.85, 0.72],
      stripeColor: [0.11, 0.27, 0.45],
      stats: { speed: 3, agility: 4, armor: 3, firepower: 3 }
    },
    {
      id: 'fizir-light',
      name: 'Zmaj Fizir FN-L',
      code: 'ZMAJ-02',
      maxHp: 92,
      cruiseSpeed: 60,
      maxSpeed: 84,
      pitchRate: 1.82,
      rollRate: 3.25,
      yawTurnFactor: 1.78,
      fireRate: 10.2,
      bulletSpeed: 245,
      bulletDamage: 15,
      spread: 0.012,
      aimAssistAngle: 0.135,
      rollCooldown: 1.35,
      rollDuration: 0.56,
      loopCooldown: 3.8,
      loopDuration: 1.4,
      firepowerDuration: 11.0,
      visualColor: [0.95, 0.89, 0.78],
      stripeColor: [0.71, 0.14, 0.17],
      stats: { speed: 5, agility: 5, armor: 2, firepower: 3 }
    },
    {
      id: 'fizir-heavy',
      name: 'Zmaj Fizir FN-O',
      code: 'ZMAJ-04',
      maxHp: 150,
      cruiseSpeed: 47,
      maxSpeed: 67,
      pitchRate: 1.32,
      rollRate: 2.25,
      yawTurnFactor: 1.26,
      fireRate: 8.2,
      bulletSpeed: 220,
      bulletDamage: 25,
      spread: 0.011,
      aimAssistAngle: 0.13,
      rollCooldown: 2.3,
      rollDuration: 0.66,
      loopCooldown: 5.8,
      loopDuration: 1.65,
      firepowerDuration: 9.0,
      visualColor: [0.85, 0.8, 0.68],
      stripeColor: [0.17, 0.29, 0.21],
      stats: { speed: 2, agility: 3, armor: 5, firepower: 5 }
    }
  ];

  const ENEMY_TYPES = {
    recon: {
      id: 'recon',
      maxHp: 48,
      speed: 39,
      turnRate: 1.25,
      score: 180,
      fireInterval: 2.3,
      bulletSpeed: 135,
      bulletDamage: 7,
      burstCount: 2,
      radius: 7.5,
      color: [0.38, 0.43, 0.33],
      accent: [0.24, 0.28, 0.22],
      scale: 1.05,
      dropChance: 0.32,
      get name() { return I18N.t('enemies.recon.name'); },
      get shortName() { return I18N.t('enemies.recon.shortName'); }
    },
    fighter: {
      id: 'fighter',
      maxHp: 78,
      speed: 48,
      turnRate: 1.58,
      score: 300,
      fireInterval: 1.65,
      bulletSpeed: 155,
      bulletDamage: 9,
      burstCount: 3,
      radius: 8.2,
      color: [0.44, 0.22, 0.22],
      accent: [0.78, 0.16, 0.18],
      scale: 1.1,
      dropChance: 0.36,
      get name() { return I18N.t('enemies.fighter.name'); },
      get shortName() { return I18N.t('enemies.fighter.shortName'); }
    },
    bomber: {
      id: 'bomber',
      maxHp: 160,
      speed: 33,
      turnRate: 0.95,
      score: 480,
      fireInterval: 2.1,
      bulletSpeed: 145,
      bulletDamage: 8,
      burstCount: 2,
      radius: 11.5,
      color: [0.24, 0.3, 0.24],
      accent: [0.78, 0.6, 0.22],
      scale: 1.42,
      dropChance: 0.9,
      get name() { return I18N.t('enemies.bomber.name'); },
      get shortName() { return I18N.t('enemies.bomber.shortName'); }
    },
    ace: {
      id: 'ace',
      maxHp: 260,
      speed: 57,
      turnRate: 1.92,
      score: 950,
      fireInterval: 1.35,
      bulletSpeed: 175,
      bulletDamage: 11,
      burstCount: 4,
      radius: 9.6,
      color: [0.64, 0.11, 0.14],
      accent: [0.12, 0.13, 0.16],
      scale: 1.24,
      isBoss: true,
      dropChance: 1.0,
      get name() { return I18N.t('enemies.ace.name'); },
      get shortName() { return I18N.t('enemies.ace.shortName'); }
    }
  };

  const BASE_WAVES = [
    { wave: 1, spawns: ['recon', 'recon', 'recon'], spawnInterval: 2.2 },
    { wave: 2, spawns: ['fighter', 'recon', 'fighter', 'fighter'], spawnInterval: 2.0 },
    { wave: 3, spawns: ['bomber', 'fighter', 'bomber', 'recon'], spawnInterval: 2.4 },
    { wave: 4, spawns: ['ace', 'fighter', 'recon'], spawnInterval: 2.2 }
  ];

  function getWaveDef(waveNumber) {
    if (waveNumber <= BASE_WAVES.length) {
      const b = BASE_WAVES[waveNumber - 1];
      const loc = I18N.t(`waves.${waveNumber}`);
      return {
        wave: b.wave,
        title: loc.title,
        subtitle: loc.subtitle,
        radio: loc.radio,
        spawns: b.spawns.slice(),
        spawnInterval: b.spawnInterval
      };
    }
    const cycle = waveNumber - BASE_WAVES.length;
    const hasAce = waveNumber % 3 === 1;
    const spawns = ['fighter'];
    if (cycle >= 2) spawns.push('bomber');
    spawns.push('fighter');
    if (hasAce) spawns.push('ace');
    else spawns.push('fighter');
    spawns.push(waveNumber % 2 === 0 ? 'bomber' : 'recon');
    if (cycle >= 3) spawns.push('fighter');

    const loc = I18N.t(hasAce ? 'waves.endlessAce' : 'waves.endlessNormal', { n: waveNumber });
    return {
      wave: waveNumber,
      title: loc.title,
      subtitle: loc.subtitle,
      radio: loc.radio,
      spawns,
      spawnInterval: Math.max(1.5, 2.2 - cycle * 0.1)
    };
  }

  const RANK_THRESHOLDS = [
    { minScore: 0, key: 'ranks.cadet' },
    { minScore: 700, key: 'ranks.subLt' },
    { minScore: 1700, key: 'ranks.lt' },
    { minScore: 3100, key: 'ranks.capt' },
    { minScore: 5200, key: 'ranks.ace' },
    { minScore: 8000, key: 'ranks.hero' }
  ];

  function getRank(score) {
    let key = RANK_THRESHOLDS[0].key;
    for (const r of RANK_THRESHOLDS) {
      if (score >= r.minScore) key = r.key;
    }
    return I18N.t(key);
  }

  const WORLD = {
    minAltitude: 14,
    maxAltitude: 245,
    mapRadius: 460,
    initialCityIntegrity: 100,
    bombCityDamage: 20,
    comboWindow: 5.5,
    maxComboMult: 6
  };

  return {
    AIRCRAFT,
    ENEMY_TYPES,
    getWaveDef,
    getRank,
    WORLD
  };
})();

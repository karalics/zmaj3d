window.ZMAJ3D_CONFIG = (() => {
  const AIRCRAFT = [
    {
      id: 'fizir-fn',
      name: 'Zmaj Fizir FN',
      code: 'ZMAJ-01',
      tag: 'Ausgewogen',
      desc: 'Serbischer Standard-Doppeldecker aus Zemun. Ausgewogene Cockpit-Rundsicht, präzise Darne-MGs und agile Kurven.',
      maxHp: 115,
      cruiseSpeed: 52,     // m/s (~187 km/h arcade-balanced dogfight speed!)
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
      tag: 'Leichtjäger',
      desc: 'Leichter Abfangjäger für das 6. Jagdregiment. Blitzschnelle 3D-Rolle und engster Kurvenradius.',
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
      tag: 'Gepanzert',
      desc: 'Verstahltes Gerüst & doppelte MG-Durchschlagskraft. Robust im Frontalangriff gegen Bomber.',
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
      name: 'Aufklärer (He-46)',
      shortName: 'Aufklärer',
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
      dropChance: 0.32
    },
    fighter: {
      id: 'fighter',
      name: 'Jagdflieger (CR.32)',
      shortName: 'Jäger',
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
      dropChance: 0.36
    },
    bomber: {
      id: 'bomber',
      name: 'Sturzkampfbomber (Ju-87)',
      shortName: 'Bomber',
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
      dropChance: 0.9
    },
    ace: {
      id: 'ace',
      name: 'Feindliches Ass (Roter Doppeldecker)',
      shortName: 'ASS',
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
      dropChance: 1.0
    }
  };

  const WAVE_DEFS = [
    {
      wave: 1,
      title: 'Aufklärung an der Save',
      subtitle: 'Feindliche Aufklärer über Belgrad abfangen',
      radio: '„Zmaj-01, hier Bodenstation Bežanija! Feindliche Aufklärer über der Save — Sichtkontakt herstellen!“',
      spawns: ['recon', 'recon', 'recon'],
      spawnInterval: 2.2
    },
    {
      wave: 2,
      title: 'Alarm über Kalemegdan',
      subtitle: 'Feindjäger kreuzen über der Festung Belgrad',
      radio: '„Achtung im Cockpit, Zmaj-01! Feindjäger im Anflug auf Kalemegdan!“',
      spawns: ['fighter', 'recon', 'fighter', 'fighter'],
      spawnInterval: 2.0
    },
    {
      wave: 3,
      title: 'Bomber über Zemun',
      subtitle: 'Sturzkampfbomber über der Donau rechtzeitig abfangen!',
      radio: '„Dringend! Feindliche Sturzkampfbomber im Anflug auf Zemun & Bežanija — abschießen!“',
      spawns: ['bomber', 'fighter', 'bomber', 'recon'],
      spawnInterval: 2.4
    },
    {
      wave: 4,
      title: 'Duell über der Donau',
      subtitle: 'Das feindliche Ass fordert deinen Zmaj Fizir FN heraus',
      radio: '„Funkspruch Bežanija: Feindliches Ass im Luftraum! Zeig ihm serbische Doppeldecker-Kunst!“',
      spawns: ['ace', 'fighter', 'recon'],
      spawnInterval: 2.2
    }
  ];

  function getWaveDef(waveNumber) {
    if (waveNumber <= WAVE_DEFS.length) return WAVE_DEFS[waveNumber - 1];
    const cycle = waveNumber - WAVE_DEFS.length;
    const hasAce = waveNumber % 3 === 1;
    const spawns = ['fighter'];
    if (cycle >= 2) spawns.push('bomber');
    spawns.push('fighter');
    if (hasAce) spawns.push('ace');
    else spawns.push('fighter');
    spawns.push(waveNumber % 2 === 0 ? 'bomber' : 'recon');
    if (cycle >= 3) spawns.push('fighter');
    return {
      wave: waveNumber,
      title: hasAce ? 'Großangriff auf Belgrad' : `Luftsicherung Welle ${waveNumber}`,
      subtitle: hasAce
        ? 'Feindliches Ass eskortiert Bomber über Save & Donau'
        : 'Feindjäger durchbrechen die Donau-Luftlinie',
      radio: hasAce
        ? '„Alarmstufe Rot! Feindliches Ass und Bomber über dem Zusammenfluss!“'
        : `„Feindwelle ${waveNumber} nähert sich Belgrad — halten Sie den Himmel frei!“`,
      spawns,
      spawnInterval: Math.max(1.5, 2.2 - cycle * 0.1)
    };
  }

  const RANKS = [
    { minScore: 0, title: 'Flugkadett' },
    { minScore: 700, title: 'Unterleutnant' },
    { minScore: 1700, title: 'Oberleutnant' },
    { minScore: 3100, title: 'Hauptmann der Luftwaffe' },
    { minScore: 5200, title: 'Ass von Zemun' },
    { minScore: 8000, title: 'Held von Belgrad' }
  ];

  function getRank(score) {
    let rank = RANKS[0].title;
    for (const r of RANKS) {
      if (score >= r.minScore) rank = r.title;
    }
    return rank;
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
    WAVE_DEFS,
    getWaveDef,
    RANKS,
    getRank,
    WORLD
  };
})();

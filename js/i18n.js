window.Zmaj3DI18N = (() => {
  const STORAGE_KEY = 'zmaj_fizir_3d_lang';
  const DEFAULT_LANG = 'sr';
  const SUPPORTED = ['sr', 'en', 'de'];

  const DICT = {
    sr: {
      htmlLang: 'sr-Latn',
      locale: 'sr-Latn-RS',
      docTitle: 'ZMAJ FIZIR 3D — Kokpit vazdušne borbe iznad Beograda i Zemuna',
      canvasAria: '3D WebGL prikaz kokpita',
      factoryName: 'ФАБРИКА АЕРОПЛАНА И ХИДРОАВИОНА „ЗМАЈ“ · ЗЕМУН',
      factorySub: '3D KOKPIT IZDANJE · БЕОГРАД · KRALJEVINA SHS',
      menuSubtitle: 'Vazdušna borba iz kokpita dvokrilaca iznad Beograda, Save i Dunava',
      secAircraft: '1 · IZBOR DVOKRILCA (3D HANGAR ZEMUN)',
      highscoreLabel: 'REKORD U LETAČKOJ KNJIZI: {score}',
      secControls: '2 · KONTROLE KOKPITA',
      kbdSpace: 'RAZMAK',
      keyPitch: 'Penjanje i obrušavanje',
      keyRollTurn: 'Valjanje i zaokret',
      keyFire: 'Dvostruki mitraljez (Darne 7,92 mm)',
      keyManeuvers: '3D valjak · <kbd>E</kbd> 3D petlja',
      keyCam: 'Prikaz: Kokpit / Široki / Spolja',
      secOptions: '3 · OPCIJE LETA',
      optKeyboard: 'Tastatura',
      optMouse: 'Miš + Tastatura',
      soundOn: 'Zvuk: Uključen',
      soundOff: 'Zvuk: Isključen',
      soundPauseOn: 'Zvuk: Uključen',
      soundPauseOff: 'Zvuk: Isključen',
      pitchNormal: 'Vučenje: Normalno',
      pitchInverted: 'Vučenje: Obrnuto',
      kbDesc: 'Leti direktno iz otvorenog kokpita aviona <b>Zmaj Fizir FN</b> sa analognim instrumentima, elisom i palicom!',
      mouseDesc: 'Pomeraj <b>miš</b> kao pilotsku palicu, <b>levi klik</b> puca iz mitraljeza, <b>desni klik</b> izvodi valjak.',
      btnStart: '✦ POLETI IZ KOKPITA ✦',
      footerNote: 'Odbrani 3D vazdušni prostor iznad Kalemegdana, Zemuna i aerodroma Bežanija.',

      viewLabels: {
        cockpit: 'KOKPIT PRIKAZ [C]',
        wide: 'ŠIROKI KOKPIT [C]',
        chase: 'SPOLJAŠNJI PRIKAZ [C]'
      },
      viewShort: {
        cockpit: 'Kokpit',
        wide: 'Široki kokpit',
        chase: 'Spoljašnji'
      },

      hudHull: 'TRUP',
      hudRoll: 'Valjak',
      hudLoop: 'Petlja',
      hudWave: 'TALAS {n}',
      hudRadioTag: 'VEZA',
      hudRadioDefault: 'Zemaljska stanica Bežanija spremna.',
      hudScore: 'BODOVI',
      hudCombo: 'SERIJA',
      hudCity: 'BEOGRAD I ZEMUN',
      hudBossWarn: '⚠ NEPRIJATELJSKI AS U NALETU',
      hudBossName: 'CRVENI DVOKRILAC · NEPRIJATELJSKI AS',
      hudOrder: 'BORENI ZADATAK',
      hintKb: '<span><b>W/S</b> ili <b>↑/↓</b> Penjanje/obrušavanje</span><span><b>A/D</b> ili <b>←/→</b> Zaokret</span><span><b>RAZMAK</b> MG</span><span><b>SHIFT</b> Valjak</span><span><b>E</b> Petlja</span><span><b>C</b> Kamera</span>',
      hintMouse: '<span><b>MIŠ</b> Palica / zaokret</span><span><b>LEVI KLIK</b> MG</span><span><b>DESNI KLIK / SHIFT</b> Valjak</span><span><b>E</b> Petlja</span><span><b>C</b> Kamera</span>',
      btnCamTitle: 'Promeni kameru (C)',
      btnMuteTitle: 'Uključi/isključi zvuk (M)',
      btnPauseTitle: 'Pauza (P / Esc)',

      dialSpeed: 'BRZINA',
      dialSpeedUnit: 'KM/H',
      dialAlt: 'VISINA',
      dialAltUnit: 'M',
      dialHorizon: 'LIBELA',
      dialHull: 'TRUP',
      dialCourse: 'KURS',
      dialWarnLamp: 'ALARM',
      dialRadar: 'RADAR',
      compassCardinals: { 0: 'S', 90: 'I', 180: 'J', 270: 'Z' },
      groundWarn: '⚠ MALA VISINA — POVUCI! ⚠',

      webglKicker: 'WEBGL NIJE DOSTUPAN',
      webglTitle: 'Potrebna 3D grafika',
      webglDesc: 'Omogući hardversko ubrzanje odnosno WebGL u pregledaču ili pokreni 2D verziju u direktorijumu <code>zmaj</code>.',

      pauseKicker: '3D LET PAUZIRAN',
      pauseTitle: 'Motor u praznom hodu',
      pauseDesc: 'Tvoj Zmaj Fizir FN drži kurs iznad Save.',
      btnResume: 'NASTAVI LET',
      btnPauseCam: 'Kamera: {view}',
      btnBackHangarShort: 'U HANGAR',

      reportKickerCity: 'IZVEŠTAJ SA ZADATKA · ODBRANA PROBIJENA',
      reportKickerPlayer: 'IZVEŠTAJ SA ZADATKA · KNJIGA LETENJA BEŽANIJA',
      reportTitleCity: 'Beograd i Zemun su pali',
      reportTitlePlayer: 'Zmaj Fizir oboren iznad Beograda',
      reportRank: 'ČIN: {rank}',
      statScore: 'BODOVI',
      statWave: 'TALAS',
      statKills: 'OBORENO',
      statCombo: 'NAJBOLJA SERIJA',
      reportSummary: 'Izbegavanja valjkom: {dodges} · Odbrana Beograda: {city}% · Izviđači: {recon} · Lovci: {fighter} · Bombarderi: {bomber} · Asovi: {ace}',
      recordBadge: '★ NOVI REKORD U KNJIZI LETENJA ★',
      btnRestart: 'POLETI PONOVO',

      statSpeed: 'Brzina',
      statAgility: 'Okretnost',
      statArmor: 'Oklop',
      statFirepower: 'Vatra',

      aircraft: {
        'fizir-fn': {
          tag: 'Uravnotežen',
          desc: 'Srpski standardni dvokrilac iz Zemuna. Uravnotežena preglednost iz kokpita, precizni Darne mitraljezi i agilni zaokreti.'
        },
        'fizir-light': {
          tag: 'Laki lovac',
          desc: 'Laki presretač za 6. lovački puk. Munjeviti 3D valjak i najuži radijus zaokreta.'
        },
        'fizir-heavy': {
          tag: 'Oklopljen',
          desc: 'Ojačana čelična konstrukcija i dvostruka probojnost mitraljeza. Robustan u direktnom napadu na bombardere.'
        }
      },

      enemies: {
        recon: { name: 'Izviđač (He-46)', shortName: 'Izviđač' },
        fighter: { name: 'Lovački avion (CR.32)', shortName: 'Lovac' },
        bomber: { name: 'Obrušavajući bombarder (Ju-87)', shortName: 'Bombarder' },
        ace: { name: 'Neprijateljski as (Crveni dvokrilac)', shortName: 'AS' }
      },

      waves: {
        1: {
          title: 'Izviđanje na Savi',
          subtitle: 'Presretni neprijateljske izviđače iznad Beograda',
          radio: '„Zmaj-01, ovde zemaljska stanica Bežanija! Neprijateljski izviđači iznad Save — uspostaviti vizuelni kontakt!“'
        },
        2: {
          title: 'Uzbuna nad Kalemegdanom',
          subtitle: 'Neprijateljski lovci kruže iznad tvrđave Beograd',
          radio: '„Pažnja u kokpitu, Zmaj-01! Neprijateljski lovci u naletu na Kalemegdan!“'
        },
        3: {
          title: 'Bombarderi nad Zemunom',
          subtitle: 'Na vreme presretni obrušavajuće bombardere iznad Dunava!',
          radio: '„Hitno! Neprijateljski obrušavajući bombarderi nad Zemunom i Bežanijom — obori ih!“'
        },
        4: {
          title: 'Dvoboj iznad Dunava',
          subtitle: 'Neprijateljski as izaziva tvoj Zmaj Fizir FN',
          radio: '„Veza Bežanija: Neprijateljski as u vazdušnom prostoru! Pokaži mu veštinu srpskog dvokrilca!“'
        },
        endlessAce: {
          title: 'Veliki napad na Beograd',
          subtitle: 'Neprijateljski as štiti bombardere iznad Save i Dunava',
          radio: '„Crvena uzbuna! Neprijateljski as i bombarderi iznad ušća!“'
        },
        endlessNormal: {
          title: 'Vazdušna odbrana · Talas {n}',
          subtitle: 'Neprijateljski lovci probijaju dunavsku liniju',
          radio: '„Talas neprijatelja {n} približava se Beogradu — nebo mora ostati čisto!“'
        }
      },

      ranks: {
        cadet: 'Letarski kadet',
        subLt: 'Potporučnik',
        lt: 'Poručnik',
        capt: 'Kapetan vazduhoplovstva',
        ace: 'Zemunski as',
        hero: 'Heroj Beograda'
      },

      combat: {
        waveMission: '3D ZADATAK IZNAD BEOGRADA · TALAS {n}',
        waveClearedTag: 'VAZDUŠNI PROSTOR OČIŠĆEN',
        waveClearedTitle: 'TALAS {n} ODBRANJEN',
        waveClearedSub: 'Bonus za popravku +{pts} bodova',
        waveClearedFloat: 'TALAS ODBRANJEN +{pts}',
        radioWaveCleared: '„Odlično letenje, Zmaj-01! Sanduk ispred — spremi se za sledeći talas!“',
        radioBomberSpawn: '„Pažnja! Obrušavajući bombarder primećen iznad Beograda!“',
        radioAceSpawn: '„Pažnja Zmaj-01! Neprijateljski as je u vazdušnom prostoru!“',
        radioBomberDrop: '„Oprez! Bombarder baca bombe na Beograd — presretni ga!“',
        radioBomberKilled: '„Bombarder uništen pre cilja! Beograd i Zemun su zaštićeni!“',
        radioAceKilled: '„Fenomenalno, Zmaj-01! Neprijateljski as pada u plamenu u Savu!“',
        radioAceTitle: 'AS PORAŽEN',
        radioAceSub: 'CRVENI DVOKRILAC OBOREN',
        radioAcePts: '+{pts} bodova za Beograd!',
        radioPlayerDown: '„Zmaj-01 teško pogođen! Let prekinut.“',
        radioHeavyDamage: '„Gust dim u kokpitu! Trup kritično oštećen!“',
        radioBombImpact: '„Pogodak bombe u Beogradu/Zemunu! Odbrana opada — obori bombardere!“',
        radioRepair: '„Terenska popravka preuzeta! Trup ponovo spreman.“',
        radioOverdrive: '„Municiona kutija preuzeta — brza vatra aktivna!“',
        radioCitySave: '„Protivavionska podrška Bežanija aktivna — Beograd branjen!“',
        floatCitySaved: ' · BEOGRAD SAČUVAN!',
        floatDodge: 'IZBEGNUTO! +60',
        floatBombHit: 'POGODAK BOMBE! -{dmg}%',
        floatRepair: '+{hp} POPRAVKA',
        floatOverdrive: 'MG POJAČANJE!',
        floatCityProtect: 'ZAŠTITA BEOGRADA +{pct}%'
      }
    },

    en: {
      htmlLang: 'en',
      locale: 'en-US',
      docTitle: 'ZMAJ FIZIR 3D — Cockpit Aerial Combat Over Belgrade & Zemun',
      canvasAria: '3D WebGL Cockpit View',
      factoryName: 'ЗМАЈ AIRCRAFT & SEAPLANE FACTORY · ZEMUN',
      factorySub: '3D COCKPIT EDITION · BELGRADE · KINGDOM OF SHS',
      menuSubtitle: 'Open-cockpit biplane aerial combat over Belgrade, Sava & Danube',
      secAircraft: '1 · SELECT BIPLANE (3D ZEMUN HANGAR)',
      highscoreLabel: 'FLIGHT LOG RECORD: {score}',
      secControls: '2 · COCKPIT CONTROLS',
      kbdSpace: 'SPACE',
      keyPitch: 'Climb & Dive',
      keyRollTurn: 'Bank & Turn',
      keyFire: 'Twin MGs (Darne 7.92 mm)',
      keyManeuvers: '3D Barrel Roll · <kbd>E</kbd> 3D Looping',
      keyCam: 'View: Cockpit / Wide / Chase',
      secOptions: '3 · FLIGHT OPTIONS',
      optKeyboard: 'Keyboard',
      optMouse: 'Mouse + Keyboard',
      soundOn: 'Sound: On',
      soundOff: 'Sound: Off',
      soundPauseOn: 'Sound: On',
      soundPauseOff: 'Sound: Off',
      pitchNormal: 'Pitch: Normal',
      pitchInverted: 'Pitch: Inverted',
      kbDesc: 'Fly directly from the open cockpit of the <b>Zmaj Fizir FN</b> with analog gauges, spinning prop & stick!',
      mouseDesc: 'Move the <b>mouse</b> like a flight stick, <b>left click</b> fires MGs, <b>right click</b> performs a barrel roll.',
      btnStart: '✦ TAKE OFF IN COCKPIT ✦',
      footerNote: 'Defend the 3D skies over Kalemegdan, Zemun & Bežanija Airfield.',

      viewLabels: {
        cockpit: 'COCKPIT VIEW [C]',
        wide: 'WIDE COCKPIT [C]',
        chase: 'CHASE VIEW [C]'
      },
      viewShort: {
        cockpit: 'Cockpit',
        wide: 'Wide Cockpit',
        chase: 'Chase'
      },

      hudHull: 'HULL',
      hudRoll: 'Barrel Roll',
      hudLoop: 'Looping',
      hudWave: 'WAVE {n}',
      hudRadioTag: 'RADIO',
      hudRadioDefault: 'Bežanija ground station ready.',
      hudScore: 'SCORE',
      hudCombo: 'STREAK',
      hudCity: 'BELGRADE & ZEMUN',
      hudBossWarn: '⚠ ENEMY ACE INBOUND',
      hudBossName: 'RED BIPLANE · ENEMY ACE',
      hudOrder: 'MISSION ORDER',
      hintKb: '<span><b>W/S</b> or <b>↑/↓</b> Climb/Dive</span><span><b>A/D</b> or <b>←/→</b> Turn</span><span><b>SPACE</b> MG</span><span><b>SHIFT</b> Barrel Roll</span><span><b>E</b> Looping</span><span><b>C</b> Camera</span>',
      hintMouse: '<span><b>MOUSE</b> Stick / Turn</span><span><b>LEFT CLICK</b> MG</span><span><b>RIGHT CLICK / SHIFT</b> Barrel Roll</span><span><b>E</b> Looping</span><span><b>C</b> Camera</span>',
      btnCamTitle: 'Switch camera (C)',
      btnMuteTitle: 'Toggle sound (M)',
      btnPauseTitle: 'Pause (P / Esc)',

      dialSpeed: 'SPEED',
      dialSpeedUnit: 'KM/H',
      dialAlt: 'ALT M',
      dialAltUnit: 'M',
      dialHorizon: 'LEVEL',
      dialHull: 'HULL',
      dialCourse: 'HDG',
      dialWarnLamp: 'WARN',
      dialRadar: 'RADAR',
      compassCardinals: { 0: 'N', 90: 'E', 180: 'S', 270: 'W' },
      groundWarn: '⚠ LOW ALTITUDE — PULL UP! ⚠',

      webglKicker: 'WEBGL UNAVAILABLE',
      webglTitle: '3D Graphics Required',
      webglDesc: 'Please enable hardware acceleration / WebGL in your browser or run the 2D edition in the <code>zmaj</code> folder.',

      pauseKicker: '3D FLIGHT PAUSED',
      pauseTitle: 'Engine Idling',
      pauseDesc: 'Your Zmaj Fizir FN holds course above the Sava.',
      btnResume: 'RESUME FLIGHT',
      btnPauseCam: 'Camera: {view}',
      btnBackHangarShort: 'TO HANGAR',

      reportKickerCity: 'MISSION REPORT · DEFENSE BREACHED',
      reportKickerPlayer: 'MISSION REPORT · BEŽANIJA FLIGHT LOG',
      reportTitleCity: 'Belgrade & Zemun Have Fallen',
      reportTitlePlayer: 'Zmaj Fizir Shot Down Over Belgrade',
      reportRank: 'RANK: {rank}',
      statScore: 'SCORE',
      statWave: 'WAVE',
      statKills: 'KILLS',
      statCombo: 'BEST STREAK',
      reportSummary: 'Barrel roll dodges: {dodges} · Belgrade integrity: {city}% · Recon: {recon} · Fighters: {fighter} · Bombers: {bomber} · Aces: {ace}',
      recordBadge: '★ NEW FLIGHT LOG RECORD ★',
      btnRestart: 'TAKE OFF AGAIN',

      statSpeed: 'Speed',
      statAgility: 'Agility',
      statArmor: 'Armor',
      statFirepower: 'Firepower',

      aircraft: {
        'fizir-fn': {
          tag: 'Balanced',
          desc: 'Standard Serbian biplane from Zemun. Balanced cockpit visibility, precise Darne MGs and agile turning.'
        },
        'fizir-light': {
          tag: 'Light Fighter',
          desc: 'Light interceptor for the 6th Fighter Regiment. Lightning-fast 3D roll and tightest turn radius.'
        },
        'fizir-heavy': {
          tag: 'Armored',
          desc: 'Reinforced steel frame and twin MG firepower. Tough in head-on attacks against bombers.'
        }
      },

      enemies: {
        recon: { name: 'Recon (He-46)', shortName: 'Recon' },
        fighter: { name: 'Fighter (CR.32)', shortName: 'Fighter' },
        bomber: { name: 'Dive Bomber (Ju-87)', shortName: 'Bomber' },
        ace: { name: 'Enemy Ace (Red Biplane)', shortName: 'ACE' }
      },

      waves: {
        1: {
          title: 'Reconnaissance on the Sava',
          subtitle: 'Intercept enemy scout planes over Belgrade',
          radio: '„Zmaj-01, this is Bežanija ground station! Enemy recon planes over the Sava — establish visual contact!“'
        },
        2: {
          title: 'Alert Over Kalemegdan',
          subtitle: 'Enemy fighters circling above Belgrade Fortress',
          radio: '„Watch your cockpit, Zmaj-01! Enemy fighters inbound for Kalemegdan!“'
        },
        3: {
          title: 'Bombers Over Zemun',
          subtitle: 'Intercept dive bombers over the Danube in time!',
          radio: '„Urgent! Enemy dive bombers inbound for Zemun & Bežanija — shoot them down!“'
        },
        4: {
          title: 'Duel Over the Danube',
          subtitle: 'The enemy ace challenges your Zmaj Fizir FN',
          radio: '„Bežanija Radio: Enemy ace in the airspace! Show him Serbian biplane skill!“'
        },
        endlessAce: {
          title: 'Major Raid on Belgrade',
          subtitle: 'Enemy ace escorts bombers over Sava & Danube',
          radio: '„Red alert! Enemy ace and bombers over the river confluence!“'
        },
        endlessNormal: {
          title: 'Air Defense Wave {n}',
          subtitle: 'Enemy fighters breaking through the Danube line',
          radio: '„Enemy wave {n} approaching Belgrade — keep the skies clear!“'
        }
      },

      ranks: {
        cadet: 'Flight Cadet',
        subLt: 'Sub-Lieutenant',
        lt: 'First Lieutenant',
        capt: 'Air Force Captain',
        ace: 'Ace of Zemun',
        hero: 'Hero of Belgrade'
      },

      combat: {
        waveMission: '3D MISSION OVER BELGRADE · WAVE {n}',
        waveClearedTag: 'AIRSPACE SECURED',
        waveClearedTitle: 'WAVE {n} CLEARED',
        waveClearedSub: 'Field repair bonus +{pts} points',
        waveClearedFloat: 'WAVE SECURED +{pts}',
        radioWaveCleared: '„Excellent flying, Zmaj-01! Supply crate ahead — prepare for next wave!“',
        radioBomberSpawn: '„Warning! Dive bomber spotted over Belgrade!“',
        radioAceSpawn: '„Watch out Zmaj-01! Enemy ace is in the airspace!“',
        radioBomberDrop: '„Warning! Bomber dropping bombs on Belgrade — intercept!“',
        radioBomberKilled: '„Bomber destroyed before target! Belgrade & Zemun are protected!“',
        radioAceKilled: '„Phenomenal, Zmaj-01! Enemy ace crashes in flames into the Sava!“',
        radioAceTitle: 'ACE DEFEATED',
        radioAceSub: 'RED BIPLANE SHOT DOWN',
        radioAcePts: '+{pts} points for Belgrade!',
        radioPlayerDown: '„Zmaj-01 badly hit! Flight aborted.“',
        radioHeavyDamage: '„Heavy smoke in cockpit! Hull critical!“',
        radioBombImpact: '„Bomb hit in Belgrade/Zemun! Defense dropping — shoot down bombers!“',
        radioRepair: '„Field repair recovered! Airframe ready again.“',
        radioOverdrive: '„Cooling & ammo crate recovered — rapid fire active!“',
        radioCitySave: '„Bežanija flak support active — Belgrade defended!“',
        floatCitySaved: ' · BELGRADE SAVED!',
        floatDodge: 'DODGED! +60',
        floatBombHit: 'BOMB HIT! -{dmg}%',
        floatRepair: '+{hp} REPAIR',
        floatOverdrive: 'MG OVERDRIVE!',
        floatCityProtect: 'BELGRADE DEFENSE +{pct}%'
      }
    },

    de: {
      htmlLang: 'de',
      locale: 'de-DE',
      docTitle: 'ZMAJ FIZIR 3D — Cockpit-Luftkampf über Belgrad & Zemun',
      canvasAria: '3D WebGL Cockpit Ansicht',
      factoryName: 'ФАБРИКА АЕРОПЛАНА И ХИДРОАВИОНА „ЗМАЈ“ · ЗЕМУН',
      factorySub: '3D COCKPIT-EDITION · БЕОГРАД · KRALJEVINA SHS',
      menuSubtitle: 'Cockpit-Luftkampf im Doppeldecker über Belgrad, Save & Donau',
      secAircraft: '1 · DOPPELDECKER WÄHLEN (3D-HANGAR ZEMUN)',
      highscoreLabel: 'FLUGBUCH-REKORD: {score}',
      secControls: '2 · COCKPIT-STEUERUNG',
      kbdSpace: 'LEERTASTE',
      keyPitch: 'Steigen & Sinken',
      keyRollTurn: 'Rollen & Kurvenflug',
      keyFire: 'Zwillings-MG (Darne 7,92 mm)',
      keyManeuvers: '3D-Fassrolle · <kbd>E</kbd> 3D-Looping',
      keyCam: 'Ansicht: Cockpit / Weit / Außen',
      secOptions: '3 · FLUG-OPTIONEN',
      optKeyboard: 'Tastatur',
      optMouse: 'Maus + Tastatur',
      soundOn: 'Sound: An',
      soundOff: 'Sound: Aus',
      soundPauseOn: 'Ton: An',
      soundPauseOff: 'Ton: Aus',
      pitchNormal: 'Hochziehen: Normal',
      pitchInverted: 'Hochziehen: Invertiert',
      kbDesc: 'Fliege direkt aus dem offenen Cockpit des <b>Zmaj Fizir FN</b> mit analogen Instrumenten, Propeller &amp; Stielen!',
      mouseDesc: 'Bewege die <b>Maus</b> wie einen Steuerknüppel, <b>Linksklick</b> feuert die MGs, <b>Rechtsklick</b> macht eine Fassrolle.',
      btnStart: '✦ IM COCKPIT ABHEBEN ✦',
      footerNote: 'Verteidige den 3D-Luftraum über Kalemegdan, Zemun & dem Flugplatz Bežanija.',

      viewLabels: {
        cockpit: 'COCKPIT-SICHT [C]',
        wide: 'WEIT-COCKPIT [C]',
        chase: 'AUSSENANSICHT [C]'
      },
      viewShort: {
        cockpit: 'Cockpit',
        wide: 'Weit-Cockpit',
        chase: 'Außenansicht'
      },

      hudHull: 'RUMPF',
      hudRoll: 'Fassrolle',
      hudLoop: 'Looping',
      hudWave: 'WELLE {n}',
      hudRadioTag: 'FUNK',
      hudRadioDefault: 'Bodenstation Bežanija bereit.',
      hudScore: 'PUNKTE',
      hudCombo: 'SERIE',
      hudCity: 'BELGRAD & ZEMUN',
      hudBossWarn: '⚠ FEINDLICHES ASS IM ANFLUG',
      hudBossName: 'ROTER DOPPELDECKER · FEINDLICHES ASS',
      hudOrder: 'EINSATZBEFEHL',
      hintKb: '<span><b>W/S</b> oder <b>↑/↓</b> Steigen/Sinken</span><span><b>A/D</b> oder <b>←/→</b> Kurve</span><span><b>LEER</b> MG</span><span><b>SHIFT</b> Fassrolle</span><span><b>E</b> Looping</span><span><b>C</b> Kamera</span>',
      hintMouse: '<span><b>MAUS</b> Steuern / Kurve</span><span><b>LINKSKLICK</b> MG</span><span><b>RECHTSKLICK / SHIFT</b> Fassrolle</span><span><b>E</b> Looping</span><span><b>C</b> Kamera</span>',
      btnCamTitle: 'Kamera wechseln (C)',
      btnMuteTitle: 'Ton umschalten (M)',
      btnPauseTitle: 'Pause (P / Esc)',

      dialSpeed: 'KM/H',
      dialSpeedUnit: 'KM/H',
      dialAlt: 'HÖHE M',
      dialAltUnit: 'M',
      dialHorizon: 'LIBELLE',
      dialHull: 'RUMPF',
      dialCourse: 'KURS',
      dialWarnLamp: 'ALARM',
      dialRadar: 'RADAR',
      compassCardinals: { 0: 'N', 90: 'O', 180: 'S', 270: 'W' },
      groundWarn: '⚠ BODENNÄHE — HOCHZIEHEN! ⚠',

      webglKicker: 'WEBGL NICHT VERFÜGBAR',
      webglTitle: '3D-Grafik erforderlich',
      webglDesc: 'Bitte aktiviere Hardwarebeschleunigung bzw. WebGL in deinem Browser oder nutze die 2D-Version im Verzeichnis <code>zmaj</code>.',

      pauseKicker: '3D-FLUG PAUSE',
      pauseTitle: 'Motor im Leerlauf',
      pauseDesc: 'Dein Zmaj Fizir FN hält Kurs über der Save.',
      btnResume: 'WEITERFLIEGEN',
      btnPauseCam: 'Kamera: {view}',
      btnBackHangarShort: 'ZUM HANGAR',

      reportKickerCity: 'EINSATZBERICHT · VERTEIDIGUNG GEBROCHEN',
      reportKickerPlayer: 'EINSATZBERICHT · FLUGBUCH BEŽANIJA',
      reportTitleCity: 'Belgrad & Zemun gefallen',
      reportTitlePlayer: 'Zmaj Fizir über Belgrad abgeschossen',
      reportRank: 'DIENSTGRAD: {rank}',
      statScore: 'PUNKTE',
      statWave: 'WELLE',
      statKills: 'ABSCHÜSSE',
      statCombo: 'BESTE SERIE',
      reportSummary: 'Ausweichrollen: {dodges} · Belgrad-Integrität: {city}% · Aufklärer: {recon} · Jäger: {fighter} · Bomber: {bomber} · Asse: {ace}',
      recordBadge: '★ NEUER FLUGBUCH-REKORD ★',
      btnRestart: 'ERNEUT ABHEBEN',

      statSpeed: 'Tempo',
      statAgility: 'Wendigkeit',
      statArmor: 'Panzerung',
      statFirepower: 'Feuerkraft',

      aircraft: {
        'fizir-fn': {
          tag: 'Ausgewogen',
          desc: 'Serbischer Standard-Doppeldecker aus Zemun. Ausgewogene Cockpit-Rundsicht, präzise Darne-MGs und agile Kurven.'
        },
        'fizir-light': {
          tag: 'Leichtjäger',
          desc: 'Leichter Abfangjäger für das 6. Jagdregiment. Blitzschnelle 3D-Rolle und engster Kurvenradius.'
        },
        'fizir-heavy': {
          tag: 'Gepanzert',
          desc: 'Verstahltes Gerüst & doppelte MG-Durchschlagskraft. Robust im Frontalangriff gegen Bomber.'
        }
      },

      enemies: {
        recon: { name: 'Aufklärer (He-46)', shortName: 'Aufklärer' },
        fighter: { name: 'Jagdflieger (CR.32)', shortName: 'Jäger' },
        bomber: { name: 'Sturzkampfbomber (Ju-87)', shortName: 'Bomber' },
        ace: { name: 'Feindliches Ass (Roter Doppeldecker)', shortName: 'ASS' }
      },

      waves: {
        1: {
          title: 'Aufklärung an der Save',
          subtitle: 'Feindliche Aufklärer über Belgrad abfangen',
          radio: '„Zmaj-01, hier Bodenstation Bežanija! Feindliche Aufklärer über der Save — Sichtkontakt herstellen!“'
        },
        2: {
          title: 'Alarm über Kalemegdan',
          subtitle: 'Feindjäger kreuzen über der Festung Belgrad',
          radio: '„Achtung im Cockpit, Zmaj-01! Feindjäger im Anflug auf Kalemegdan!“'
        },
        3: {
          title: 'Bomber über Zemun',
          subtitle: 'Sturzkampfbomber über der Donau rechtzeitig abfangen!',
          radio: '„Dringend! Feindliche Sturzkampfbomber im Anflug auf Zemun & Bežanija — abschießen!“'
        },
        4: {
          title: 'Duell über der Donau',
          subtitle: 'Das feindliche Ass fordert deinen Zmaj Fizir FN heraus',
          radio: '„Funkspruch Bežanija: Feindliches Ass im Luftraum! Zeig ihm serbische Doppeldecker-Kunst!“'
        },
        endlessAce: {
          title: 'Großangriff auf Belgrad',
          subtitle: 'Feindliches Ass eskortiert Bomber über Save & Donau',
          radio: '„Alarmstufe Rot! Feindliches Ass und Bomber über dem Zusammenfluss!“'
        },
        endlessNormal: {
          title: 'Luftsicherung Welle {n}',
          subtitle: 'Feindjäger durchbrechen die Donau-Luftlinie',
          radio: '„Feindwelle {n} nähert sich Belgrad — halten Sie den Himmel frei!“'
        }
      },

      ranks: {
        cadet: 'Flugkadett',
        subLt: 'Unterleutnant',
        lt: 'Oberleutnant',
        capt: 'Hauptmann der Luftwaffe',
        ace: 'Ass von Zemun',
        hero: 'Held von Belgrad'
      },

      combat: {
        waveMission: '3D-EINSATZ ÜBER BELGRAD · WELLE {n}',
        waveClearedTag: 'LUFTRAUM GESICHERT',
        waveClearedTitle: 'WELLE {n} GESICHERT',
        waveClearedSub: 'Reparatur-Bonus +{pts} Punkte',
        waveClearedFloat: 'WELLE GESICHERT +{pts}',
        radioWaveCleared: '„Ausgezeichnet geflogen, Zmaj-01! Kiste voraus — bereit machen für die nächste Welle!“',
        radioBomberSpawn: '„Achtung! Sturzkampfbomber über Belgrad gesichtet!“',
        radioAceSpawn: '„Achtung Zmaj-01! Das feindliche Ass ist im Luftraum!“',
        radioBomberDrop: '„Achtung! Bomber wirft Bomben auf Belgrad ab — abfangen!“',
        radioBomberKilled: '„Bomber vor dem Ziel zerstört! Belgrad & Zemun sind geschützt!“',
        radioAceKilled: '„Phänomenal, Zmaj-01! Das feindliche Ass stürzt brennend in die Save!“',
        radioAceTitle: 'ASS BESIEGT',
        radioAceSub: 'ROTER DOPPELDECKER ABGESCHOSSEN',
        radioAcePts: '+{pts} Punkte für Belgrad!',
        radioPlayerDown: '„Zmaj-01 schwer getroffen! Flug abgebrochen.“',
        radioHeavyDamage: '„Starke Rauchentwicklung im Cockpit! Rumpf kritisch!“',
        radioBombImpact: '„Bombentreffer in Belgrad/Zemun! Verteidigung sinkt — Bomber abschießen!“',
        radioRepair: '„Feldreparatur geborgen! Rumpf wieder einsatzbereit.“',
        radioOverdrive: '„Kühlwasser & Munition geborgen — Schnellfeuer aktiv!“',
        radioCitySave: '„Flak-Unterstützung Bežanija aktiv — Belgrad verteidigt!“',
        floatCitySaved: ' · BELGRAD GERETTET!',
        floatDodge: 'AUSGEWICHEN! +60',
        floatBombHit: 'BOMBENTREFFER! -{dmg}%',
        floatRepair: '+{hp} REPARATUR',
        floatOverdrive: 'MG-ÜBERLADUNG!',
        floatCityProtect: 'BELGRAD-SCHUTZ +{pct}%'
      }
    }
  };

  const listeners = [];
  let currentLang = DEFAULT_LANG;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) {
      currentLang = saved;
    }
  } catch (_) {}

  function getLang() {
    return currentLang;
  }

  function getLocale() {
    return DICT[currentLang].locale || 'sr-Latn-RS';
  }

  function t(key, params = null) {
    const parts = key.split('.');
    let val = DICT[currentLang];
    for (const p of parts) {
      val = val && val[p] !== undefined ? val[p] : undefined;
    }
    if (val === undefined) {
      val = DICT.sr;
      for (const p of parts) {
        val = val && val[p] !== undefined ? val[p] : key;
      }
    }
    if (typeof val !== 'string') return val;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        val = val.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return val;
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    currentLang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
    document.documentElement.lang = DICT[lang].htmlLang;
    document.title = DICT[lang].docTitle;
    listeners.forEach((fn) => fn(lang));
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  function applyDom(root = document) {
    document.documentElement.lang = DICT[currentLang].htmlLang;
    document.title = DICT[currentLang].docTitle;
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const txt = t(el.getAttribute('data-i18n-title'));
      el.setAttribute('title', txt);
      el.setAttribute('aria-label', txt);
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    root.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang-btn') === currentLang);
    });
  }

  return {
    DEFAULT_LANG,
    SUPPORTED,
    getLang,
    getLocale,
    setLang,
    t,
    onChange,
    applyDom
  };
})();

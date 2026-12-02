/* =========================================================
   Archimedes' Botenlab — Internationalization (NL-BE / EN)
   Default: Nederlands (Vlaams), kindvriendelijk (9 jaar)
   ========================================================= */
(function (global) {
  'use strict';

  function fmt(num, lang) {
    const rounded = Math.round(num * 10) / 10;
    const str = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    return lang === 'nl' ? str.replace('.', ',') : str;
  }

  const STRINGS = {
    nl: {
      htmlLang: 'nl-BE',
      pageTitle: "Archimedes' Botenlab — Drijven & Zinken Spel",
      brandTitle: "Archimedes' Botenlab",
      stepBoat: 'Kies boot',
      stepLoad: 'Laad gewicht',
      stepDiscover: 'Ontdek!',
      newRunBtn: '↻ Opnieuw',
      newRunTitle: 'Begin een nieuw proefje',
      missionsBtnTitle: 'Ontdekkingsmissies',
      guideBtnTitle: 'Hoe werkt de Wet van Archimedes?',
      soundBtnTitle: 'Geluid aan of uit',

      // Boats
      boatSectionTitle: '⛵ Kies je boot',
      liquidSectionTitle: '🌊 Kies het water',
      boats: {
        canoe: { name: 'Kano', desc: 'Klein (max 6 L)' },
        rowboat: { name: 'Roeiboot', desc: 'Middel (max 12 L)' },
        ship: { name: 'Vrachtschip', desc: 'Groot (max 20 L)' },
      },
      liquids: {
        fresh: { name: 'Zoet water', short: 'Zoet', densityLabel: '1 L = 1 kg' },
        salty: { name: 'Zoute zee', short: 'Zout', densityLabel: '1 L = 1,25 kg' },
        oil: { name: 'Lichte olie', short: 'Olie', densityLabel: '1 L = 0,8 kg' },
      },

      // Cargo items
      dockTitle: '📦 Sleep of tik om spulletjes in de boot te laden:',
      dockHint: 'Tik op een spulletje in de boot om het er weer uit te halen!',
      cargo: {
        duck: { name: 'Badeendje', short: 'Eend' },
        apples: { name: 'Appelmand', short: 'Appels' },
        cat: { name: 'Slapend katje', short: 'Katje' },
        pumpkin: { name: 'Pompoen', short: 'Pompoen' },
        chest: { name: 'Schatkist', short: 'Schat' },
        anchor: { name: 'Anker', short: 'Anker' },
      },

      // Stage SVG labels & buttons
      beakerTitle: 'MAATBEKER',
      beakerSub: 'Weggeduwd water',
      beakerPush: (kg) => `= ${fmt(kg, 'nl')} kg duwkracht`,
      beakerLiters: (l) => `${fmt(l, 'nl')} L`,
      dropHint: 'Laat los in de boot!',
      arrowDown: (kg) => `⬇️ ${fmt(kg, 'nl')} kg`,
      arrowUp: (kg) => `⬆️ ${fmt(kg, 'nl')} kg`,
      rimWarning: 'RAND!',
      btnRescue: '🛟 Boot redden!',
      btnEmpty: '🧹 Leegmaken',
      btnArrowsOn: '↕️ Krachten: AAN',
      btnArrowsOff: '↕️ Krachten: UIT',
      statusFloating: (cur, max) => `⛵ Drijft! ${fmt(cur, 'nl')} / ${fmt(max, 'nl')} kg`,
      statusNear: (rem) => `⚠️ Op het randje! Nog ${fmt(rem, 'nl')} kg over`,
      statusExact: '🎯 Precies op het randje! Super knap!',
      statusSunk: (cur, max) => `💦 Gezonken! ${fmt(cur, 'nl')} kg is zwaarder dan ${fmt(max, 'nl')} kg!`,

      // Right panel (Balance & Dashboard)
      balanceTitle: '⚖️ De Weegschaal van Archimedes',
      balanceDownLabel: 'Gewicht omlaag',
      balanceUpLabel: 'Duwkracht water',
      balanceMaxLabel: (max) => `Max: ${fmt(max, 'nl')} kg`,
      balanceStateFloat: '✨ In evenwicht — De boot drijft!',
      balanceStateEdge: '⚖️ Precies in evenwicht op het randje!',
      balanceStateSunk: '💦 Gewicht wint — De boot zinkt!',
      meterTitle: '💧 Hoeveel water duwt de boot opzij?',
      meterMaxTag: (maxL) => `Max ${fmt(maxL, 'nl')} L`,
      meterSub: (dispL, maxL, dens, pushKg) =>
        `${fmt(dispL, 'nl')} van ${fmt(maxL, 'nl')} liter weggeduwd  •  ${fmt(dispL, 'nl')} L × ${fmt(dens, 'nl')} kg/L = ${fmt(pushKg, 'nl')} kg duwkracht`,
      equationBoat: (boatKg, cargoKg, totalKg) =>
        `Boot (${fmt(boatKg, 'nl')} kg) + Lading (${fmt(cargoKg, 'nl')} kg) = <strong>${fmt(totalKg, 'nl')} kg</strong>`,
      loadedTitle: '🧺 In de boot:',
      loadedEmpty: 'Nog leeg! Sleep of tik onderaan op een spulletje.',
      boatFullToast: 'De boot zit al helemaal vol met 10 spulletjes!',

      // Archimedes character tips
      tipWelcome:
        'Hoi! Ik ben <strong>Archimedes</strong>! Sleep een spulletje in de boot en kijk wat er met de <strong>maatbeker</strong> gebeurt!',
      tipLoadedFloat: (itemName, itemKg, dispL, pushKg) =>
        `Plons! <strong>${itemName} (${fmt(itemKg, 'nl')} kg)</strong> erin! De boot zakt dieper en duwt nu <strong>${fmt(dispL, 'nl')} liter</strong> water opzij (= <strong>${fmt(pushKg, 'nl')} kg</strong> duwkracht)!`,
      tipLoadedNear: (remKg) =>
        `Oeh, spannend! Het water komt bijna aan de rand — er past nog maar <strong>${fmt(remKg, 'nl')} kg</strong> bij!`,
      tipLoadedExact: (maxKg) =>
        `<strong>EUREKA!</strong> Precies <strong>${fmt(maxKg, 'nl')} kg</strong>! Het water duwt net hard genoeg terug om de boot te laten drijven!`,
      tipSunk: (totalKg, maxKg) =>
        `Blub blub! <strong>${fmt(totalKg, 'nl')} kg</strong> is te zwaar! De boot kan maar <strong>${fmt(maxKg, 'nl')} kg</strong> water opzij duwen. Haal iets weg, kies een grotere boot of probeer <strong>Zoute zee</strong>!`,
      tipRemovedFloat: (itemName, totalKg) =>
        `<strong>${itemName}</strong> eruit! De boot weegt nu <strong>${fmt(totalKg, 'nl')} kg</strong> en komt weer een stukje hoger!`,
      tipRescued:
        'Hoera, de boot is gered en drijft weer! Probeer opnieuw en kijk goed naar de maatbeker!',
      tipSwitchedBoat: (boatName, boatKg, maxL, maxKg) =>
        `Nieuwe boot: <strong>${boatName}</strong> (weegt ${fmt(boatKg, 'nl')} kg)! Omdat ze <strong>${fmt(maxL, 'nl')} liter</strong> water opzij kan duwen, draagt ze tot <strong>${fmt(maxKg, 'nl')} kg</strong>!`,
      tipSwitchedLiquidSaltyFloat: (maxKg) =>
        `<strong>EUREKA!</strong> Zout water is zwaarder (1,25 kg per liter) en duwt harder omhoog! De boot kan nu <strong>${fmt(maxKg, 'nl')} kg</strong> dragen en komt weer boven!`,
      tipSwitchedLiquidSalty: (maxKg) =>
        `<strong>Zoute zee!</strong> Elke liter zout water weegt 1,25 kg — dus de boot drijft hoger en draagt nu tot <strong>${fmt(maxKg, 'nl')} kg</strong>!`,
      tipSwitchedLiquidOil: (maxKg) =>
        `<strong>Lichte olie!</strong> Olie is lichter dan water (0,8 kg per liter), dus ze duwt minder hard terug — max <strong>${fmt(maxKg, 'nl')} kg</strong>!`,
      tipSwitchedLiquidFresh: (maxKg) =>
        `<strong>Zoet water!</strong> Precies 1 kg per liter — deze boot kan hier tot <strong>${fmt(maxKg, 'nl')} kg</strong> dragen!`,
      tipLiquidSunk: (liquidName, totalKg, maxKg) =>
        `Oeps! In <strong>${liquidName}</strong> kan het water maar <strong>${fmt(maxKg, 'nl')} kg</strong> terugduwen — en je boot weegt <strong>${fmt(totalKg, 'nl')} kg</strong>, dus ze zinkt!`,
      tipEmptied: (boatKg, dispL) =>
        `De boot is weer leeg! Ze weegt zelf <strong>${fmt(boatKg, 'nl')} kg</strong> en duwt <strong>${fmt(dispL, 'nl')} L</strong> water opzij.`,

      // Missions modal
      missionsTitle: '⭐ Ontdekkingsmissies',
      starEarned: (title) => `Ster verdiend: ${title}!`,
      missions: {
        first_load: {
          title: 'Eerste Lading',
          desc: 'Zet een spulletje in de boot en zie het water in de maatbeker stijgen.',
        },
        edge_master: {
          title: 'Precies op het Randje!',
          desc: 'Laad een boot in zoet water tot precies het maximum (0 kg over) zonder dat ze zinkt!',
        },
        oops_rescue: {
          title: 'Blub blub & Redding',
          desc: 'Laat een boot zinken door te veel gewicht, en red haar daarna weer!',
        },
        big_ship: {
          title: 'Groot Schip, Grote Schat',
          desc: 'Kies het Vrachtschip en laat minstens 14 kg lading veilig drijven!',
        },
        salty_magic: {
          title: 'Wonder van de Zoute Zee',
          desc: 'Laat een boot zinken in zoet water, en klik dan op Zoute zee zodat ze weer gaat drijven!',
        },
      },

      // Guide modal
      guideTitle: '🛁 Hoe werkt de Wet van Archimedes?',
      guideCards: [
        {
          h: '1. De boot duwt water opzij!',
          p: 'Als je een boot in het water legt, neemt ze plaats in. Het water dat opzij wordt geduwd, loopt bij ons in de <strong>maatbeker</strong>. Hoe zwaarder de boot, hoe dieper ze zakt en hoe meer water er in de maatbeker komt!',
        },
        {
          h: '2. Het water duwt even hard terug!',
          p: 'Dit ontdekte de Griekse uitvinder <strong>Archimedes</strong> in zijn bad en hij riep <em>“Eureka!”</em>: het water duwt omhoog met precies het gewicht van het weggeduwde water. Omdat <strong>1 liter gewoon water 1 kg weegt</strong>, duwt een boot van 7 kg precies 7 liter water opzij!',
        },
        {
          h: '3. Wanneer zinkt een boot?',
          p: 'Elke boot heeft een rand. Als het gewicht groter wordt dan het water dat in de vorm van de boot past, stroomt het water over de rand. Het water kan niet harder meer terugduwen: <strong>⬇️ gewicht &gt; ⬆️ duwkracht → PLONS, ze zinkt!</strong>',
        },
        {
          h: '4. Waarom blijft een gigantisch schip toch drijven?',
          p: 'Het Vrachtschip is zelf zwaarder dan de Kano, maar het is ook <strong>veel groter en hol</strong>! Daardoor kan het veel meer liters water opzij duwen en enorme schatten dragen.',
        },
        {
          h: '5. Waarom drijf je makkelijker in zout water?',
          p: 'Zout water is zwaarder dan zoet water (1,25 kg per liter in plaats van 1 kg). Daardoor duwt elke liter zout water <strong>harder terug omhoog</strong> — net zoals in de Dode Zee!',
        },
      ],
    },

    en: {
      htmlLang: 'en',
      pageTitle: "Archimedes' Boat Lab — Float & Sink Game",
      brandTitle: "Archimedes' Boat Lab",
      stepBoat: 'Pick Boat',
      stepLoad: 'Load Weight',
      stepDiscover: 'Discover!',
      newRunBtn: '↻ Reset',
      newRunTitle: 'Start a New Experiment',
      missionsBtnTitle: 'Discovery Missions',
      guideBtnTitle: "How Archimedes' Principle Works",
      soundBtnTitle: 'Toggle Sound',

      boatSectionTitle: '⛵ Pick Your Boat',
      liquidSectionTitle: '🌊 Pick the Liquid',
      boats: {
        canoe: { name: 'Canoe', desc: 'Small (max 6 L)' },
        rowboat: { name: 'Rowboat', desc: 'Medium (max 12 L)' },
        ship: { name: 'Cargo Ship', desc: 'Big (max 20 L)' },
      },
      liquids: {
        fresh: { name: 'Fresh Water', short: 'Fresh', densityLabel: '1 L = 1 kg' },
        salty: { name: 'Salty Sea', short: 'Salty', densityLabel: '1 L = 1.25 kg' },
        oil: { name: 'Light Oil', short: 'Oil', densityLabel: '1 L = 0.8 kg' },
      },

      dockTitle: '📦 Drag or tap items to load the boat:',
      dockHint: 'Tap any item inside the boat to take it back out!',
      cargo: {
        duck: { name: 'Rubber Duck', short: 'Duck' },
        apples: { name: 'Apple Basket', short: 'Apples' },
        cat: { name: 'Sleepy Cat', short: 'Cat' },
        pumpkin: { name: 'Pumpkin', short: 'Pumpkin' },
        chest: { name: 'Treasure Chest', short: 'Treasure' },
        anchor: { name: 'Iron Anchor', short: 'Anchor' },
      },

      beakerTitle: 'BEAKER',
      beakerSub: 'Displaced water',
      beakerPush: (kg) => `= ${fmt(kg, 'en')} kg push up`,
      beakerLiters: (l) => `${fmt(l, 'en')} L`,
      dropHint: 'Drop into the boat!',
      arrowDown: (kg) => `⬇️ ${fmt(kg, 'en')} kg`,
      arrowUp: (kg) => `⬆️ ${fmt(kg, 'en')} kg`,
      rimWarning: 'RIM!',
      btnRescue: '🛟 Rescue Boat!',
      btnEmpty: '🧹 Empty Boat',
      btnArrowsOn: '↕️ Forces: ON',
      btnArrowsOff: '↕️ Forces: OFF',
      statusFloating: (cur, max) => `⛵ Floating! ${fmt(cur, 'en')} / ${fmt(max, 'en')} kg`,
      statusNear: (rem) => `⚠️ Almost full! Only ${fmt(rem, 'en')} kg left`,
      statusExact: '🎯 Right on the edge! Amazing balance!',
      statusSunk: (cur, max) => `💦 Sunk! ${fmt(cur, 'en')} kg is heavier than ${fmt(max, 'en')} kg!`,

      balanceTitle: '⚖️ Archimedes Balance Scale',
      balanceDownLabel: 'Weight Down',
      balanceUpLabel: 'Water Push Up',
      balanceMaxLabel: (max) => `Max: ${fmt(max, 'en')} kg`,
      balanceStateFloat: '✨ Balanced — The boat floats!',
      balanceStateEdge: '⚖️ Perfectly balanced at the limit!',
      balanceStateSunk: '💦 Weight wins — The boat sinks!',
      meterTitle: '💧 How much water does the boat push aside?',
      meterMaxTag: (maxL) => `Max ${fmt(maxL, 'en')} L`,
      meterSub: (dispL, maxL, dens, pushKg) =>
        `${fmt(dispL, 'en')} of ${fmt(maxL, 'en')} liters displaced  •  ${fmt(dispL, 'en')} L × ${fmt(dens, 'en')} kg/L = ${fmt(pushKg, 'en')} kg push`,
      equationBoat: (boatKg, cargoKg, totalKg) =>
        `Boat (${fmt(boatKg, 'en')} kg) + Cargo (${fmt(cargoKg, 'en')} kg) = <strong>${fmt(totalKg, 'en')} kg</strong>`,
      loadedTitle: '🧺 Inside the boat:',
      loadedEmpty: 'Empty! Drag or tap an item below to load it.',
      boatFullToast: 'The boat already holds 10 items!',

      tipWelcome:
        'Hi! I’m <strong>Archimedes</strong>! Drag an item into the boat and watch what happens to the <strong>measuring beaker</strong>!',
      tipLoadedFloat: (itemName, itemKg, dispL, pushKg) =>
        `Splash! <strong>${itemName} (${fmt(itemKg, 'en')} kg)</strong> aboard! The boat sinks deeper and pushes <strong>${fmt(dispL, 'en')} liters</strong> of water aside (= <strong>${fmt(pushKg, 'en')} kg</strong> push up)!`,
      tipLoadedNear: (remKg) =>
        `Ooh, close! The water is almost at the rim — only <strong>${fmt(remKg, 'en')} kg</strong> left!`,
      tipLoadedExact: (maxKg) =>
        `<strong>EUREKA!</strong> Exactly <strong>${fmt(maxKg, 'en')} kg</strong>! The water pushes up just enough to keep the boat afloat!`,
      tipSunk: (totalKg, maxKg) =>
        `Blub blub! <strong>${fmt(totalKg, 'en')} kg</strong> is too heavy! The boat can only push <strong>${fmt(maxKg, 'en')} kg</strong> of water aside. Remove cargo, pick a bigger boat, or try <strong>Salty Sea</strong>!`,
      tipRemovedFloat: (itemName, totalKg) =>
        `Removed <strong>${itemName}</strong>! The boat now weighs <strong>${fmt(totalKg, 'en')} kg</strong> and floats higher again!`,
      tipRescued:
        'Hooray, boat rescued! Try loading again and watch the beaker rise!',
      tipSwitchedBoat: (boatName, boatKg, maxL, maxKg) =>
        `New boat: <strong>${boatName}</strong> (weighs ${fmt(boatKg, 'en')} kg)! Because it can push <strong>${fmt(maxL, 'en')} liters</strong> of water aside, it carries up to <strong>${fmt(maxKg, 'en')} kg</strong>!`,
      tipSwitchedLiquidSaltyFloat: (maxKg) =>
        `<strong>EUREKA!</strong> Salty water is heavier (1.25 kg per liter) and pushes harder upward! Now the boat can hold <strong>${fmt(maxKg, 'en')} kg</strong> and rises back up!`,
      tipSwitchedLiquidSalty: (maxKg) =>
        `<strong>Salty Sea!</strong> Each liter weighs 1.25 kg — the boat floats higher and carries up to <strong>${fmt(maxKg, 'en')} kg</strong>!`,
      tipSwitchedLiquidOil: (maxKg) =>
        `<strong>Light Oil!</strong> Oil is lighter than water (0.8 kg per liter), so it pushes less upward — max <strong>${fmt(maxKg, 'en')} kg</strong>!`,
      tipSwitchedLiquidFresh: (maxKg) =>
        `<strong>Fresh Water!</strong> Exactly 1 kg per liter — this boat can carry up to <strong>${fmt(maxKg, 'en')} kg</strong> here!`,
      tipLiquidSunk: (liquidName, totalKg, maxKg) =>
        `Oops! In <strong>${liquidName}</strong>, the liquid can only push <strong>${fmt(maxKg, 'en')} kg</strong> up — your boat weighs <strong>${fmt(totalKg, 'en')} kg</strong>, so it sinks!`,
      tipEmptied: (boatKg, dispL) =>
        `Boat is empty again! The hull itself weighs <strong>${fmt(boatKg, 'en')} kg</strong> and pushes <strong>${fmt(dispL, 'en')} L</strong> of water aside.`,

      missionsTitle: '⭐ Discovery Missions',
      starEarned: (title) => `Star Earned: ${title}!`,
      missions: {
        first_load: {
          title: 'First Cargo',
          desc: 'Place an item into the boat and watch the water rise in the measuring beaker.',
        },
        edge_master: {
          title: 'Right on the Edge!',
          desc: 'Load a boat in fresh water to its exact maximum (0 kg left) without sinking!',
        },
        oops_rescue: {
          title: 'Splash & Rescue',
          desc: 'Make a boat sink by adding too much weight, then rescue it!',
        },
        big_ship: {
          title: 'Big Ship, Big Treasure',
          desc: 'Pick the Cargo Ship and float at least 14 kg of cargo safely!',
        },
        salty_magic: {
          title: 'Salty Sea Magic',
          desc: 'Sink a boat in fresh water, then switch to Salty Sea so it floats back up!',
        },
      },

      guideTitle: "🛁 How Archimedes' Principle Works",
      guideCards: [
        {
          h: '1. The boat pushes water aside!',
          p: 'When a boat sits in water, it takes up space. The water it pushes aside spills into our <strong>measuring beaker</strong>. Heavier boat = deeper float = more water in the beaker!',
        },
        {
          h: '2. Water pushes back just as hard!',
          p: 'The Greek scientist <strong>Archimedes</strong> discovered this in his bathtub and shouted <em>“Eureka!”</em>: water pushes upward with the exact weight of the displaced water. Since <strong>1 liter of fresh water weighs 1 kg</strong>, a 7 kg boat pushes 7 liters of water aside!',
        },
        {
          h: '3. When does a boat sink?',
          p: 'Every boat has a rim. When total weight is greater than the maximum water the hull can push aside, water pours over the rim and cannot push any harder: <strong>⬇️ weight &gt; ⬆️ upward push → SPLASH, it sinks!</strong>',
        },
        {
          h: '4. How can a huge heavy ship float?',
          p: 'The Cargo Ship weighs more than the Canoe, but it is also <strong>much wider and hollow</strong>! So it can displace way more liters of water and carry giant treasures.',
        },
        {
          h: '5. Why is it easier to float in salty water?',
          p: 'Salty water is heavier than fresh water (1.25 kg per liter instead of 1 kg). So every liter of salty water pushes <strong>harder upward</strong> — just like in the Dead Sea!',
        },
      ],
    },
  };

  function readSavedLang() {
    try {
      const saved = global.localStorage && global.localStorage.getItem('archimedesBoatLabLang');
      if (saved && STRINGS[saved]) return saved;
    } catch (_) {}
    return null;
  }

  let currentLang = readSavedLang() || 'nl';

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    if (!STRINGS[lang]) return currentLang;
    currentLang = lang;
    try {
      if (global.localStorage) global.localStorage.setItem('archimedesBoatLabLang', lang);
    } catch (_) {}
    return currentLang;
  }

  // Inside Schoolwijs, saved values only arrive after connect(): read them again then.
  function restoreLang(fallback) {
    const lang = readSavedLang() || fallback;
    if (STRINGS[lang]) currentLang = lang;
    return currentLang;
  }

  function dict() {
    return STRINGS[currentLang] || STRINGS.nl;
  }

  function formatNum(num) {
    return fmt(num, currentLang);
  }

  global.ArchimedesI18n = {
    STRINGS,
    getLang,
    setLang,
    restoreLang,
    dict,
    formatNum,
  };
})(window);

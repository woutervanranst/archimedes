/* =========================================================
   Archimedes' Botenlab — Interactive Game Controller
   Drag & drop + tap cargo, animated Pazu boats, overflow
   beaker, spring buoyancy physics, and Discovery Missions
   ========================================================= */
(function (global) {
  'use strict';

  const I18n = global.ArchimedesI18n;
  const AudioFX = global.ArchimedesAudio;
  const Physics = global.ArchimedesPhysics;
  const BalanceClass = global.ArchimedesBalance;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WATERLINE_Y = 212;
  const TANK_BOTTOM_Y = 364;
  const BOAT_CENTER_X = 289;
  const BEAKER_BOTTOM_Y = 370;
  const BEAKER_SPAN_H = 118;

  const MISSION_IDS = ['first_load', 'edge_master', 'oops_rescue', 'big_ship', 'salty_magic'];

  // Schoolwijs SDK (optional): inside the speler it records milestones and progress.
  const schoolwijs = global.Schoolwijs ? global.Schoolwijs.connect() : null;
  function withSchoolwijs(fn) {
    if (schoolwijs) schoolwijs.then(fn).catch((err) => console.warn('Schoolwijs:', err));
  }

  function d() {
    return I18n.dict();
  }

  function fmt(n) {
    return I18n.formatNum(n);
  }

  /* =========================================================
     CUTE PAZU VECTOR CARGO ARTWORK (shared across dock,
     drag ghost, and inside the SVG boat!)
     ========================================================= */
  function cargoSvgMarkup(type) {
    switch (type) {
      case 'duck':
        return `
          <g>
            <ellipse cx="0" cy="7" rx="14" ry="9.5" fill="#FFD93D" stroke="#4A3528" stroke-width="2.4"/>
            <path d="M-14 5Q-18 0 -11 -1" fill="#FFD93D" stroke="#4A3528" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="8" cy="-5" r="8.2" fill="#FFE066" stroke="#4A3528" stroke-width="2.4"/>
            <path d="M14 -5L21 -3.5L14 -1Z" fill="#FF9F43" stroke="#4A3528" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="10.5" cy="-6.8" r="1.7" fill="#4A3528"/>
            <circle cx="11.1" cy="-7.4" r="0.6" fill="#FFFFFF"/>
            <path d="M-5 5Q1 2 5 7Q0 11 -5 8Z" fill="#FFC928" stroke="#4A3528" stroke-width="1.8"/>
          </g>`;
      case 'apples':
        return `
          <g>
            <circle cx="-6" cy="-4" r="7" fill="#FF6B6B" stroke="#4A3528" stroke-width="2.2"/>
            <circle cx="6" cy="-4" r="7" fill="#FF5252" stroke="#4A3528" stroke-width="2.2"/>
            <circle cx="0" cy="-7" r="7.2" fill="#FF7B7B" stroke="#4A3528" stroke-width="2.2"/>
            <ellipse cx="3" cy="-14.5" rx="3.5" ry="2" transform="rotate(-25 3 -14.5)" fill="#4CD3A9" stroke="#4A3528" stroke-width="1.6"/>
            <path d="M-15 0H15L11.5 14H-11.5Z" fill="#E8A964" stroke="#4A3528" stroke-width="2.4" stroke-linejoin="round"/>
            <line x1="-13" y1="6" x2="13" y2="6" stroke="#B97837" stroke-width="2"/>
            <line x1="-5" y1="0" x2="-4" y2="14" stroke="#B97837" stroke-width="1.8"/>
            <line x1="5" y1="0" x2="4" y2="14" stroke="#B97837" stroke-width="1.8"/>
          </g>`;
      case 'cat':
        return `
          <g>
            <path d="M-13 -4L-11 -16L-3 -9Z" fill="#FFB370" stroke="#4A3528" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M13 -4L11 -16L3 -9Z" fill="#FFB370" stroke="#4A3528" stroke-width="2.2" stroke-linejoin="round"/>
            <ellipse cx="0" cy="4" rx="15.5" ry="12" fill="#FFB370" stroke="#4A3528" stroke-width="2.4"/>
            <ellipse cx="0" cy="7" rx="9" ry="6.5" fill="#FFF3DF"/>
            <path d="M-8 -1Q-5 2 -2 -1" stroke="#4A3528" stroke-width="2" fill="none" stroke-linecap="round"/>
            <path d="M2 -1Q5 2 8 -1" stroke="#4A3528" stroke-width="2" fill="none" stroke-linecap="round"/>
            <polygon points="0,2 -2.2,4.5 2.2,4.5" fill="#FF8585"/>
            <ellipse cx="-10" cy="2.5" rx="2.2" ry="1.3" fill="#FF9E9E"/>
            <ellipse cx="10" cy="2.5" rx="2.2" ry="1.3" fill="#FF9E9E"/>
            <path d="M13 10Q20 8 18 1" stroke="#4A3528" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M13 10Q20 8 18 1" stroke="#FF9F43" stroke-width="1.6" fill="none" stroke-linecap="round"/>
          </g>`;
      case 'pumpkin':
        return `
          <g>
            <path d="M-2 -12Q0 -19 5 -18" stroke="#2BB68A" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M-2 -12Q0 -19 5 -18" stroke="#4A3528" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            <ellipse cx="-8" cy="2" rx="9.5" ry="13.5" fill="#FF8C42" stroke="#4A3528" stroke-width="2.3"/>
            <ellipse cx="8" cy="2" rx="9.5" ry="13.5" fill="#FF8C42" stroke="#4A3528" stroke-width="2.3"/>
            <ellipse cx="0" cy="2" rx="9" ry="14" fill="#FFA45B" stroke="#4A3528" stroke-width="2.3"/>
            <circle cx="-4" cy="0" r="1.6" fill="#4A3528"/>
            <circle cx="4" cy="0" r="1.6" fill="#4A3528"/>
            <path d="M-3 4.5Q0 7 3 4.5" stroke="#4A3528" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          </g>`;
      case 'chest':
        return `
          <g>
            <rect x="-16" y="-11" width="32" height="10" rx="5" fill="#D98A42" stroke="#4A3528" stroke-width="2.4"/>
            <rect x="-15" y="-3" width="30" height="17" rx="3" fill="#B86B2B" stroke="#4A3528" stroke-width="2.4"/>
            <rect x="-15" y="-4" width="30" height="4.5" fill="#FFD93D" stroke="#4A3528" stroke-width="2"/>
            <rect x="-4" y="-5" width="8" height="9" rx="2.5" fill="#FFE46B" stroke="#4A3528" stroke-width="2.1"/>
            <circle cx="0" cy="-0.5" r="1.6" fill="#4A3528"/>
            <polygon points="-9,-14 -7,-11 -9,-8 -11,-11" fill="#54B8FF" stroke="#4A3528" stroke-width="1.3"/>
            <polygon points="9,-15 11.5,-11.5 9,-8 6.5,-11.5" fill="#FF6B6B" stroke="#4A3528" stroke-width="1.3"/>
          </g>`;
      case 'anchor':
      default:
        return `
          <g>
            <circle cx="0" cy="-12" r="4.8" fill="none" stroke="#4A3528" stroke-width="3.6"/>
            <circle cx="0" cy="-12" r="4.8" fill="none" stroke="#9EB4CC" stroke-width="1.8"/>
            <line x1="0" y1="-7" x2="0" y2="12" stroke="#4A3528" stroke-width="6.2" stroke-linecap="round"/>
            <line x1="0" y1="-7" x2="0" y2="12" stroke="#7F97B3" stroke-width="3.4" stroke-linecap="round"/>
            <line x1="-10" y1="-3" x2="10" y2="-3" stroke="#4A3528" stroke-width="5.6" stroke-linecap="round"/>
            <line x1="-10" y1="-3" x2="10" y2="-3" stroke="#9EB4CC" stroke-width="3" stroke-linecap="round"/>
            <path d="M-14 4C-14 14 -6 16 0 13C6 16 14 14 14 4" fill="none" stroke="#4A3528" stroke-width="6" stroke-linecap="round"/>
            <path d="M-14 4C-14 14 -6 16 0 13C6 16 14 14 14 4" fill="none" stroke="#7F97B3" stroke-width="3.2" stroke-linecap="round"/>
            <polygon points="-17,5 -11,0 -11,8" fill="#9EB4CC" stroke="#4A3528" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="17,5 11,0 11,8" fill="#9EB4CC" stroke="#4A3528" stroke-width="1.8" stroke-linejoin="round"/>
          </g>`;
    }
  }

  /* =========================================================
     PAZU VECTOR BOAT HULLS (Top rim = local y 0, keel = +hullHeight)
     ========================================================= */
  function boatHullSvgMarkup(boatId, isSunk, isNearLimit, rimLabel) {
    const boat = Physics.BOATS[boatId];
    const hw = boat.hullWidth / 2;
    const h = boat.hullHeight;
    const rimColor = isSunk ? '#E04848' : isNearLimit ? '#FF9F43' : '#FFFDF8';

    if (boatId === 'canoe') {
      return `
        <g>
          <!-- Interior deck shadow -->
          <ellipse cx="0" cy="4" rx="${hw - 12}" ry="9" fill="#C97428" stroke="#4A3528" stroke-width="2.6"/>
          <!-- Canoe outer hull -->
          <path d="M${-hw - 8} -6 Q${-hw + 6} ${h} 0 ${h} Q${hw - 6} ${h} ${hw + 8} -6 Q${hw - 20} 5 0 5 Q${-hw + 20} 5 ${-hw - 8} -6 Z"
                fill="${boat.colorMain}" stroke="#4A3528" stroke-width="3.4" stroke-linejoin="round"/>
          <!-- Candy stripe -->
          <path d="M${-hw + 14} 22 Q0 29 ${hw - 14} 22" fill="none" stroke="#FFD93D" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M${-hw + 14} 22 Q0 29 ${hw - 14} 22" fill="none" stroke="#4A3528" stroke-width="1.6" stroke-dasharray="1 10" stroke-linecap="round"/>
          <!-- Top rim danger guide -->
          <path d="M${-hw - 4} -3 Q0 7 ${hw + 4} -3" fill="none" stroke="${rimColor}" stroke-width="4.5" stroke-linecap="round"/>
          <!-- Cute face -->
          ${boatFaceMarkup(0, 34, isSunk, isNearLimit)}
          <!-- Boat own weight badge (high on hull so always readable!) -->
          <g transform="translate(0, 14)">
            <rect x="-26" y="-8.5" width="52" height="16.5" rx="8.2" fill="#FFFDF8" stroke="#4A3528" stroke-width="2"/>
            <text x="0" y="3" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4A3528" font-family="Fredoka, sans-serif">🛶 1 kg</text>
          </g>
        </g>`;
    }

    if (boatId === 'ship') {
      return `
        <g>
          <!-- Cute Captain Cabin on back-left (doesn't block cargo!) -->
          <g transform="translate(${-hw + 48}, -34)">
            <rect x="-26" y="0" width="52" height="36" rx="10" fill="#FFFDF8" stroke="#4A3528" stroke-width="3"/>
            <rect x="-30" y="-6" width="60" height="10" rx="5" fill="#FF6B6B" stroke="#4A3528" stroke-width="2.6"/>
            <rect x="6" y="-22" width="14" height="18" rx="4" fill="#FFD93D" stroke="#4A3528" stroke-width="2.4"/>
            <rect x="6" y="-16" width="14" height="5" fill="#FF6B6B"/>
            <circle cx="-10" cy="17" r="6" fill="#74C8FF" stroke="#4A3528" stroke-width="2.2"/>
            <circle cx="10" cy="17" r="6" fill="#74C8FF" stroke="#4A3528" stroke-width="2.2"/>
          </g>
          <!-- Deck interior -->
          <rect x="${-hw + 8}" y="-4" width="${boat.hullWidth - 16}" height="14" rx="6" fill="#2A7AC2" stroke="#4A3528" stroke-width="2.6"/>
          <!-- Big Cargo Ship Hull -->
          <path d="M${-hw - 6} 0 L${hw + 14} 0 Q${hw + 6} ${h} ${hw - 36} ${h} L${-hw + 24} ${h} Q${-hw - 6} ${h} ${-hw - 6} 0 Z"
                fill="${boat.colorMain}" stroke="#4A3528" stroke-width="3.6" stroke-linejoin="round"/>
          <!-- Lower red anti-fouling hull paint -->
          <path d="M${-hw + 4} ${h - 24} L${hw - 2} ${h - 24} Q${hw - 8} ${h} ${hw - 36} ${h} L${-hw + 24} ${h} Q${-hw + 8} ${h} ${-hw + 4} ${h - 24} Z"
                fill="#FF6B6B" stroke="#4A3528" stroke-width="2.6"/>
          <!-- Portholes -->
          <circle cx="-86" cy="30" r="8.5" fill="#FFF8D6" stroke="#4A3528" stroke-width="2.5"/>
          <circle cx="86" cy="30" r="8.5" fill="#FFF8D6" stroke="#4A3528" stroke-width="2.5"/>
          <circle cx="122" cy="30" r="7.5" fill="#FFF8D6" stroke="#4A3528" stroke-width="2.5"/>
          <!-- Top Rim Bar -->
          <line x1="${-hw - 4}" y1="2" x2="${hw + 11}" y2="2" stroke="${rimColor}" stroke-width="5.5" stroke-linecap="round"/>
          <!-- Cute face -->
          ${boatFaceMarkup(0, 46, isSunk, isNearLimit)}
          <!-- Own weight badge (high on bright blue hull!) -->
          <g transform="translate(0, 17)">
            <rect x="-30" y="-9" width="60" height="18" rx="9" fill="#FFFDF8" stroke="#4A3528" stroke-width="2.1"/>
            <text x="0" y="3.5" text-anchor="middle" font-size="11" font-weight="700" fill="#4A3528" font-family="Fredoka, sans-serif">🚢 4 kg</text>
          </g>
        </g>`;
    }

    // Default: Cozy Pazu Rowboat
    return `
      <g>
        <!-- Interior wooden deck -->
        <ellipse cx="0" cy="4" rx="${hw - 10}" ry="10" fill="#B84343" stroke="#4A3528" stroke-width="2.6"/>
        <!-- Main Rowboat Hull -->
        <path d="M${-hw - 6} 0 L${hw + 6} 0 Q${hw - 4} ${h} ${hw - 38} ${h} L${-hw + 38} ${h} Q${-hw + 4} ${h} ${-hw - 6} 0 Z"
              fill="${boat.colorMain}" stroke="#4A3528" stroke-width="3.6" stroke-linejoin="round"/>
        <!-- Sunny yellow stripe -->
        <path d="M${-hw + 6} 22 L${hw - 6} 22 L${hw - 10} 32 L${-hw + 10} 32 Z" fill="#FFD93D" stroke="#4A3528" stroke-width="2"/>
        <!-- Cute portholes -->
        <circle cx="-68" cy="27" r="7" fill="#E5F4FF" stroke="#4A3528" stroke-width="2.2"/>
        <circle cx="68" cy="27" r="7" fill="#E5F4FF" stroke="#4A3528" stroke-width="2.2"/>
        <!-- Top Rim Highlight -->
        <line x1="${-hw - 4}" y1="2" x2="${hw + 4}" y2="2" stroke="${rimColor}" stroke-width="5.2" stroke-linecap="round"/>
        ${isNearLimit ? `<text x="${hw - 22}" y="-7" text-anchor="middle" font-size="10.5" font-weight="700" fill="#E04848" font-family="Fredoka, sans-serif">${rimLabel}</text>` : ''}
        <!-- Cute face -->
        ${boatFaceMarkup(0, 44, isSunk, isNearLimit)}
        <!-- Boat own weight badge (sits brightly on upper yellow stripe!) -->
        <g transform="translate(0, 26)">
          <rect x="-28" y="-8.5" width="56" height="17" rx="8.5" fill="#FFFDF8" stroke="#4A3528" stroke-width="2"/>
          <text x="0" y="3" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4A3528" font-family="Fredoka, sans-serif">⛵ 2 kg</text>
        </g>
      </g>`;
  }

  function boatFaceMarkup(cx, cy, isSunk, isNearLimit) {
    if (isSunk) {
      // Dizzy X_X cute comic eyes when sunk
      return `
        <g transform="translate(${cx}, ${cy})">
          <path d="M-16 -4L-10 2M-10 -4L-16 2" stroke="#4A3528" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M10 -4L16 2M16 -4L10 2" stroke="#4A3528" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="0" cy="6" r="4" fill="#4A3528"/>
        </g>`;
    }
    if (isNearLimit) {
      // Wide-eyed excited "Whoa!" expression
      return `
        <g transform="translate(${cx}, ${cy})">
          <circle cx="-13" cy="-1" r="4.5" fill="#FFFFFF" stroke="#4A3528" stroke-width="2"/>
          <circle cx="13" cy="-1" r="4.5" fill="#FFFFFF" stroke="#4A3528" stroke-width="2"/>
          <circle cx="-13" cy="-1" r="2" fill="#4A3528"/>
          <circle cx="13" cy="-1" r="2" fill="#4A3528"/>
          <ellipse cx="0" cy="6.5" rx="3.8" ry="4.5" fill="#4A3528"/>
        </g>`;
    }
    // Happy Pazu smile
    return `
      <g transform="translate(${cx}, ${cy})">
        <circle cx="-13" cy="-1" r="3.4" fill="#4A3528"/>
        <circle cx="13" cy="-1" r="3.4" fill="#4A3528"/>
        <circle cx="-11.8" cy="-2.2" r="1.1" fill="#FFFFFF"/>
        <circle cx="14.2" cy="-2.2" r="1.1" fill="#FFFFFF"/>
        <ellipse cx="-20" cy="3" rx="3.4" ry="2" fill="#FF9E9E" opacity="0.85"/>
        <ellipse cx="20" cy="3" rx="3.4" ry="2" fill="#FF9E9E" opacity="0.85"/>
        <path d="M-6 4Q0 9.5 6 4" stroke="#4A3528" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </g>`;
  }

  /* =========================================================
     GAME STATE
     ========================================================= */
  const state = {
    boatId: 'rowboat',
    liquidId: 'fresh',
    loadedItems: [], // Array<{ uid, type, slotX }>
    nextUid: 1,
    showArrows: true,

    // Smooth visual spring physics
    boatY: 172,
    boatVelY: 0,
    tiltDeg: 0,
    tiltVel: 0,
    beakerShownL: 2,
    pourTimer: 0,
    splashTimer: 0,
    splashStrength: 0,
    wavePhase: 0,

    // Tracking for discovery missions & tips
    hasEverLoaded: false,
    hasEverSunk: false,
    sunkInFresh: false,
    completedMissions: new Set(),
    lastTip: null, // function returning current localized HTML

    // Active drag state
    drag: null,
  };

  /* =========================================================
     DOM REFERENCES
     ========================================================= */
  const dom = {
    brandTitle: document.getElementById('brandTitle'),
    stepBoat: document.getElementById('stepBoat'),
    stepLoad: document.getElementById('stepLoad'),
    stepDiscover: document.getElementById('stepDiscover'),
    stepBoatLabel: document.getElementById('stepBoatLabel'),
    stepLoadLabel: document.getElementById('stepLoadLabel'),
    stepDiscoverLabel: document.getElementById('stepDiscoverLabel'),

    langToggle: document.getElementById('langToggle'),
    missionsBtn: document.getElementById('missionsBtn'),
    missionsCount: document.getElementById('missionsCount'),
    guideBtn: document.getElementById('guideBtn'),
    soundBtn: document.getElementById('soundBtn'),
    newRunBtn: document.getElementById('newRunBtn'),

    archimedesBubble: document.getElementById('archimedesBubble'),
    archimedesText: document.getElementById('archimedesText'),

    labSvg: document.getElementById('labSvg'),
    wallStopTop: document.getElementById('wallStopTop'),
    wallStopBot: document.getElementById('wallStopBot'),
    skyStopTop: document.getElementById('skyStopTop'),
    skyStopBot: document.getElementById('skyStopBot'),
    wbTop: document.getElementById('wbTop'),
    wbMid: document.getElementById('wbMid'),
    wbBot: document.getElementById('wbBot'),
    wfTop: document.getElementById('wfTop'),
    wfBot: document.getElementById('wfBot'),
    bkTop: document.getElementById('bkTop'),
    bkBot: document.getElementById('bkBot'),
    bannerSub: document.getElementById('bannerSub'),

    tankWaterBack: document.getElementById('tankWaterBack'),
    tankWaterFront: document.getElementById('tankWaterFront'),
    tankWaveLine: document.getElementById('tankWaveLine'),
    saltSparkles: document.getElementById('saltSparkles'),
    dropZoneRing: document.getElementById('dropZoneRing'),
    dropHintLabel: document.getElementById('dropHintLabel'),

    boatGroup: document.getElementById('boatGroup'),
    boatCargoLayer: document.getElementById('boatCargoLayer'),
    boatHullLayer: document.getElementById('boatHullLayer'),
    sinkBubblesGroup: document.getElementById('sinkBubblesGroup'),
    splashGroup: document.getElementById('splashGroup'),

    forceArrowsGroup: document.getElementById('forceArrowsGroup'),
    arrowDownGroup: document.getElementById('arrowDownGroup'),
    arrowDownStroke: document.getElementById('arrowDownStroke'),
    arrowDownFill: document.getElementById('arrowDownFill'),
    arrowDownHead: document.getElementById('arrowDownHead'),
    arrowDownText: document.getElementById('arrowDownText'),
    arrowUpGroup: document.getElementById('arrowUpGroup'),
    arrowUpStroke: document.getElementById('arrowUpStroke'),
    arrowUpFill: document.getElementById('arrowUpFill'),
    arrowUpHead: document.getElementById('arrowUpHead'),
    arrowUpText: document.getElementById('arrowUpText'),

    pourStreamGroup: document.getElementById('pourStreamGroup'),
    pourStreamLine: document.getElementById('pourStreamLine'),
    beakerTitleText: document.getElementById('beakerTitleText'),
    beakerLitersText: document.getElementById('beakerLitersText'),
    beakerPushText: document.getElementById('beakerPushText'),
    beakerSubText: document.getElementById('beakerSubText'),
    beakerWaterRect: document.getElementById('beakerWaterRect'),
    beakerWaterTop: document.getElementById('beakerWaterTop'),
    beakerTicksGroup: document.getElementById('beakerTicksGroup'),

    stageStatusPill: document.getElementById('stageStatusPill'),
    rescueBtn: document.getElementById('rescueBtn'),
    toggleArrowsBtn: document.getElementById('toggleArrowsBtn'),
    emptyBoatBtn: document.getElementById('emptyBoatBtn'),

    dockTitle: document.getElementById('dockTitle'),
    dockHint: document.getElementById('dockHint'),
    cargoGrid: document.getElementById('cargoGrid'),
    dragGhost: document.getElementById('dragGhost'),

    boatSectionTitle: document.getElementById('boatSectionTitle'),
    liquidSectionTitle: document.getElementById('liquidSectionTitle'),
    boatSelector: document.getElementById('boatSelector'),
    liquidSelector: document.getElementById('liquidSelector'),
    balanceTitle: document.getElementById('balanceTitle'),
    balanceCanvas: document.getElementById('balanceCanvas'),
    equationPill: document.getElementById('equationPill'),
    loadedTitle: document.getElementById('loadedTitle'),
    loadedCountPill: document.getElementById('loadedCountPill'),
    loadedChips: document.getElementById('loadedChips'),

    starToast: document.getElementById('starToast'),
    starToastText: document.getElementById('starToastText'),
    missionsModal: document.getElementById('missionsModal'),
    missionsTitle: document.getElementById('missionsTitle'),
    missionList: document.getElementById('missionList'),
    guideModal: document.getElementById('guideModal'),
    guideTitle: document.getElementById('guideTitle'),
    guideSteps: document.getElementById('guideSteps'),
  };

  const balanceView = new BalanceClass(dom.balanceCanvas);

  /* =========================================================
     HELPER FUNCTIONS
     ========================================================= */
  function getEval() {
    return Physics.evaluateArchimedes(state.boatId, state.liquidId, state.loadedItems);
  }

  function getTargetBoatY(ev) {
    if (ev.isSunk) {
      return TANK_BOTTOM_Y - ev.boat.hullHeight - 6;
    }
    return WATERLINE_Y - ev.boat.hullHeight * (1 - ev.submergedRatio);
  }

  function setTip(tipFn) {
    state.lastTip = tipFn;
    dom.archimedesText.innerHTML = typeof tipFn === 'function' ? tipFn() : String(tipFn);
    dom.archimedesBubble.classList.remove('pop');
    void dom.archimedesBubble.offsetWidth;
    dom.archimedesBubble.classList.add('pop');
  }

  let toastTimer = null;
  function showStarToast(text) {
    dom.starToastText.textContent = text;
    dom.starToast.classList.add('show');
    global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(() => {
      dom.starToast.classList.remove('show');
    }, 3400);
  }

  function earnMission(id) {
    if (state.completedMissions.has(id)) return;
    state.completedMissions.add(id);
    reportMission(id);
    dom.missionsCount.textContent = `${state.completedMissions.size}/${MISSION_IDS.length}`;
    AudioFX.fanfare();
    const m = d().missions[id];
    if (m) showStarToast(d().starEarned(m.title));
    renderMissionsModal();
  }

  function applySoundPreference(prefs) {
    if (!prefs || typeof prefs.sound !== 'boolean') return;
    AudioFX.muted = !prefs.sound;
    dom.soundBtn.textContent = AudioFX.muted ? '🔇' : '🔊';
  }

  function reportMission(id) {
    const done = state.completedMissions.size;
    withSchoolwijs(async (sw) => {
      sw.progress(done, MISSION_IDS.length);
      await sw.evidence.milestone(id);
      if (done === MISSION_IDS.length) await sw.evidence.complete();
    });
  }

  function triggerSplash(strength) {
    state.splashTimer = 0.55;
    state.splashStrength = Math.max(0.35, Math.min(1.2, strength));
  }

  function triggerPour() {
    state.pourTimer = 0.85;
    AudioFX.beakerGlug();
  }

  /* =========================================================
     RENDERING: DOCK, BOAT, CARGO, BEAKER, UI
     ========================================================= */
  function renderCargoDock() {
    const dict = d();
    dom.cargoGrid.innerHTML = '';

    Physics.CARGO_ITEMS.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'cargo-card';
      card.dataset.cargo = item.id;
      card.setAttribute('aria-label', `${dict.cargo[item.id].name} (${item.weightKg} kg)`);
      card.innerHTML = `
        <div class="cargo-icon">
          <svg width="46" height="44" viewBox="-22 -21 44 42" fill="none">${cargoSvgMarkup(item.id)}</svg>
        </div>
        <span class="cargo-name">${dict.cargo[item.id].short}</span>
        <span class="cargo-weight-badge">${item.weightKg} kg</span>
      `;
      card.addEventListener('pointerdown', (e) => startCargoDrag(e, item.id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const alt = (state.loadedItems.length % 2 === 0 ? -1 : 1) * 0.25;
          addCargo(item.id, alt);
        }
      });
      dom.cargoGrid.appendChild(card);
    });
  }

  function renderBoatAndCargo(ev) {
    const dict = d();
    // 1. Hull
    dom.boatHullLayer.innerHTML = boatHullSvgMarkup(
      ev.boat.id,
      ev.isSunk,
      ev.isNearLimit || ev.isExactLimit,
      dict.rimWarning
    );

    // 2. Cargo items arranged neatly along the boat deck
    dom.boatCargoLayer.innerHTML = '';
    const count = state.loadedItems.length;
    if (count === 0) return;

    const usableWidth = ev.boat.id === 'ship'
      ? ev.boat.hullWidth - 110
      : ev.boat.hullWidth - 52;
    const xOffset = ev.boat.id === 'ship' ? 32 : 0; // leave room for captain cabin on left!
    const perRow = ev.boat.id === 'canoe' ? 4 : 5;

    state.loadedItems.forEach((entry, idx) => {
      const row = Math.floor(idx / perRow);
      const col = idx % perRow;
      const itemsInThisRow = Math.min(perRow, count - row * perRow);

      let cx = xOffset;
      if (itemsInThisRow > 1) {
        const span = Math.min(usableWidth, (itemsInThisRow - 1) * 44);
        cx = xOffset - span / 2 + (col / (itemsInThisRow - 1)) * span;
      }
      const cy = -11 - row * 28;
      const scale = ev.boat.id === 'canoe' ? 0.82 : 0.92;

      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'boat-cargo-item');
      g.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${scale})`);
      g.setAttribute('data-uid', String(entry.uid));
      g.innerHTML = cargoSvgMarkup(entry.type);

      // Tap any cargo item in the boat to lift it back out!
      g.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        removeCargoByUid(entry.uid);
      });
      dom.boatCargoLayer.appendChild(g);
    });
  }

  function renderBeakerTicks(ev) {
    const maxL = ev.maxVolumeL;
    const step = maxL <= 6 ? 2 : maxL <= 12 ? 3 : 5;
    let markup = '';
    for (let v = 0; v <= maxL; v += step) {
      const y = BEAKER_BOTTOM_Y - (v / maxL) * BEAKER_SPAN_H;
      markup += `
        <line x1="734" y1="${y.toFixed(1)}" x2="758" y2="${y.toFixed(1)}" stroke="#4A3528" stroke-width="2" stroke-linecap="round"/>
        <text x="728" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${v} L</text>
      `;
    }
    dom.beakerTicksGroup.innerHTML = markup;
  }

  function applyLiquidTheme(ev) {
    const liq = ev.liquid;
    dom.wallStopTop.setAttribute('stop-color', liq.wallTop);
    dom.wallStopBot.setAttribute('stop-color', liq.wallBot);
    dom.skyStopTop.setAttribute('stop-color', liq.skyTop);
    dom.skyStopBot.setAttribute('stop-color', liq.skyBot);

    dom.wbTop.setAttribute('stop-color', liq.topColor);
    dom.wbMid.setAttribute('stop-color', liq.midColor);
    dom.wbBot.setAttribute('stop-color', liq.deepColor);
    dom.wfTop.setAttribute('stop-color', liq.topColor);
    dom.wfBot.setAttribute('stop-color', liq.deepColor);
    dom.bkTop.setAttribute('stop-color', liq.topColor);
    dom.bkBot.setAttribute('stop-color', liq.deepColor);
    dom.tankWaveLine.setAttribute('stroke', liq.foamColor);
    dom.beakerWaterTop.setAttribute('fill', liq.foamColor);
    dom.pourStreamLine.setAttribute('stroke', liq.topColor);
    dom.saltSparkles.setAttribute('opacity', liq.id === 'salty' ? '1' : '0');

    const dict = d();
    dom.bannerSub.textContent = dict.liquids[liq.id].densityLabel;
  }

  function updateForceArrows(ev) {
    dom.forceArrowsGroup.style.display = state.showArrows ? '' : 'none';
    if (!state.showArrows) return;

    const dict = d();
    const scaleMax = Math.max(ev.maxBuoyancyKg, ev.totalWeightKg, 12);
    const downLen = 22 + Math.min(1, ev.totalWeightKg / scaleMax) * 62;
    const upLen = 22 + Math.min(1, ev.buoyancyKg / scaleMax) * 62;

    // Position arrows gracefully beside the boat
    const boatMidY = Math.max(150, Math.min(310, state.boatY + ev.boat.hullHeight * 0.4));
    dom.arrowDownGroup.setAttribute('transform', `translate(96, ${(boatMidY - 8).toFixed(1)})`);
    dom.arrowDownStroke.setAttribute('d', `M0 -30 L0 ${(-30 + downLen).toFixed(1)}`);
    dom.arrowDownFill.setAttribute('d', `M0 -30 L0 ${(-30 + downLen).toFixed(1)}`);
    const tipDownY = -30 + downLen;
    dom.arrowDownHead.setAttribute('points', `-14,${(tipDownY - 6).toFixed(1)} 14,${(tipDownY - 6).toFixed(1)} 0,${(tipDownY + 14).toFixed(1)}`);
    dom.arrowDownText.textContent = dict.arrowDown(ev.totalWeightKg);

    dom.arrowUpGroup.setAttribute('transform', `translate(480, ${(boatMidY + 24).toFixed(1)})`);
    dom.arrowUpStroke.setAttribute('d', `M0 28 L0 ${(28 - upLen).toFixed(1)}`);
    dom.arrowUpFill.setAttribute('d', `M0 28 L0 ${(28 - upLen).toFixed(1)}`);
    const tipUpY = 28 - upLen;
    dom.arrowUpHead.setAttribute('points', `-14,${(tipUpY + 6).toFixed(1)} 14,${(tipUpY + 6).toFixed(1)} 0,${(tipUpY - 14).toFixed(1)}`);
    dom.arrowUpText.textContent = dict.arrowUp(ev.buoyancyKg);
  }

  function updateUI() {
    const ev = getEval();
    const dict = d();

    // Steps highlight
    dom.stepBoat.className = 'step-pill done';
    dom.stepLoad.className = state.loadedItems.length > 0 ? 'step-pill done' : 'step-pill active';
    dom.stepDiscover.className = state.loadedItems.length > 0 ? 'step-pill active' : 'step-pill';

    // Selector active states
    dom.boatSelector.querySelectorAll('.choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.boat === state.boatId);
    });
    dom.liquidSelector.querySelectorAll('.choice-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.liquid === state.liquidId);
    });

    // Status pill & Rescue button
    dom.stageStatusPill.classList.remove('near', 'exact', 'sunk');
    if (ev.isSunk) {
      dom.stageStatusPill.classList.add('sunk');
      dom.stageStatusPill.textContent = dict.statusSunk(ev.totalWeightKg, ev.maxBuoyancyKg);
      dom.rescueBtn.style.display = 'inline-flex';
      dom.rescueBtn.textContent = dict.btnRescue;
    } else if (ev.isExactLimit) {
      dom.stageStatusPill.classList.add('exact');
      dom.stageStatusPill.textContent = dict.statusExact;
      dom.rescueBtn.style.display = 'none';
    } else if (ev.isNearLimit) {
      dom.stageStatusPill.classList.add('near');
      dom.stageStatusPill.textContent = dict.statusNear(ev.remainingKg);
      dom.rescueBtn.style.display = 'none';
    } else {
      dom.stageStatusPill.textContent = dict.statusFloating(ev.totalWeightKg, ev.maxBuoyancyKg);
      dom.rescueBtn.style.display = 'none';
    }

    dom.emptyBoatBtn.disabled = state.loadedItems.length === 0;
    dom.toggleArrowsBtn.textContent = state.showArrows ? dict.btnArrowsOn : dict.btnArrowsOff;

    // Equation summary pill
    dom.equationPill.innerHTML = dict.equationBoat(
      ev.boatWeightKg,
      ev.cargoWeightKg,
      ev.totalWeightKg
    );

    // Loaded chips list
    dom.loadedCountPill.textContent = `${state.loadedItems.length} / ${Physics.MAX_CARGO_COUNT}`;
    if (state.loadedItems.length === 0) {
      dom.loadedChips.innerHTML = `<span class="loaded-empty">${dict.loadedEmpty}</span>`;
    } else {
      dom.loadedChips.innerHTML = '';
      state.loadedItems.forEach((entry) => {
        const def = Physics.CARGO_BY_ID[entry.type];
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'loaded-chip';
        chip.innerHTML = `<span>${dict.cargo[entry.type].short} (${def.weightKg} kg)</span><span class="chip-x">×</span>`;
        chip.addEventListener('click', () => removeCargoByUid(entry.uid));
        dom.loadedChips.appendChild(chip);
      });
    }

    // Visual scene updates
    applyLiquidTheme(ev);
    renderBoatAndCargo(ev);
    renderBeakerTicks(ev);
    dom.sinkBubblesGroup.setAttribute('opacity', ev.isSunk ? '1' : '0');

    // Beaker text
    dom.beakerLitersText.textContent = dict.beakerLiters(ev.displacedL);
    dom.beakerPushText.textContent = dict.beakerPush(ev.buoyancyKg);
  }

  /* =========================================================
     GAME ACTIONS (ADD / REMOVE CARGO, SWITCH BOAT / LIQUID)
     ========================================================= */
  function addCargo(type, relX = 0) {
    const def = Physics.CARGO_BY_ID[type];
    if (!def) return;

    if (state.loadedItems.length >= Physics.MAX_CARGO_COUNT) {
      AudioFX.pop(300);
      setTip(() => d().boatFullToast);
      return;
    }

    const prevEv = getEval();
    const slotX = Math.max(-0.85, Math.min(0.85, relX));
    state.loadedItems.push({ uid: state.nextUid++, type, slotX });
    state.hasEverLoaded = true;

    const nextEv = getEval();

    // Spring kick downward on impact
    state.boatVelY += 130 + def.weightKg * 26;
    state.tiltVel += slotX * (16 + def.weightKg * 3.5);
    balanceView.kickBounce(-0.12 - def.weightKg * 0.025);
    triggerSplash(0.45 + def.weightKg * 0.08);

    if (nextEv.displacedL > prevEv.displacedL + 0.05) {
      triggerPour();
    }

    if (nextEv.isSunk && !prevEv.isSunk) {
      AudioFX.sink();
      state.hasEverSunk = true;
      if (state.liquidId === 'fresh') state.sunkInFresh = true;
      setTip(() => d().tipSunk(nextEv.totalWeightKg, nextEv.maxBuoyancyKg));
    } else if (nextEv.isSunk) {
      AudioFX.splash(def.weightKg);
      setTip(() => d().tipSunk(nextEv.totalWeightKg, nextEv.maxBuoyancyKg));
    } else if (nextEv.isExactLimit) {
      AudioFX.splash(def.weightKg);
      global.setTimeout(() => AudioFX.eureka(), 140);
      setTip(() => d().tipLoadedExact(nextEv.maxBuoyancyKg));
    } else if (nextEv.isNearLimit) {
      AudioFX.splash(def.weightKg);
      setTip(() => d().tipLoadedNear(nextEv.remainingKg));
    } else {
      AudioFX.splash(def.weightKg);
      setTip(() =>
        d().tipLoadedFloat(
          d().cargo[type].name,
          def.weightKg,
          nextEv.displacedL,
          nextEv.buoyancyKg
        )
      );
    }

    updateUI();
    checkMissions(prevEv, nextEv, 'add');
  }

  function removeCargoByUid(uid) {
    const idx = state.loadedItems.findIndex((item) => item.uid === uid);
    if (idx === -1) return;

    const prevEv = getEval();
    const [removed] = state.loadedItems.splice(idx, 1);
    const nextEv = getEval();

    // Boat pops upward playfully
    state.boatVelY -= 125;
    balanceView.kickBounce(0.14);

    if (prevEv.isSunk && !nextEv.isSunk) {
      AudioFX.rescue();
      triggerSplash(0.75);
      setTip(() => d().tipRescued);
    } else {
      AudioFX.liftPop();
      setTip(() => d().tipRemovedFloat(d().cargo[removed.type].name, nextEv.totalWeightKg));
    }

    updateUI();
    checkMissions(prevEv, nextEv, 'remove');
  }

  function emptyBoat(isRescue = false) {
    const prevEv = getEval();
    if (state.loadedItems.length === 0) return;
    state.loadedItems = [];
    const nextEv = getEval();

    state.boatVelY -= 170;
    balanceView.kickBounce(0.18);

    if (isRescue || prevEv.isSunk) {
      AudioFX.rescue();
      triggerSplash(0.8);
      setTip(() => d().tipRescued);
    } else {
      AudioFX.pop(560);
      setTip(() => d().tipEmptied(nextEv.boatWeightKg, nextEv.displacedL));
    }

    updateUI();
    checkMissions(prevEv, nextEv, 'rescue');
  }

  function selectBoat(boatId) {
    if (!Physics.BOATS[boatId] || boatId === state.boatId) return;
    const prevEv = getEval();
    state.boatId = boatId;
    const nextEv = getEval();

    AudioFX.pop(600);
    state.boatVelY = -120;
    triggerSplash(0.65);
    if (nextEv.displacedL > prevEv.displacedL + 0.05) triggerPour();

    if (nextEv.isSunk) {
      AudioFX.sink();
      state.hasEverSunk = true;
      if (state.liquidId === 'fresh') state.sunkInFresh = true;
      setTip(() => d().tipSunk(nextEv.totalWeightKg, nextEv.maxBuoyancyKg));
    } else {
      setTip(() =>
        d().tipSwitchedBoat(
          d().boats[boatId].name,
          nextEv.boatWeightKg,
          nextEv.maxVolumeL,
          nextEv.maxBuoyancyKg
        )
      );
    }

    updateUI();
    checkMissions(prevEv, nextEv, 'boat');
  }

  function selectLiquid(liquidId) {
    if (!Physics.LIQUIDS[liquidId] || liquidId === state.liquidId) return;
    const prevEv = getEval();
    state.liquidId = liquidId;
    const nextEv = getEval();

    if (prevEv.isSunk && !nextEv.isSunk && liquidId === 'salty') {
      AudioFX.eureka();
      state.boatVelY = -210;
      triggerSplash(0.95);
      setTip(() => d().tipSwitchedLiquidSaltyFloat(nextEv.maxBuoyancyKg));
    } else if (!prevEv.isSunk && nextEv.isSunk) {
      AudioFX.sink();
      state.hasEverSunk = true;
      if (liquidId === 'fresh') state.sunkInFresh = true;
      setTip(() =>
        d().tipLiquidSunk(d().liquids[liquidId].name, nextEv.totalWeightKg, nextEv.maxBuoyancyKg)
      );
    } else {
      AudioFX.pop(580);
      state.boatVelY = prevEv.displacedL > nextEv.displacedL ? -95 : 85;
      if (nextEv.displacedL > prevEv.displacedL + 0.05) triggerPour();
      if (liquidId === 'salty') {
        setTip(() => d().tipSwitchedLiquidSalty(nextEv.maxBuoyancyKg));
      } else if (liquidId === 'oil') {
        setTip(() => d().tipSwitchedLiquidOil(nextEv.maxBuoyancyKg));
      } else {
        setTip(() => d().tipSwitchedLiquidFresh(nextEv.maxBuoyancyKg));
      }
    }

    updateUI();
    checkMissions(prevEv, nextEv, 'liquid');
  }

  function resetAll() {
    AudioFX.pop(500);
    state.boatId = 'rowboat';
    state.liquidId = 'fresh';
    state.loadedItems = [];
    state.sunkInFresh = false;
    state.boatVelY = -120;
    setTip(() => d().tipWelcome);
    updateUI();
  }

  /* =========================================================
     DISCOVERY MISSIONS CHECKER
     ========================================================= */
  function checkMissions(prevEv, nextEv, action) {
    // 1. First load
    if (state.loadedItems.length >= 1) {
      earnMission('first_load');
    }

    // 2. Right on the edge in fresh water (0 kg left, not sunk!)
    if (state.liquidId === 'fresh' && nextEv.isExactLimit && !nextEv.isSunk) {
      earnMission('edge_master');
    }

    // 3. Sink and then rescue (float again)
    if (state.hasEverSunk && prevEv.isSunk && !nextEv.isSunk) {
      earnMission('oops_rescue');
    }

    // 4. Big ship safely floating >= 14 kg cargo
    if (state.boatId === 'ship' && !nextEv.isSunk && nextEv.cargoWeightKg >= 14) {
      earnMission('big_ship');
    }

    // 5. Salty Sea Magic: sunk in fresh water, then switch to salty so it floats back up!
    if (
      action === 'liquid' &&
      prevEv.liquid.id === 'fresh' &&
      prevEv.isSunk &&
      nextEv.liquid.id === 'salty' &&
      !nextEv.isSunk
    ) {
      earnMission('salty_magic');
    }
  }

  /* =========================================================
     POINTER DRAG & DROP + SINGLE TAP FROM CARGO DOCK
     ========================================================= */
  function startCargoDrag(e, type) {
    e.preventDefault();
    const def = Physics.CARGO_BY_ID[type];
    if (!def) return;

    AudioFX.pop(640, 0.06);

    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;

    dom.dragGhost.innerHTML = `
      <svg width="64" height="60" viewBox="-22 -21 44 42" fill="none">${cargoSvgMarkup(type)}</svg>
      <span class="cargo-weight-badge">${def.weightKg} kg</span>
    `;
    dom.dragGhost.style.left = `${startX}px`;
    dom.dragGhost.style.top = `${startY}px`;

    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 8) {
        moved = true;
        dom.dragGhost.classList.add('active');
        dom.dropZoneRing.classList.add('visible');
      }
      if (moved) {
        dom.dragGhost.style.left = `${ev.clientX}px`;
        dom.dragGhost.style.top = `${ev.clientY}px`;
      }
    };

    const onUp = (ev) => {
      global.removeEventListener('pointermove', onMove);
      global.removeEventListener('pointerup', onUp);
      global.removeEventListener('pointercancel', onUp);
      dom.dragGhost.classList.remove('active');
      dom.dropZoneRing.classList.remove('visible');

      if (!moved) {
        // Quick tap on card -> drop gently near center with slight alternating offset!
        const alt = (state.loadedItems.length % 2 === 0 ? -1 : 1) * 0.25;
        addCargo(type, alt);
        return;
      }

      // Check if dropped over the water tank / SVG stage
      const rect = dom.labSvg.getBoundingClientRect();
      const overSvg =
        ev.clientX >= rect.left &&
        ev.clientX <= rect.right &&
        ev.clientY >= rect.top - 40 &&
        ev.clientY <= rect.bottom + 30;

      if (overSvg) {
        // Convert client X to relative boat X (-1..1)
        const svgX = ((ev.clientX - rect.left) / rect.width) * 820;
        const relX = (svgX - BOAT_CENTER_X) / 140;
        addCargo(type, relX);
      }
    };

    global.addEventListener('pointermove', onMove);
    global.addEventListener('pointerup', onUp);
    global.addEventListener('pointercancel', onUp);
  }

  /* =========================================================
     LANGUAGE & MODALS
     ========================================================= */
  function renderMissionsModal() {
    const dict = d();
    dom.missionsTitle.textContent = dict.missionsTitle;
    dom.missionList.innerHTML = '';

    MISSION_IDS.forEach((id) => {
      const done = state.completedMissions.has(id);
      const info = dict.missions[id];
      const item = document.createElement('div');
      item.className = `mission-item${done ? ' completed' : ''}`;
      item.innerHTML = `
        <div class="mission-star">${done ? '⭐' : '☆'}</div>
        <div class="mission-info">
          <h4>${info.title}</h4>
          <p>${info.desc}</p>
        </div>
      `;
      dom.missionList.appendChild(item);
    });
  }

  function renderGuideModal() {
    const dict = d();
    dom.guideTitle.textContent = dict.guideTitle;
    dom.guideSteps.innerHTML = dict.guideCards
      .map(
        (c) => `
          <div class="guide-card">
            <h4>${c.h}</h4>
            <p>${c.p}</p>
          </div>`
      )
      .join('');
  }

  function applyLanguage() {
    const dict = d();
    const lang = I18n.getLang();
    document.documentElement.lang = dict.htmlLang;
    document.title = dict.pageTitle;

    dom.brandTitle.textContent = dict.brandTitle;
    dom.stepBoatLabel.textContent = dict.stepBoat;
    dom.stepLoadLabel.textContent = dict.stepLoad;
    dom.stepDiscoverLabel.textContent = dict.stepDiscover;
    dom.newRunBtn.textContent = dict.newRunBtn;
    dom.newRunBtn.title = dict.newRunTitle;
    dom.missionsBtn.title = dict.missionsBtnTitle;
    dom.guideBtn.title = dict.guideBtnTitle;
    dom.soundBtn.title = dict.soundBtnTitle;

    dom.boatSectionTitle.textContent = dict.boatSectionTitle;
    dom.liquidSectionTitle.textContent = dict.liquidSectionTitle;
    ['canoe', 'rowboat', 'ship'].forEach((b) => {
      document.getElementById(`boatName-${b}`).textContent = dict.boats[b].name;
      document.getElementById(`boatDesc-${b}`).textContent = dict.boats[b].desc;
    });
    ['fresh', 'salty', 'oil'].forEach((l) => {
      document.getElementById(`liquidName-${l}`).textContent = dict.liquids[l].name;
      document.getElementById(`liquidDesc-${l}`).textContent = dict.liquids[l].densityLabel;
    });

    dom.balanceTitle.textContent = dict.balanceTitle;
    dom.dockTitle.textContent = dict.dockTitle;
    dom.dockHint.textContent = dict.dockHint;
    dom.dropHintLabel.textContent = dict.dropHint;
    dom.beakerTitleText.textContent = dict.beakerTitle;
    dom.beakerSubText.textContent = dict.beakerSub;
    dom.emptyBoatBtn.textContent = dict.btnEmpty;
    dom.loadedTitle.textContent = dict.loadedTitle;

    dom.langToggle.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    if (state.lastTip) {
      dom.archimedesText.innerHTML = state.lastTip();
    } else {
      setTip(() => d().tipWelcome);
    }

    renderCargoDock();
    renderMissionsModal();
    renderGuideModal();
    updateUI();
  }

  /* =========================================================
     ANIMATION LOOP (60fps Spring Buoyancy, Waves, Beaker, Scale)
     ========================================================= */
  let lastTs = performance.now();

  function animate(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    const ev = getEval();
    state.wavePhase += dt * 2.4;

    // Gentle continuous wave bobbing when floating
    const bobOffset = ev.isSunk ? 0 : Math.sin(state.wavePhase) * 2.8;
    const targetY = getTargetBoatY(ev) + bobOffset;

    const yStep = Physics.stepSpring(
      state.boatY,
      state.boatVelY,
      targetY,
      ev.isSunk ? 16 : 38,
      ev.isSunk ? 4.2 : 4.6,
      dt
    );
    state.boatY = yStep.pos;
    state.boatVelY = yStep.vel;

    const tiltWave = ev.isSunk ? 0 : Math.cos(state.wavePhase * 0.8) * 1.1;
    const tiltStep = Physics.stepSpring(
      state.tiltDeg,
      state.tiltVel,
      ev.targetTiltDeg + tiltWave,
      32,
      4.8,
      dt
    );
    state.tiltDeg = tiltStep.pos;
    state.tiltVel = tiltStep.vel;

    // Apply transform to SVG boat group
    dom.boatGroup.setAttribute(
      'transform',
      `translate(${BOAT_CENTER_X}, ${state.boatY.toFixed(2)}) rotate(${state.tiltDeg.toFixed(2)})`
    );

    // Animated water surface wave path
    const wAmp = 3.2 + (state.splashTimer > 0 ? state.splashTimer * 6 : 0);
    const wy1 = WATERLINE_Y + Math.sin(state.wavePhase) * wAmp;
    const wy2 = WATERLINE_Y + Math.sin(state.wavePhase + 2.1) * wAmp;
    const waveD = `M48 ${WATERLINE_Y} Q168 ${wy1.toFixed(1)} 289 ${WATERLINE_Y} T530 ${wy2.toFixed(1)}`;
    const fillD = `${waveD} L530 370 L48 370 Z`;
    dom.tankWaterBack.setAttribute('d', fillD);
    dom.tankWaterFront.setAttribute('d', fillD);
    dom.tankWaveLine.setAttribute('d', waveD);

    // Smooth beaker water level
    state.beakerShownL += (ev.displacedL - state.beakerShownL) * Math.min(1, dt * 7.5);
    const fillFrac = Math.max(0, Math.min(1, state.beakerShownL / ev.maxVolumeL));
    const bkH = Math.max(4, fillFrac * BEAKER_SPAN_H);
    const bkY = BEAKER_BOTTOM_Y - bkH;
    dom.beakerWaterRect.setAttribute('y', bkY.toFixed(1));
    dom.beakerWaterRect.setAttribute('height', (378 - bkY).toFixed(1));
    dom.beakerWaterTop.setAttribute('cy', bkY.toFixed(1));

    // Overflow spout pour stream visibility
    if (state.pourTimer > 0) {
      state.pourTimer = Math.max(0, state.pourTimer - dt);
      const streamOpacity = Math.min(1, state.pourTimer * 3.5);
      dom.pourStreamGroup.setAttribute('opacity', streamOpacity.toFixed(2));
      dom.pourStreamLine.setAttribute('d', `M654 226 Q657 ${((226 + bkY) / 2).toFixed(1)} 657 ${(bkY + 4).toFixed(1)}`);
    } else {
      dom.pourStreamGroup.setAttribute('opacity', '0');
    }

    // Splash droplets animation
    if (state.splashTimer > 0) {
      state.splashTimer = Math.max(0, state.splashTimer - dt);
      const p = 1 - state.splashTimer / 0.55; // 0 -> 1
      const spread = 55 + ev.boat.hullWidth * 0.36;
      const arcY = -44 * state.splashStrength * Math.sin(p * Math.PI);
      const op = Math.max(0, 1 - p * 1.15);
      dom.splashGroup.setAttribute('opacity', op.toFixed(2));
      dom.splashGroup.innerHTML = `
        <circle cx="${(BOAT_CENTER_X - spread - p * 22).toFixed(1)}" cy="${(WATERLINE_Y + arcY).toFixed(1)}" r="5.5" fill="${ev.liquid.foamColor}" stroke="#4A3528" stroke-width="1.6"/>
        <circle cx="${(BOAT_CENTER_X - spread * 0.7 - p * 14).toFixed(1)}" cy="${(WATERLINE_Y + arcY * 1.25).toFixed(1)}" r="4" fill="${ev.liquid.topColor}" stroke="#4A3528" stroke-width="1.4"/>
        <circle cx="${(BOAT_CENTER_X + spread + p * 22).toFixed(1)}" cy="${(WATERLINE_Y + arcY).toFixed(1)}" r="5.5" fill="${ev.liquid.foamColor}" stroke="#4A3528" stroke-width="1.6"/>
        <circle cx="${(BOAT_CENTER_X + spread * 0.7 + p * 14).toFixed(1)}" cy="${(WATERLINE_Y + arcY * 1.25).toFixed(1)}" r="4" fill="${ev.liquid.topColor}" stroke="#4A3528" stroke-width="1.4"/>
      `;
    } else {
      dom.splashGroup.setAttribute('opacity', '0');
    }

    // Force arrows track the boat smoothly
    updateForceArrows(ev);

    // Balance scale canvas animation
    balanceView.step(dt, ev);
    balanceView.render(ev);

    global.requestAnimationFrame(animate);
  }

  /* =========================================================
     EVENT WIRING
     ========================================================= */
  function openModal(el) {
    AudioFX.pop(620);
    el.classList.add('open');
  }

  function closeModal(el) {
    AudioFX.pop(460);
    el.classList.remove('open');
  }

  dom.boatSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-boat]');
    if (btn) selectBoat(btn.dataset.boat);
  });

  dom.liquidSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-liquid]');
    if (btn) selectLiquid(btn.dataset.liquid);
  });

  dom.emptyBoatBtn.addEventListener('click', () => emptyBoat(false));
  dom.rescueBtn.addEventListener('click', () => emptyBoat(true));

  dom.toggleArrowsBtn.addEventListener('click', () => {
    AudioFX.pop(560);
    state.showArrows = !state.showArrows;
    updateUI();
  });

  dom.newRunBtn.addEventListener('click', resetAll);

  dom.soundBtn.addEventListener('click', () => {
    const muted = AudioFX.toggleMute();
    dom.soundBtn.textContent = muted ? '🔇' : '🔊';
  });

  dom.langToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lang]');
    if (!btn) return;
    AudioFX.pop(600);
    I18n.setLang(btn.dataset.lang);
    applyLanguage();
  });

  dom.missionsBtn.addEventListener('click', () => {
    renderMissionsModal();
    openModal(dom.missionsModal);
  });

  dom.guideBtn.addEventListener('click', () => {
    renderGuideModal();
    openModal(dom.guideModal);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.closeModal);
      if (target) closeModal(target);
    });
  });

  [dom.missionsModal, dom.guideModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      [dom.missionsModal, dom.guideModal].forEach((m) => m.classList.remove('open'));
    }
  });

  /* =========================================================
     BOOT
     ========================================================= */
  const initEv = getEval();
  state.boatY = getTargetBoatY(initEv);
  state.beakerShownL = initEv.displacedL;
  applyLanguage();
  global.requestAnimationFrame(animate);

  withSchoolwijs((sw) => {
    // Saved language first, otherwise the speler's locale (e.g. nl-BE -> nl).
    I18n.restoreLang((sw.context.locale || '').slice(0, 2));
    applyLanguage();
  });
  withSchoolwijs((sw) => {
    applySoundPreference(sw.context.preferences);
    sw.on('preferences', applySoundPreference);
  });
  withSchoolwijs((sw) => {
    sw.progress(state.completedMissions.size, MISSION_IDS.length);
    sw.ready();
  });
})(window);

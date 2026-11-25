/* =========================================================
   Archimedes' Botenlab — Pure Buoyancy & Spring Physics
   Archimedes' Principle:
     F_up = rho_liquid * V_displaced * g
     (expressed in intuitive kg-force: 1 L fresh water = 1 kg)
   ========================================================= */
(function (root) {
  'use strict';

  const BOATS = {
    canoe: {
      id: 'canoe',
      ownWeightKg: 1,
      maxVolumeL: 6,
      hullWidth: 186,
      hullHeight: 54,
      slotCount: 5,
      colorMain: '#FF9F43',
      colorLight: '#FFC987',
      colorTrim: '#E67E22',
    },
    rowboat: {
      id: 'rowboat',
      ownWeightKg: 2,
      maxVolumeL: 12,
      hullWidth: 256,
      hullHeight: 72,
      slotCount: 8,
      colorMain: '#FF6B6B',
      colorLight: '#FF9E9E',
      colorTrim: '#FFD93D',
    },
    ship: {
      id: 'ship',
      ownWeightKg: 4,
      maxVolumeL: 20,
      hullWidth: 332,
      hullHeight: 88,
      slotCount: 10,
      colorMain: '#54B8FF',
      colorLight: '#9BD7FF',
      colorTrim: '#FF6B6B',
    },
  };

  const LIQUIDS = {
    fresh: {
      id: 'fresh',
      densityKgPerL: 1.0,
      topColor: '#72D8FF',
      midColor: '#3BB5F5',
      deepColor: '#2191D9',
      foamColor: '#ECFAFF',
      skyTop: '#8BE0FF',
      skyBot: '#E6F8FF',
      wallTop: '#FFF5E1',
      wallBot: '#FFEBD0',
    },
    salty: {
      id: 'salty',
      densityKgPerL: 1.25,
      topColor: '#56E8CD',
      midColor: '#24C4AA',
      deepColor: '#149986',
      foamColor: '#E8FFF9',
      skyTop: '#7DE8ED',
      skyBot: '#FFF7DA',
      wallTop: '#F0FFF9',
      wallBot: '#E2FAF1',
    },
    oil: {
      id: 'oil',
      densityKgPerL: 0.8,
      topColor: '#FFE07A',
      midColor: '#F7BE36',
      deepColor: '#DC9A18',
      foamColor: '#FFFBE2',
      skyTop: '#FFE7A3',
      skyBot: '#FFF6DE',
      wallTop: '#FFF9E6',
      wallBot: '#FFEFCA',
    },
  };

  const CARGO_ITEMS = [
    { id: 'duck', weightKg: 1, color: '#FFD93D', accent: '#FF9F43', size: 34 },
    { id: 'apples', weightKg: 2, color: '#FF6B6B', accent: '#4CD3A9', size: 38 },
    { id: 'cat', weightKg: 3, color: '#FFB370', accent: '#FFF3DF', size: 42 },
    { id: 'pumpkin', weightKg: 4, color: '#FF8C42', accent: '#4CD3A9', size: 44 },
    { id: 'chest', weightKg: 6, color: '#C67D3B', accent: '#FFD93D', size: 46 },
    { id: 'anchor', weightKg: 8, color: '#748CAB', accent: '#B8C9DC', size: 46 },
  ];

  const CARGO_BY_ID = {};
  CARGO_ITEMS.forEach((item) => {
    CARGO_BY_ID[item.id] = item;
  });

  const MAX_CARGO_COUNT = 10;

  /**
   * Computes exact Archimedes equilibrium & buoyancy metrics.
   * @param {string} boatId
   * @param {string} liquidId
   * @param {Array<{type: string, slotX?: number}>} loadedItems
   */
  function evaluateArchimedes(boatId, liquidId, loadedItems) {
    const boat = BOATS[boatId] || BOATS.rowboat;
    const liquid = LIQUIDS[liquidId] || LIQUIDS.fresh;
    const items = Array.isArray(loadedItems) ? loadedItems : [];

    let cargoWeightKg = 0;
    let torqueSum = 0;

    items.forEach((entry) => {
      const def = CARGO_BY_ID[entry.type];
      if (!def) return;
      cargoWeightKg += def.weightKg;
      const relX = typeof entry.slotX === 'number' ? entry.slotX : 0; // -1..1
      torqueSum += def.weightKg * relX;
    });

    const boatWeightKg = boat.ownWeightKg;
    const totalWeightKg = boatWeightKg + cargoWeightKg;
    const maxVolumeL = boat.maxVolumeL;
    const densityKgPerL = liquid.densityKgPerL;
    const maxBuoyancyKg = Math.round(maxVolumeL * densityKgPerL * 100) / 100;

    const isSunk = totalWeightKg > maxBuoyancyKg + 1e-6;

    let displacedL;
    let buoyancyKg;
    let submergedRatio;
    let remainingKg;
    let overloadKg;

    if (!isSunk) {
      displacedL = totalWeightKg / densityKgPerL;
      buoyancyKg = totalWeightKg;
      submergedRatio = Math.max(0.08, Math.min(1, displacedL / maxVolumeL));
      remainingKg = Math.max(0, Math.round((maxBuoyancyKg - totalWeightKg) * 100) / 100);
      overloadKg = 0;
    } else {
      displacedL = maxVolumeL;
      buoyancyKg = maxBuoyancyKg;
      submergedRatio = 1;
      remainingKg = 0;
      overloadKg = Math.round((totalWeightKg - maxBuoyancyKg) * 100) / 100;
    }

    const isExactLimit = !isSunk && remainingKg < 0.05;
    const isNearLimit = !isSunk && !isExactLimit && remainingKg <= 2.01;

    // Gentle, playful tilt based on horizontal cargo distribution (capped safely)
    const normalizedTilt = totalWeightKg > 0 ? torqueSum / (totalWeightKg + 6) : 0;
    const targetTiltDeg = isSunk
      ? Math.max(-14, Math.min(14, normalizedTilt * 16 + 7))
      : Math.max(-6.5, Math.min(6.5, normalizedTilt * 11));

    return {
      boat,
      liquid,
      boatWeightKg,
      cargoWeightKg,
      totalWeightKg,
      densityKgPerL,
      maxVolumeL,
      maxBuoyancyKg,
      displacedL,
      buoyancyKg,
      submergedRatio,
      remainingKg,
      overloadKg,
      isSunk,
      isNearLimit,
      isExactLimit,
      targetTiltDeg,
    };
  }

  /**
   * Steps a smooth damped spring (for vertical boat bobbing & beaker level).
   */
  function stepSpring(pos, vel, target, stiffness, damping, dt) {
    const clampedDt = Math.min(dt, 0.05);
    const force = (target - pos) * stiffness;
    const nextVel = (vel + force * clampedDt) * Math.exp(-damping * clampedDt);
    const nextPos = pos + nextVel * clampedDt;
    return { pos: nextPos, vel: nextVel };
  }

  const api = {
    BOATS,
    LIQUIDS,
    CARGO_ITEMS,
    CARGO_BY_ID,
    MAX_CARGO_COUNT,
    evaluateArchimedes,
    stepSpring,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ArchimedesPhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

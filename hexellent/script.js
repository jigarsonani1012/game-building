(function () {
  'use strict';

  // =========================================================================
  // 1. CONSTANTS, PALETTES, HEX MATH, SOLVER & LEVEL DEFINITIONS
  // =========================================================================
  const CLEAR_THRESHOLD = 10;
  const SAVE_KEY = 'hexellent_data';
  const BOOSTER_COSTS = { rocket: 40, tripleRocket: 90, shuffle: 30 };
  const RESCUE_COST = 80;
  const HANDCRAFTED_LEVEL_COUNT = 24;

  const HEX_SIZE = 1.0;
  const SQRT3 = Math.sqrt(3);
  const TILE_HEIGHT = 0.226;
  const TILE_PITCH = 0.233;
  const BOARD_FLOOR_Y = -0.76;

  function hexToRgb(hex) {
    const h = hex.charAt(0) === '#' ? hex.slice(1) : hex;
    const n = parseInt(h, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  const TILE_COLORS = [
    { id: 0, name: 'Coral Red',    hex: '#ff4f64', topHex: '#ff6c7e', rimHex: '#ff9ea9', stroke: 'rgba(138,18,36,0.78)',  symbol: 'circle' },
    { id: 1, name: 'Sky Blue',     hex: '#26a5ff', topHex: '#4ab8ff', rimHex: '#92d6ff', stroke: 'rgba(10,74,134,0.76)',  symbol: 'diamond' },
    { id: 2, name: 'Sunny Gold',   hex: '#ffc41f', topHex: '#ffd34b', rimHex: '#ffeb99', stroke: 'rgba(136,80,0,0.84)',   symbol: 'star' },
    { id: 3, name: 'Emerald Mint', hex: '#1fce77', topHex: '#3cdf8e', rimHex: '#88f2bd', stroke: 'rgba(8,96,52,0.76)',    symbol: 'triangle' },
    { id: 4, name: 'Royal Violet', hex: '#905eff', topHex: '#a77dff', rimHex: '#cdb6ff', stroke: 'rgba(66,26,150,0.78)',  symbol: 'square' },
    { id: 5, name: 'Tangerine',    hex: '#ff8029', topHex: '#ff9852', rimHex: '#ffc49b', stroke: 'rgba(138,48,0,0.80)',   symbol: 'plus' },
    { id: 6, name: 'Berry Pink',   hex: '#f550b6', topHex: '#fc74c8', rimHex: '#ffb0e2', stroke: 'rgba(128,16,86,0.78)',  symbol: 'ring' },
    { id: 7, name: 'Lagoon Teal',  hex: '#12c2c7', topHex: '#30d7dc', rimHex: '#8af0f3', stroke: 'rgba(6,88,92,0.80)',    symbol: 'chevron' }
  ].map(c => Object.assign({}, c, {
    rgb: hexToRgb(c.hex),
    topRgb: hexToRgb(c.topHex),
    rimRgb: hexToRgb(c.rimHex)
  }));

  function mixHex(hexA, hexB, t) {
    const a = hexToRgb(hexA), b = hexToRgb(hexB);
    const r = Math.round((a[0] + (b[0] - a[0]) * t) * 255);
    const g = Math.round((a[1] + (b[1] - a[1]) * t) * 255);
    const bl = Math.round((a[2] + (b[2] - a[2]) * t) * 255);
    return '#' + [r, g, bl].map(v => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('');
  }

  function buildCustomStudioTheme(hex) {
    const base = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#76b6dc';
    const [r, g, b] = hexToRgb(base);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const dark = lum < 0.34;
    const skyTop = dark ? mixHex(base, '#5d73a8', 0.16) : mixHex(base, '#ffffff', 0.22);
    const skyBottom = mixHex(base, '#000000', dark ? 0.36 : 0.18);
    const t = {
      name: 'Custom RGB',
      isDark: dark,
      uiVars: dark ? {
        '--ui-bg-top': mixHex(base, '#ffffff', 0.14),
        '--ui-bg-bot': mixHex(base, '#ffffff', 0.06),
        '--ui-card-bg': mixHex(base, '#ffffff', 0.10),
        '--ui-card-alt': mixHex(base, '#ffffff', 0.18),
        '--ui-border': 'rgba(255, 255, 255, 0.20)',
        '--ui-shadow': 'rgba(0, 0, 0, 0.65)',
        '--ui-text': '#f3f6ff',
        '--ui-sub': mixHex(base, '#ffffff', 0.72),
        '--ui-accent': mixHex(base, '#ffffff', 0.32)
      } : {
        '--ui-bg-top': mixHex(base, '#ffffff', 0.88),
        '--ui-bg-bot': mixHex(base, '#ffffff', 0.74),
        '--ui-card-bg': mixHex(base, '#ffffff', 0.84),
        '--ui-card-alt': mixHex(base, '#ffffff', 0.68),
        '--ui-border': mixHex(base, '#ffffff', 0.94),
        '--ui-shadow': 'rgba(36, 54, 94, 0.24)',
        '--ui-text': mixHex(base, '#10182b', 0.76),
        '--ui-sub': mixHex(base, '#2c3d66', 0.62),
        '--ui-accent': mixHex(base, '#1e2f56', 0.35)
      },
      skyTop,
      skyBottom,
      fogColor: base,
      cssBg: `radial-gradient(circle at 50% 24%, ${skyTop} 0%, ${base} 54%, ${skyBottom} 100%)`,
      hemiSky: dark ? mixHex(base, '#ffffff', 0.72) : mixHex(base, '#ffffff', 0.85),
      hemiGround: mixHex(base, '#000000', dark ? 0.36 : 0.22),
      plinthTop: dark ? mixHex(base, '#ffffff', 0.18) : mixHex(base, '#ffffff', 0.84),
      plinthSide: dark ? mixHex(base, '#ffffff', 0.08) : mixHex(base, '#ffffff', 0.42),
      plinthBase: mixHex(base, '#000000', dark ? 0.28 : 0.12),
      socketInner: dark ? mixHex(base, '#000000', 0.14) : mixHex(base, '#ffffff', 0.50),
      socketRim: dark ? mixHex(base, '#ffffff', 0.34) : '#ffffff',
      trayPad: dark ? mixHex(base, '#ffffff', 0.10) : mixHex(base, '#ffffff', 0.22),
      barFrom: '#38d39f',
      barTo: '#16b3ef'
    };
    return Object.assign({}, t, {
      skyTopRgb: hexToRgb(t.skyTop),
      skyBottomRgb: hexToRgb(t.skyBottom),
      fogRgb: hexToRgb(t.fogColor),
      hemiSkyRgb: hexToRgb(t.hemiSky),
      hemiGroundRgb: hexToRgb(t.hemiGround),
      plinthTopRgb: hexToRgb(t.plinthTop),
      plinthSideRgb: hexToRgb(t.plinthSide),
      plinthBaseRgb: hexToRgb(t.plinthBase),
      socketInnerRgb: hexToRgb(t.socketInner),
      socketRimRgb: hexToRgb(t.socketRim),
      trayPadRgb: hexToRgb(t.trayPad)
    });
  }

  const STUDIO_THEMES = [
    {
      name: 'Sky Studio',
      skyTop: '#9db8e6', skyBottom: '#6f92cc', fogColor: '#86a6db',
      cssBg: 'radial-gradient(circle at 50% 24%, #a8c1ea 0%, #86a6db 52%, #6b8ec8 100%)',
      hemiSky: '#e8f0ff', hemiGround: '#6c86b5',
      plinthTop: '#eef3fc', plinthSide: '#b8c8e6', plinthBase: '#879ec7',
      socketInner: '#c2d2ec', socketRim: '#ffffff', trayPad: '#9eb6df',
      barFrom: '#38d39f', barTo: '#16b3ef'
    },
    {
      name: 'Mint Breeze',
      skyTop: '#95ccbe', skyBottom: '#63a796', fogColor: '#7cbba9',
      cssBg: 'radial-gradient(circle at 50% 24%, #a0d4c6 0%, #7cbba9 52%, #5fa392 100%)',
      hemiSky: '#e6faf4', hemiGround: '#5f9a89',
      plinthTop: '#eaf7f3', plinthSide: '#add6ca', plinthBase: '#7bb2a2',
      socketInner: '#b7ded2', socketRim: '#ffffff', trayPad: '#93c5b7',
      barFrom: '#2ad68a', barTo: '#12c0c4'
    },
    {
      name: 'Peach Sorbet',
      skyTop: '#e3b6a4', skyBottom: '#c98d78', fogColor: '#d7a28f',
      cssBg: 'radial-gradient(circle at 50% 24%, #e9c0af 0%, #d7a28f 52%, #c58873 100%)',
      hemiSky: '#fff2ec', hemiGround: '#9c7163',
      plinthTop: '#fcf4ef', plinthSide: '#d4a997', plinthBase: '#aa7b68',
      socketInner: '#d7b0a0', socketRim: '#fffaf7', trayPad: '#cfa28f',
      barFrom: '#ff9642', barTo: '#ff4f73'
    },
    {
      name: 'Lavender Cloud',
      skyTop: '#b4a7e3', skyBottom: '#8979c7', fogColor: '#9f90d6',
      cssBg: 'radial-gradient(circle at 50% 24%, #beb2e8 0%, #9f90d6 52%, #8574c4 100%)',
      hemiSky: '#f0ecff', hemiGround: '#7a6cb0',
      plinthTop: '#f1edfc', plinthSide: '#c3b8e6', plinthBase: '#9687c7',
      socketInner: '#ccc3ea', socketRim: '#ffffff', trayPad: '#afa3db',
      barFrom: '#9e6bff', barTo: '#f15bb5'
    },
    {
      name: 'Buttercup Sun',
      skyTop: '#dfcc8f', skyBottom: '#c0a55b', fogColor: '#d0ba76',
      cssBg: 'radial-gradient(circle at 50% 24%, #e6d49b 0%, #d0ba76 52%, #bca055 100%)',
      hemiSky: '#fcf7e3', hemiGround: '#94834b',
      plinthTop: '#fcf7e6', plinthSide: '#d0c088', plinthBase: '#a59256',
      socketInner: '#d4c592', socketRim: '#fffdf2', trayPad: '#c7b579',
      barFrom: '#3bd671', barTo: '#f7b731'
    },
    {
      name: 'Lagoon Pearl',
      skyTop: '#8ec7e8', skyBottom: '#5ca3cf', fogColor: '#76b6dc',
      cssBg: 'radial-gradient(circle at 50% 24%, #9ad0ee 0%, #76b6dc 52%, #589fcc 100%)',
      hemiSky: '#e8f7ff', hemiGround: '#5d91b2',
      plinthTop: '#eaf6fd', plinthSide: '#a9cee5', plinthBase: '#7aa7c7',
      socketInner: '#b6d8ec', socketRim: '#ffffff', trayPad: '#8cbfe0',
      barFrom: '#20c9e0', barTo: '#4c7dff'
    },
    {
      name: 'Midnight Studio',
      isDark: true,
      skyTop: '#243154', skyBottom: '#131b33', fogColor: '#1b2645',
      cssBg: 'radial-gradient(circle at 50% 24%, #2b3a63 0%, #1b2645 54%, #11182d 100%)',
      hemiSky: '#c7d8ff', hemiGround: '#1a2340',
      plinthTop: '#334268', plinthSide: '#253152', plinthBase: '#18213a',
      socketInner: '#212c4a', socketRim: '#4a5c8a', trayPad: '#263356',
      barFrom: '#38d39f', barTo: '#7c5cff'
    }
  ].map(t => Object.assign({}, t, {
    skyTopRgb: hexToRgb(t.skyTop),
    skyBottomRgb: hexToRgb(t.skyBottom),
    fogRgb: hexToRgb(t.fogColor),
    hemiSkyRgb: hexToRgb(t.hemiSky),
    hemiGroundRgb: hexToRgb(t.hemiGround),
    plinthTopRgb: hexToRgb(t.plinthTop),
    plinthSideRgb: hexToRgb(t.plinthSide),
    plinthBaseRgb: hexToRgb(t.plinthBase),
    socketInnerRgb: hexToRgb(t.socketInner),
    socketRimRgb: hexToRgb(t.socketRim),
    trayPadRgb: hexToRgb(t.trayPad)
  }));

  const HEX_DIRS = [
    { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
    { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }
  ];

  function axialKey(q, r) {
    return q + ',' + r;
  }

  function axialToWorld(q, r) {
    return { x: HEX_SIZE * SQRT3 * (q + r * 0.5), z: HEX_SIZE * 1.5 * r };
  }

  function getNeighborKeys(q, r) {
    return HEX_DIRS.map(d => (q + d.q) + ',' + (r + d.r));
  }

  function computeBoardBounds(coords) {
    if (!coords.length) return { centerX: 0, centerZ: 0, maxRadius: 2 };
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const c of coords) {
      const p = axialToWorld(c.q, c.r);
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    const centerX = (minX + maxX) * 0.5;
    const centerZ = (minZ + maxZ) * 0.5;
    let maxRadius = 1.6;
    for (const c of coords) {
      const p = axialToWorld(c.q, c.r);
      const d = Math.hypot(p.x - centerX, p.z - centerZ) + HEX_SIZE * 1.05;
      if (d > maxRadius) maxRadius = d;
    }
    return { centerX, centerZ, maxRadius };
  }

  function makeHexDisc(radius) {
    const out = [];
    for (let q = -radius; q <= radius; q++) {
      const r1 = Math.max(-radius, -q - radius);
      const r2 = Math.min(radius, -q + radius);
      for (let r = r1; r <= r2; r++) out.push({ q, r });
    }
    return out;
  }

  function makeFilteredDisc(radius, pred) {
    const out = [];
    for (const c of makeHexDisc(radius)) {
      const s = -c.q - c.r;
      const dist = Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(s));
      if (pred(c.q, c.r, s, dist)) out.push(c);
    }
    return out;
  }

  // --- Merge / Cascade Solver ---
  function getTopRun(tiles) {
    const len = tiles.length;
    if (len === 0) return null;
    const color = tiles[len - 1];
    let i = len - 1;
    while (i > 0 && tiles[i - 1] === color) i--;
    const count = len - i;
    const underColor = i > 0 ? tiles[i - 1] : null;
    let groups = 1;
    for (let j = i; j > 0; j--) {
      if (tiles[j] !== tiles[j - 1]) groups++;
    }
    return { color, count, groups, underColor };
  }

  function isActiveOccupied(cell) {
    return !!cell && cell.lock.type === 'none' && cell.tiles.length > 0;
  }

  function findNextMergeTransfers(cells, preferredKeys) {
    const visited = new Set();
    const components = [];

    for (const cell of cells.values()) {
      if (!isActiveOccupied(cell) || visited.has(cell.key)) continue;
      const info = getTopRun(cell.tiles);
      if (!info) continue;
      const targetColor = info.color;
      const queue = [cell.key];
      const compKeys = [];
      visited.add(cell.key);
      let totalTop = 0;
      let hasPreferred = false;

      while (queue.length > 0) {
        const k = queue.shift();
        const cur = cells.get(k);
        const curInfo = getTopRun(cur.tiles);
        compKeys.push(k);
        totalTop += curInfo.count;
        if (preferredKeys.has(k)) hasPreferred = true;

        for (const nk of getNeighborKeys(cur.q, cur.r)) {
          if (visited.has(nk)) continue;
          const nc = cells.get(nk);
          if (!isActiveOccupied(nc)) continue;
          const nInfo = getTopRun(nc.tiles);
          if (nInfo && nInfo.color === targetColor) {
            visited.add(nk);
            queue.push(nk);
          }
        }
      }
      if (compKeys.length >= 2) {
        components.push({ color: targetColor, keys: compKeys, totalTop, hasPreferred });
      }
    }

    if (components.length === 0) return [];
    components.sort((a, b) => {
      if (a.hasPreferred !== b.hasPreferred) return a.hasPreferred ? -1 : 1;
      const ac = a.totalTop >= CLEAR_THRESHOLD ? 1 : 0;
      const bc = b.totalTop >= CLEAR_THRESHOLD ? 1 : 0;
      if (ac !== bc) return bc - ac;
      if (a.totalTop !== b.totalTop) return b.totalTop - a.totalTop;
      return b.keys.length - a.keys.length;
    });

    const chosen = components[0];
    const compSet = new Set(chosen.keys);
    let bestTarget = chosen.keys[0];
    let bestScore = -Infinity;

    for (const k of chosen.keys) {
      const cell = cells.get(k);
      const info = getTopRun(cell.tiles);
      let score = 0;
      if (info.groups === 1) {
        score += 1000;
      } else {
        score -= info.groups * 110;
        if (info.underColor !== null) {
          for (const nk of getNeighborKeys(cell.q, cell.r)) {
            const nc = cells.get(nk);
            if (!isActiveOccupied(nc)) continue;
            const nInfo = getTopRun(nc.tiles);
            if ((!compSet.has(nk) && nInfo.color === info.underColor) ||
                (compSet.has(nk) && nInfo.underColor === info.underColor)) {
              score -= 480;
              break;
            }
          }
        }
      }
      score += info.count * 16;
      if (preferredKeys.has(k)) score += 28;
      let degree = 0;
      for (const nk of getNeighborKeys(cell.q, cell.r)) {
        if (compSet.has(nk)) degree++;
      }
      score += degree * 18;
      if (score > bestScore || (score === bestScore && k < bestTarget)) {
        bestScore = score;
        bestTarget = k;
      }
    }

    const depth = new Map([[bestTarget, 0]]);
    const parent = new Map();
    const bfs = [bestTarget];
    let maxDepth = 0;
    while (bfs.length > 0) {
      const curKey = bfs.shift();
      const curCell = cells.get(curKey);
      const d = depth.get(curKey);
      for (const nk of getNeighborKeys(curCell.q, curCell.r)) {
        if (!compSet.has(nk) || depth.has(nk)) continue;
        depth.set(nk, d + 1);
        parent.set(nk, curKey);
        if (d + 1 > maxDepth) maxDepth = d + 1;
        bfs.push(nk);
      }
    }

    const fringe = chosen.keys.filter(k => depth.get(k) === maxDepth && k !== bestTarget);
    fringe.sort((a, b) => getTopRun(cells.get(a).tiles).count - getTopRun(cells.get(b).tiles).count);
    return fringe.map(fromKey => ({
      fromKey,
      toKey: parent.get(fromKey),
      color: chosen.color,
      count: getTopRun(cells.get(fromKey).tiles).count
    }));
  }

  function findClearableKeys(cells) {
    const ready = [];
    for (const cell of cells.values()) {
      if (!isActiveOccupied(cell)) continue;
      const info = getTopRun(cell.tiles);
      if (info && info.count >= CLEAR_THRESHOLD) ready.push({ key: cell.key, count: info.count });
    }
    ready.sort((a, b) => b.count - a.count);
    return ready.map(r => r.key);
  }

  function findMatchingNeighborsForDrop(cells, targetKey, topColor) {
    const cell = cells.get(targetKey);
    if (!cell || cell.lock.type !== 'none' || cell.tiles.length > 0) return [];
    const matches = [];
    for (const nk of getNeighborKeys(cell.q, cell.r)) {
      const nc = cells.get(nk);
      if (!isActiveOccupied(nc)) continue;
      const info = getTopRun(nc.tiles);
      if (info && info.color === topColor) matches.push(nk);
    }
    return matches;
  }

  function findRocketCluster(cells, centerKey, maxCount) {
    const center = cells.get(centerKey);
    if (!isActiveOccupied(center)) return [];
    if (maxCount <= 1) return [centerKey];
    const nbrs = [];
    for (const nk of getNeighborKeys(center.q, center.r)) {
      const nc = cells.get(nk);
      if (isActiveOccupied(nc)) nbrs.push(nc);
    }
    nbrs.sort((a, b) => b.tiles.length - a.tiles.length);
    const picked = [centerKey];
    for (const n of nbrs) {
      if (picked.length >= maxCount) break;
      picked.push(n.key);
    }
    if (picked.length < maxCount) {
      const rest = Array.from(cells.values())
        .filter(c => isActiveOccupied(c) && !picked.includes(c.key))
        .sort((a, b) => Math.hypot(a.x - center.x, a.z - center.z) - Math.hypot(b.x - center.x, b.z - center.z));
      for (const c of rest) {
        if (picked.length >= maxCount) break;
        picked.push(c.key);
      }
    }
    return picked;
  }

  function computeSmartShuffle(cells) {
    const occupied = Array.from(cells.values()).filter(isActiveOccupied);
    if (occupied.length < 2) return [];
    const keys = occupied.map(c => c.key);
    const keySet = new Set(keys);
    const keyToIdx = new Map(keys.map((k, i) => [k, i]));
    const keyToCell = new Map(occupied.map(c => [c.key, c]));
    const stacks = occupied.map(c => ({ originKey: c.key, tiles: c.tiles.slice(), info: getTopRun(c.tiles) }));
    const adj = new Map();
    for (const c of occupied) {
      adj.set(c.key, getNeighborKeys(c.q, c.r).filter(nk => keySet.has(nk)));
    }

    function scoreMapping(order) {
      let score = 0;
      let moved = 0;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const st = stacks[order[i]];
        if (st.originKey !== k) moved++;
        for (const nk of adj.get(k)) {
          if (nk <= k) continue;
          const nst = stacks[order[keyToIdx.get(nk)]];
          if (st.info.color === nst.info.color) {
            score += 32;
            if (st.info.count + nst.info.count >= CLEAR_THRESHOLD) score += 75;
            if (st.info.groups === 1 || nst.info.groups === 1) score += 18;
          }
        }
      }
      return moved === 0 ? -99999 : score + moved * 2.5;
    }

    function buildGreedy(offset) {
      const byColor = new Map();
      stacks.forEach((s, i) => {
        const arr = byColor.get(s.info.color);
        if (arr) arr.push(i);
        else byColor.set(s.info.color, [i]);
      });
      const groups = Array.from(byColor.values()).sort((a, b) => b.length - a.length);
      if (groups.length > 1) {
        const rot = offset % groups.length;
        groups.push(...groups.splice(0, rot));
      }
      const flat = [];
      for (const g of groups) {
        const copy = g.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
        }
        flat.push(...copy);
      }
      const slotOrder = [];
      const seen = new Set();
      const sIdx = offset % keys.length;
      const starts = keys.slice(sIdx).concat(keys.slice(0, sIdx));
      for (const sk of starts) {
        if (seen.has(sk)) continue;
        const q = [sk];
        seen.add(sk);
        while (q.length) {
          const cur = q.shift();
          slotOrder.push(keyToIdx.get(cur));
          const nbrs = adj.get(cur).slice().sort((a, b) => {
            const ca = keyToCell.get(a), cb = keyToCell.get(b);
            return (ca.x - cb.x) + (ca.z - cb.z) * 0.3;
          });
          for (const n of nbrs) {
            if (!seen.has(n)) { seen.add(n); q.push(n); }
          }
        }
      }
      const mapping = new Array(keys.length);
      for (let i = 0; i < slotOrder.length; i++) mapping[slotOrder[i]] = flat[i];
      return mapping;
    }

    let bestOrder = buildGreedy(0);
    let bestScore = scoreMapping(bestOrder);
    const greedyTries = Math.min(28, keys.length * 3);
    for (let t = 1; t < greedyTries; t++) {
      const cand = buildGreedy(t);
      const sc = scoreMapping(cand);
      if (sc > bestScore) { bestScore = sc; bestOrder = cand; }
    }
    for (let t = 0; t < 48; t++) {
      const cand = stacks.map((_, i) => i);
      for (let i = cand.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = cand[i]; cand[i] = cand[j]; cand[j] = tmp;
      }
      const sc = scoreMapping(cand);
      if (sc > bestScore) { bestScore = sc; bestOrder = cand; }
    }
    return keys.map((toKey, i) => ({
      fromKey: stacks[bestOrder[i]].originKey,
      toKey,
      tiles: stacks[bestOrder[i]].tiles
    }));
  }

  // --- Curated Board Shapes & Level Progression ---
  function repeatColor(c, n) {
    const a = new Array(n);
    for (let i = 0; i < n; i++) a[i] = c;
    return a;
  }

  function makeBands() {
    const out = [];
    for (let i = 0; i < arguments.length; i++) {
      const c = arguments[i][0], n = arguments[i][1];
      for (let j = 0; j < n; j++) out.push(c);
    }
    return out;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const SHAPES = {
    flower13: () => makeFilteredDisc(2, (q, r, s, d) => d <= 1 || q === 0 || r === 0 || s === 0),
    hex19: () => makeHexDisc(2),
    ring18: () => makeFilteredDisc(2, (q, r, s, d) => d >= 1),
    diamond21: () => makeFilteredDisc(3, (q, r, s) => Math.abs(q) <= 2 && Math.abs(r) <= 2 && Math.abs(s) <= 3 && !(Math.abs(q) === 2 && Math.abs(r) === 2 && Math.abs(s) > 2)),
    butterfly23: () => makeFilteredDisc(3, (q, r, s, d) => (d <= 2 && !(q === 0 && Math.abs(r) === 2)) || (Math.abs(q) === 3 && r !== 0 && s !== 0) || (Math.abs(s) === 3 && Math.abs(r) === 1)),
    clover24: () => makeFilteredDisc(3, (q, r, s, d) => d <= 2 || (q === 2 && r === 1) || (q === -1 && r === 2) || (q === -2 && r === -1) || (q === 1 && r === -2) || (q === 3 && r === -1) || (q === -3 && r === 1) || (s === 3 && q === -1)),
    hexPlus25: () => makeFilteredDisc(3, (q, r, s, d) => d <= 2 || q === 0 || r === 0 || s === 0),
    crown24: () => makeFilteredDisc(3, (q, r, s, d) => d <= 1 || (d === 2 && !(r === -2 && q === 1)) || (r === -3 && (q === 0 || q === 3)) || (q === 3 && r === -1) || (q === -3 && r === 1) || (r === 2 && Math.abs(q) <= 2) || (q === 2 && r === 1) || (q === -2 && r === 2)),
    ringDeluxe24: () => makeFilteredDisc(3, (q, r, s, d) => d !== 0 && (d <= 2 || q === 0 || r === 0 || s === 0)),
    hourglass21: () => makeFilteredDisc(3, (q, r, s) => Math.abs(r) <= 2 && (r === 0 ? Math.abs(q) <= 1 : Math.abs(r) === 1 ? Math.abs(q + r * 0.5) <= 2.1 : Math.abs(q) <= 3 && Math.abs(s) <= 3)),
    starburst25: () => makeFilteredDisc(3, (q, r, s, d) => d <= 2 || q === 0 || r === 0 || s === 0),
    wideHex27: () => makeFilteredDisc(3, (q, r, s, d) => d <= 3 && Math.abs(r) <= 2),
    trefoil28: () => makeFilteredDisc(3, (q, r, s, d) => d <= 2 || (q === 3 && (r === -1 || r === -2)) || (r === 3 && (s === -1 || s === -2)) || (s === 3 && (q === -1 || q === -2)) || q === 0),
    vault29: () => makeFilteredDisc(3, (q, r, s, d) => d <= 2 || (Math.abs(q) === 3 && r !== 0 && s !== 0) || (Math.abs(r) === 3 && q === 0) || (Math.abs(s) === 3 && q === 0)),
    grandRing30: () => makeFilteredDisc(3, (q, r, s, d) => d >= 2),
    citadel31: () => makeFilteredDisc(3, (q, r, s, d) => d <= 2 || (!(Math.abs(q) === 3 && (r === 0 || s === 0)) && !(Math.abs(r) === 3 && q === 0))),
    grandHex37: () => makeHexDisc(3)
  };

  const LEVEL_SPECS = {
    3:  { name: 'Halo Ring',       shape: 'ring18',       theme: 0, colors: 4, goal: 70,  seeds: 5, reward: 35 },
    4:  { name: 'Facet Diamond',   shape: 'diamond21',    theme: 0, colors: 4, goal: 82,  seeds: 6, reward: 40 },
    5:  { name: 'First Frost',     shape: 'hex19',        theme: 1, colors: 4, goal: 92,  seeds: 5, reward: 42, frost: ['0,-2', '2,0', '-2,2'] },
    6:  { name: 'Butterfly',       shape: 'butterfly23',  theme: 1, colors: 5, goal: 105, seeds: 6, reward: 45 },
    7:  { name: 'Golden Gates',    shape: 'hexPlus25',    theme: 1, colors: 5, goal: 118, seeds: 6, reward: 45, thresh: [['0,-3', 30], ['3,0', 30], ['0,3', 55], ['-3,0', 55]] },
    8:  { name: 'Frost Ring',      shape: 'ringDeluxe24', theme: 1, colors: 5, goal: 130, seeds: 6, reward: 50, frost: ['0,-3', '3,-3', '3,0', '0,3', '-3,3', '-3,0'] },
    9:  { name: 'Peach Crown',     shape: 'crown24',      theme: 2, colors: 5, goal: 138, seeds: 7, reward: 50, frost: ['-1,-1', '1,0'] },
    10: { name: 'Hourglass Flow',  shape: 'hourglass21',  theme: 2, colors: 5, goal: 148, seeds: 7, reward: 55, thresh: [['-1,0', 40], ['1,0', 40]] },
    11: { name: 'Starburst',       shape: 'starburst25',  theme: 2, colors: 5, goal: 158, seeds: 7, reward: 55, frost: ['0,-2', '2,-2', '2,0', '0,2', '-2,2', '-2,0'] },
    12: { name: 'Amber Terrace',   shape: 'wideHex27',    theme: 2, colors: 6, goal: 168, seeds: 8, reward: 60, thresh: [['-3,1', 50], ['3,-1', 50]] },
    13: { name: 'Iris Clover',     shape: 'clover24',     theme: 3, colors: 6, goal: 175, seeds: 7, reward: 60, frost: ['1,-1', '-1,1', '0,2'] },
    14: { name: 'Trefoil Spire',   shape: 'trefoil28',    theme: 3, colors: 6, goal: 185, seeds: 8, reward: 62, frost: ['0,-3', '0,3'], thresh: [['3,-2', 45], ['-2,3', 45], ['-1,-2', 80]] },
    15: { name: 'Prism Vault',     shape: 'vault29',      theme: 3, colors: 6, goal: 195, seeds: 8, reward: 65, frost: ['0,-2', '2,0', '-2,2', '2,-2'], thresh: [['0,-3', 60], ['0,3', 60]] },
    16: { name: 'Grand Garland',   shape: 'grandRing30',  theme: 3, colors: 6, goal: 205, seeds: 8, reward: 70, frost: ['0,-2', '2,0', '-2,2', '0,2'] },
    17: { name: 'Sunlit Citadel',  shape: 'citadel31',    theme: 4, colors: 6, goal: 215, seeds: 9, reward: 70, thresh: [['2,1', 55], ['-2,-1', 55], ['1,-3', 95], ['-1,3', 95]] },
    18: { name: 'Berry Bloom',     shape: 'wideHex27',    theme: 4, colors: 7, goal: 222, seeds: 8, reward: 72, frost: ['-2,0', '2,0', '0,-2', '0,2'] },
    19: { name: 'Honey Pavilion',  shape: 'hexPlus25',    theme: 4, colors: 7, goal: 230, seeds: 8, reward: 75, frost: ['1,-2', '-1,2', '2,-1', '-2,1'], thresh: [['3,-3', 65], ['-3,3', 65]] },
    20: { name: 'Golden Orbit',    shape: 'ringDeluxe24', theme: 4, colors: 7, goal: 240, seeds: 7, reward: 80, frost: ['2,-2', '-2,2', '0,-2', '0,2'] },
    21: { name: 'Lagoon Mirror',   shape: 'citadel31',    theme: 5, colors: 7, goal: 250, seeds: 9, reward: 82, frost: ['-1,-1', '1,1', '1,-2', '-1,2'], thresh: [['3,-1', 70], ['-3,1', 70]] },
    22: { name: 'Azure Mosaic',    shape: 'trefoil28',    theme: 5, colors: 8, goal: 258, seeds: 9, reward: 85, frost: ['0,-2', '2,-2', '-2,2', '0,2'] },
    23: { name: 'Pearl Carousel',  shape: 'grandHex37',   theme: 5, colors: 8, goal: 272, seeds: 10, reward: 90, frost: ['0,-3', '3,-3', '3,0', '0,3', '-3,3', '-3,0'], thresh: [['0,0', 80]] },
    24: { name: 'Hexellent Crown', shape: 'grandHex37',   theme: 5, colors: 8, goal: 295, seeds: 11, reward: 110, frost: ['2,-2', '-2,2', '2,0', '-2,0', '0,-2', '0,2'], thresh: [['0,-3', 75], ['3,0', 75], ['0,3', 130], ['-3,0', 130]] }
  };

  function seedBoardStacks(coords, locks, colorCount, seedCount, seed) {
    const rng = mulberry32(seed);
    const open = coords.filter(c => {
      const lk = locks.get(axialKey(c.q, c.r));
      return !lk || lk.type === 'none';
    });
    for (let i = open.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = open[i]; open[i] = open[j]; open[j] = tmp;
    }
    const placedTop = new Map();
    const placedTiles = new Map();
    for (const c of open) {
      if (placedTiles.size >= seedCount) break;
      const k = axialKey(c.q, c.r);
      const forbidden = new Set();
      for (const nk of getNeighborKeys(c.q, c.r)) {
        if (placedTop.has(nk)) forbidden.add(placedTop.get(nk));
      }
      const allowed = [];
      for (let ci = 0; ci < colorCount; ci++) {
        if (!forbidden.has(ci)) allowed.push(ci);
      }
      if (!allowed.length) continue;
      const topColor = allowed[Math.floor(rng() * allowed.length)];
      const twoBands = rng() < 0.55;
      let tiles;
      if (twoBands) {
        let botColor = Math.floor(rng() * colorCount);
        if (botColor === topColor) botColor = (topColor + 1) % colorCount;
        const bLen = 2 + Math.floor(rng() * 3);
        const tLen = 3 + Math.floor(rng() * 3);
        tiles = repeatColor(botColor, bLen).concat(repeatColor(topColor, tLen));
      } else {
        tiles = repeatColor(topColor, 3 + Math.floor(rng() * 3));
      }
      placedTop.set(k, topColor);
      placedTiles.set(k, tiles);
    }
    return coords.map(c => {
      const k = axialKey(c.q, c.r);
      return { q: c.q, r: c.r, lock: locks.get(k) || { type: 'none' }, tiles: placedTiles.get(k) || [] };
    });
  }

  function getLevelConfig(levelNum) {
    const level = Math.max(1, Math.floor(levelNum));
    if (level === 1) {
      const preset = new Map([
        ['-1,0', repeatColor(0, 6)],
        ['1,0', repeatColor(1, 6)],
        ['0,1', repeatColor(2, 6)]
      ]);
      return {
        level: 1, name: 'First Cascade', themeIndex: 0, colorCount: 3, goal: 36, rewardCoins: 30,
        cells: SHAPES.flower13().map(c => ({ q: c.q, r: c.r, lock: { type: 'none' }, tiles: (preset.get(axialKey(c.q, c.r)) || []).slice() })),
        initialTray: [makeBands([1, 4], [0, 4]), repeatColor(2, 5), makeBands([0, 3], [1, 3])],
        tutorial: { slotIndex: 0, targetKey: '0,0' }
      };
    }
    if (level === 2) {
      const preset = new Map([
        ['-1,0', repeatColor(0, 5)],
        ['1,-1', repeatColor(1, 5)],
        ['0,1', repeatColor(3, 5)],
        ['2,-1', repeatColor(2, 5)],
        ['-2,1', makeBands([1, 3], [2, 3])]
      ]);
      return {
        level: 2, name: 'Hex Flower', themeIndex: 0, colorCount: 4, goal: 55, rewardCoins: 32,
        cells: SHAPES.hex19().map(c => ({ q: c.q, r: c.r, lock: { type: 'none' }, tiles: (preset.get(axialKey(c.q, c.r)) || []).slice() })),
        initialTray: [makeBands([3, 3], [0, 4]), makeBands([2, 3], [1, 4]), repeatColor(3, 4)]
      };
    }
    const spec = LEVEL_SPECS[level];
    if (spec) {
      const coords = SHAPES[spec.shape]();
      const set = new Set(coords.map(c => axialKey(c.q, c.r)));
      const locks = new Map();
      if (spec.frost) for (const k of spec.frost) if (set.has(k)) locks.set(k, { type: 'frost' });
      if (spec.thresh) for (const pair of spec.thresh) if (set.has(pair[0])) locks.set(pair[0], { type: 'threshold', required: pair[1] });
      return {
        level, name: spec.name, themeIndex: spec.theme, colorCount: spec.colors,
        goal: spec.goal, rewardCoins: spec.reward,
        cells: seedBoardStacks(coords, locks, spec.colors, spec.seeds, level * 7919 + 103)
      };
    }
    // Deterministic procedural progression for Level 25+
    const pool = ['wideHex27', 'trefoil28', 'vault29', 'citadel31', 'grandHex37', 'starburst25', 'diamond21', 'ringDeluxe24'];
    const names = ['Crystal Deck', 'Prism Drift', 'Cascade Plaza', 'Velvet Loom', 'Sunbeam Court', 'Breeze Terrace', 'Radiant Hive', 'Cloud Pavilion'];
    const idx = level - 25;
    const rng = mulberry32(level * 104729 + 331);
    const coords = SHAPES[pool[idx % pool.length]]();
    const outer = coords.filter(c => Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(-c.q - c.r)) >= 2);
    for (let i = outer.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = outer[i]; outer[i] = outer[j]; outer[j] = tmp;
    }
    const frostN = Math.min(6, 2 + (level % 4));
    const threshN = Math.min(4, ((level + 1) % 3) + 1);
    const goal = 300 + (idx + 1) * 16;
    const locks = new Map();
    let cur = 0;
    for (let i = 0; i < frostN && cur < outer.length; i++, cur++) locks.set(axialKey(outer[cur].q, outer[cur].r), { type: 'frost' });
    for (let i = 0; i < threshN && cur < outer.length; i++, cur++) {
      locks.set(axialKey(outer[cur].q, outer[cur].r), { type: 'threshold', required: Math.round((goal * (0.25 + i * 0.14)) / 10) * 10 });
    }
    const colors = Math.min(8, 6 + (level % 3));
    return {
      level, name: names[idx % names.length], themeIndex: Math.floor((level - 1) / 4) % 6,
      colorCount: colors, goal, rewardCoins: 85 + Math.min(65, (level - 24) * 3),
      cells: seedBoardStacks(coords, locks, colors, Math.min(11, Math.floor(coords.length * 0.3)), level * 13397 + 17)
    };
  }

  function getEndlessConfig() {
    return {
      level: 0, name: 'Endless Zen', themeIndex: 0, colorCount: 4, goal: 999999, rewardCoins: 0,
      cells: seedBoardStacks(SHAPES.hexPlus25(), new Map(), 4, 5, (Date.now() & 0xfffffff) || 1337)
    };
  }

  function getEndlessColorCount(cleared) {
    if (cleared >= 620) return 8;
    if (cleared >= 400) return 7;
    if (cleared >= 220) return 6;
    if (cleared >= 95) return 5;
    return 4;
  }

  function generateTrayBatch(cells, colorCount, level) {
    const weights = new Array(colorCount).fill(1.0);
    let openFree = 0, openTotal = 0;
    for (const c of cells.values()) {
      if (c.lock.type !== 'none') continue;
      openTotal++;
      if (c.tiles.length === 0) {
        openFree++;
      } else {
        const info = getTopRun(c.tiles);
        if (info && info.color < colorCount) weights[info.color] += info.count >= 6 ? 2.15 : 1.15;
      }
    }
    function pickWeighted(exclude) {
      let total = 0;
      for (let i = 0; i < colorCount; i++) if (i !== exclude) total += weights[i];
      if (total <= 0) return Math.floor(Math.random() * colorCount);
      let r = Math.random() * total;
      for (let i = 0; i < colorCount; i++) {
        if (i === exclude) continue;
        r -= weights[i];
        if (r <= 0) return i;
      }
      return colorCount - 1;
    }
    const tight = openTotal > 0 && openFree / openTotal <= 0.34;
    const monoChance = tight ? 0.42 : level <= 2 ? 0.45 : level <= 6 ? 0.32 : 0.24;
    const triChance = level >= 7 && !tight ? 0.24 : level >= 12 ? 0.18 : 0.0;
    const batch = [];
    for (let i = 0; i < 3; i++) {
      const roll = Math.random();
      if (roll < monoChance) {
        batch.push(repeatColor(pickWeighted(-1), 3 + Math.floor(Math.random() * 4)));
      } else if (roll < monoChance + triChance) {
        const c1 = pickWeighted(-1), c2 = pickWeighted(c1), c3 = pickWeighted(c2);
        batch.push(makeBands([c1, 1 + Math.floor(Math.random() * 2)], [c2, 2], [c3, 2 + Math.floor(Math.random() * 2)]));
      } else {
        const bot = pickWeighted(-1), top = pickWeighted(bot);
        batch.push(makeBands([bot, 2 + Math.floor(Math.random() * 2)], [top, 2 + Math.floor(Math.random() * 3)]));
      }
    }
    return batch;
  }
  // =========================================================================
  // 2. PROCEDURAL ASMR AUDIO ENGINE, 3D MATH & STUDIO GLSL SHADERS
  // =========================================================================
  const PENTATONIC_MIDI = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];
  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicGain = null;
      this.noiseBuf = null;
      this.sfx = true;
      this.music = true;
      this.timer = null;
      this.step = 0;
    }
    configure(sfx, music) {
      this.sfx = !!sfx;
      this.music = !!music;
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(this.music ? 0.08 : 0.0, this.ctx.currentTime, 0.25);
      }
      if (this.music && this.ctx && this.ctx.state === 'running') this.startAmbient();
      else if (!this.music) this.stopAmbient();
    }
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.72;
        this.master.connect(this.ctx.destination);
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.music ? 0.08 : 0.0;
        this.musicGain.connect(this.master);
        const len = Math.floor(this.ctx.sampleRate * 0.6);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      if (this.music) this.startAmbient();
    }
    ready() {
      if (!this.sfx || !this.ctx || !this.master || this.ctx.state !== 'running') return null;
      return this.ctx;
    }
    startAmbient() {
      if (this.timer !== null) return;
      const chords = [
        [60, 64, 67, 71, 74],
        [57, 60, 64, 67, 72],
        [53, 57, 60, 64, 69],
        [55, 59, 62, 67, 71]
      ];
      this.timer = window.setInterval(() => {
        if (!this.music || !this.ctx || !this.musicGain || this.ctx.state !== 'running' || document.hidden) return;
        const now = this.ctx.currentTime;
        const chord = chords[Math.floor(this.step / 4) % chords.length];
        const note = chord[(this.step * 2 + (this.step % 3)) % chord.length];
        this.step++;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(midiToFreq(note), now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.24, now + 0.16);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.45);
        osc.connect(g); g.connect(this.musicGain);
        osc.start(now); osc.stop(now + 2.55);

        if (this.step % 4 === 1) {
          const bass = this.ctx.createOscillator();
          const lp = this.ctx.createBiquadFilter();
          const bg = this.ctx.createGain();
          bass.type = 'triangle';
          bass.frequency.setValueAtTime(midiToFreq(chord[0] - 12), now);
          lp.type = 'lowpass'; lp.frequency.value = 340;
          bg.gain.setValueAtTime(0.0001, now);
          bg.gain.linearRampToValueAtTime(0.22, now + 0.45);
          bg.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
          bass.connect(lp); lp.connect(bg); bg.connect(this.musicGain);
          bass.start(now); bass.stop(now + 4.5);
        }
      }, 1450);
    }
    stopAmbient() {
      if (this.timer !== null) { window.clearInterval(this.timer); this.timer = null; }
    }
    tone(type, f0, f1, dur, vol, delay = 0, attack = 0.006, fDur = dur) {
      const ctx = this.ready();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + fDur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(this.master);
      osc.start(t); osc.stop(t + dur + 0.02);
    }
    noise(filterType, f0, f1, q, dur, vol, attack = 0.006) {
      const ctx = this.ready();
      if (!ctx || !this.noiseBuf) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.Q.value = q;
      flt.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt); flt.connect(g); g.connect(this.master);
      src.start(t); src.stop(t + dur + 0.02);
    }
    playUiTap() { this.tone('sine', 520, 760, 0.08, 0.14, 0, 0.007, 0.055); }
    playPickup() { this.tone('triangle', 340, 580, 0.10, 0.20, 0, 0.007, 0.075); }
    playHoverSnap(matches) {
      const base = matches > 0 ? 720 + Math.min(3, matches) * 85 : 460;
      this.tone('sine', base, base * 1.12, 0.045, matches > 0 ? 0.08 : 0.042, 0, 0.004, 0.028);
    }
    playDrop() {
      this.tone('sine', 245, 118, 0.13, 0.28, 0, 0.005, 0.09);
      this.tone('triangle', 640, 380, 0.045, 0.11, 0, 0.003, 0.032);
    }
    playReturn() { this.tone('sine', 410, 270, 0.095, 0.11, 0, 0.006, 0.08); }
    playChipLand(stepIdx, combo) {
      const idx = Math.min(PENTATONIC_MIDI.length - 1, stepIdx + Math.min(4, combo));
      const freq = midiToFreq(PENTATONIC_MIDI[idx]);
      this.tone('triangle', freq, freq * 1.015, 0.125, 0.16, 0, 0.005, 0.04);
      this.tone('sine', freq * 2.02, freq * 2.02, 0.055, 0.065, 0, 0.003);
    }
    playTilePop(i, total, combo) {
      const u = total > 1 ? i / (total - 1) : 1;
      const midi = Math.min(101, 67 + Math.round(u * 14) + Math.min(3, combo) * 2);
      const f = midiToFreq(midi);
      this.tone('sine', f * 0.9, f * 1.18, 0.12, 0.145, 0, 0.005, 0.055);
    }
    playClearChord(combo) {
      const shift = Math.min(5, Math.max(0, combo - 1)) * 2;
      this.tone('sine', 112 + shift * 4, 58, 0.20, 0.22, 0, 0.006, 0.14);
      [72, 76, 79, 83, 86].forEach((m, i) => {
        this.tone('sine', midiToFreq(m + shift), midiToFreq(m + shift), 0.55, 0.11, i * 0.032, 0.014);
      });
      if (combo >= 2) {
        this.tone('triangle', midiToFreq(84 + shift), midiToFreq(91 + shift), 0.26, 0.09, 0.06, 0.01);
      }
    }
    playIceBreak() {
      [88, 93, 96, 100].forEach((m, i) => this.tone('triangle', midiToFreq(m), midiToFreq(m), 0.24, 0.09, i * 0.022));
      this.noise('highpass', 3200, 3200, 0.9, 0.14, 0.12, 0.004);
    }
    playSlotUnlock() {
      [67, 71, 74, 79].forEach((m, i) => this.tone('triangle', midiToFreq(m), midiToFreq(m), 0.34, 0.13, i * 0.045, 0.01));
    }
    playRocketLaunch() {
      this.tone('sine', 420, 1180, 0.34, 0.10, 0, 0.04, 0.30);
      this.noise('bandpass', 900, 2400, 1.6, 0.34, 0.11, 0.05);
    }
    playRocketImpact() {
      this.tone('sine', 220, 56, 0.28, 0.36, 0, 0.008, 0.24);
      this.noise('lowpass', 1750, 320, 0.8, 0.26, 0.24, 0.004);
    }
    playShuffle() {
      const ctx = this.ready();
      if (ctx && this.noiseBuf) {
        const t = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = 1.4;
        bp.frequency.setValueAtTime(480, t);
        bp.frequency.exponentialRampToValueAtTime(1600, t + 0.24);
        bp.frequency.exponentialRampToValueAtTime(620, t + 0.48);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.50);
        src.connect(bp); bp.connect(g); g.connect(this.master);
        src.start(t); src.stop(t + 0.52);
      }
      [64, 67, 72, 76, 79].forEach((m, i) => this.tone('triangle', midiToFreq(m), midiToFreq(m), 0.18, 0.11, i * 0.065, 0.01));
    }
    playTrayDeal() {
      [60, 64, 67].forEach((m, i) => {
        const f = midiToFreq(m);
        this.tone('sine', f * 0.85, f, 0.14, 0.12, i * 0.055, 0.008, 0.065);
      });
    }
    playVictory() {
      [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => {
        const f = midiToFreq(m);
        this.tone('triangle', f, f, 0.68, 0.17, i * 0.065, 0.012);
      });
    }
    playGameOver() {
      [67, 64, 62, 57].forEach((m, i) => {
        const f = midiToFreq(m);
        this.tone('sine', f, f, 0.44, 0.16, i * 0.11, 0.015);
      });
    }
  }

  // --- Scalar & Column-Major Mat4 Utilities ---
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }

  const M4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    identity(o) {
      o.fill(0); o[0] = o[5] = o[10] = o[15] = 1; return o;
    },
    multiply(o, a, b) {
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
            a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
            a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11],
            a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      for (let i = 0; i < 4; i++) {
        const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
        o[i * 4]     = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        o[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        o[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        o[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      }
      return o;
    },
    perspective(o, fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy * 0.5);
      const nf = 1.0 / (near - far);
      o.fill(0);
      o[0] = f / aspect;
      o[5] = f;
      o[10] = (far + near) * nf;
      o[11] = -1;
      o[14] = 2 * far * near * nf;
      return o;
    },
    ortho(o, left, right, bottom, top, near, far) {
      const lr = 1 / (left - right), bt = 1 / (bottom - top), nf = 1 / (near - far);
      o.fill(0);
      o[0] = -2 * lr;
      o[5] = -2 * bt;
      o[10] = 2 * nf;
      o[12] = (left + right) * lr;
      o[13] = (top + bottom) * bt;
      o[14] = (far + near) * nf;
      o[15] = 1;
      return o;
    },
    lookAt(o, ex, ey, ez, cx, cy, cz, ux, uy, uz) {
      let zx = ex - cx, zy = ey - cy, zz = ez - cz;
      let rl = 1 / (Math.hypot(zx, zy, zz) || 1);
      zx *= rl; zy *= rl; zz *= rl;
      let xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
      rl = 1 / (Math.hypot(xx, xy, xz) || 1);
      xx *= rl; xy *= rl; xz *= rl;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0;
      o[4] = xy; o[5] = yy; o[6] = zy; o[7] = 0;
      o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0;
      o[12] = -(xx * ex + xy * ey + xz * ez);
      o[13] = -(yx * ex + yy * ey + yz * ez);
      o[14] = -(zx * ex + zy * ey + zz * ez);
      o[15] = 1;
      return o;
    },
    fromTRSY(o, tx, ty, tz, ry, sx, sy, sz) {
      const c = Math.cos(ry), s = Math.sin(ry);
      o[0] = c * sx;  o[1] = 0;  o[2] = -s * sx; o[3] = 0;
      o[4] = 0;       o[5] = sy; o[6] = 0;       o[7] = 0;
      o[8] = s * sz;  o[9] = 0;  o[10] = c * sz; o[11] = 0;
      o[12] = tx;     o[13] = ty; o[14] = tz;    o[15] = 1;
      return o;
    },
    fromAxisAngleTranslate(o, tx, ty, tz, ax, ay, az, angle) {
      const s = Math.sin(angle), c = Math.cos(angle), t = 1 - c;
      o[0] = ax * ax * t + c;      o[1] = ay * ax * t + az * s; o[2] = az * ax * t - ay * s; o[3] = 0;
      o[4] = ax * ay * t - az * s; o[5] = ay * ay * t + c;      o[6] = az * ay * t + ax * s; o[7] = 0;
      o[8] = ax * az * t + ay * s; o[9] = ay * az * t - ax * s; o[10] = az * az * t + c;     o[11] = 0;
      o[12] = tx;                  o[13] = ty;                  o[14] = tz;                  o[15] = 1;
      return o;
    },
    fromEulerXYZ(o, tx, ty, tz, rx, ry, rz, s) {
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const cz = Math.cos(rz), sz = Math.sin(rz);
      o[0] = (cy * cz) * s;
      o[1] = (cx * sz + sx * sy * cz) * s;
      o[2] = (sx * sz - cx * sy * cz) * s;
      o[3] = 0;
      o[4] = (-cy * sz) * s;
      o[5] = (cx * cz - sx * sy * sz) * s;
      o[6] = (sx * cz + cx * sy * sz) * s;
      o[7] = 0;
      o[8] = sy * s;
      o[9] = (-sx * cy) * s;
      o[10] = (cx * cy) * s;
      o[11] = 0;
      o[12] = tx; o[13] = ty; o[14] = tz; o[15] = 1;
      return o;
    },
    fromUpSpin(o, tx, ty, tz, ux, uy, uz, spin, s) {
      const ul = 1 / (Math.hypot(ux, uy, uz) || 1);
      const yx = ux * ul, yy = uy * ul, yz = uz * ul;
      const rx0 = Math.abs(yy) < 0.92 ? 0 : 1, ry0 = Math.abs(yy) < 0.92 ? 1 : 0, rz0 = 0;
      let xx = ry0 * yz - rz0 * yy, xy = rz0 * yx - rx0 * yz, xz = rx0 * yy - ry0 * yx;
      const xl = 1 / (Math.hypot(xx, xy, xz) || 1);
      xx *= xl; xy *= xl; xz *= xl;
      const z0 = xy * yz - xz * yy, z1 = xz * yx - xx * yz, z2 = xx * yy - xy * yx;
      const cs = Math.cos(spin), sn = Math.sin(spin);
      const fx = xx * cs + z0 * sn, fy = xy * cs + z1 * sn, fz = xz * cs + z2 * sn;
      const bx = z0 * cs - xx * sn, by = z1 * cs - xy * sn, bz = z2 * cs - xz * sn;
      o[0] = fx * s; o[1] = fy * s; o[2] = fz * s; o[3] = 0;
      o[4] = yx * s; o[5] = yy * s; o[6] = yz * s; o[7] = 0;
      o[8] = bx * s; o[9] = by * s; o[10] = bz * s; o[11] = 0;
      o[12] = tx;    o[13] = ty;    o[14] = tz;    o[15] = 1;
      return o;
    },
    invert(o, a) {
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
            a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
            a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11],
            a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
      const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10,
            b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11,
            b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12,
            b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30,
            b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31,
            b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
      let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
      if (!det) return null;
      det = 1.0 / det;
      o[0]  = (a11 * b11 - a12 * b10 + a13 * b09) * det;
      o[1]  = (a02 * b10 - a01 * b11 - a03 * b09) * det;
      o[2]  = (a31 * b05 - a32 * b04 + a33 * b03) * det;
      o[3]  = (a22 * b04 - a21 * b05 - a23 * b03) * det;
      o[4]  = (a12 * b08 - a10 * b11 - a13 * b07) * det;
      o[5]  = (a00 * b11 - a02 * b08 + a03 * b07) * det;
      o[6]  = (a32 * b02 - a30 * b05 - a33 * b01) * det;
      o[7]  = (a20 * b05 - a22 * b02 + a23 * b01) * det;
      o[8]  = (a10 * b10 - a11 * b08 + a13 * b06) * det;
      o[9]  = (a01 * b08 - a00 * b10 - a03 * b06) * det;
      o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
      o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
      o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
      o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
      o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
      o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
      return o;
    },
    normalMat3(o, m) {
      const c0x = m[0], c0y = m[1], c0z = m[2],
            c1x = m[4], c1y = m[5], c1z = m[6],
            c2x = m[8], c2y = m[9], c2z = m[10];
      const x0 = c1y * c2z - c1z * c2y,
            x1 = c1z * c2x - c1x * c2z,
            x2 = c1x * c2y - c1y * c2x;
      let det = c0x * x0 + c0y * x1 + c0z * x2;
      if (!det) { o[0] = o[4] = o[8] = 1; o[1] = o[2] = o[3] = o[5] = o[6] = o[7] = 0; return o; }
      det = 1 / det;
      o[0] = x0 * det; o[1] = x1 * det; o[2] = x2 * det;
      o[3] = (c2y * c0z - c2z * c0y) * det;
      o[4] = (c2z * c0x - c2x * c0z) * det;
      o[5] = (c2x * c0y - c2y * c0x) * det;
      o[6] = (c0y * c1z - c0z * c1y) * det;
      o[7] = (c0z * c1x - c0x * c1z) * det;
      o[8] = (c0x * c1y - c0y * c1x) * det;
      return o;
    }
  };

  function rayIntersectPlaneY(ro, rd, planeY) {
    if (Math.abs(rd[1]) < 1e-5) return null;
    const t = (planeY - ro[1]) / rd[1];
    if (t <= 0) return null;
    return [ro[0] + rd[0] * t, planeY, ro[2] + rd[2] * t, t];
  }

  function rayIntersectCylinderY(ro, rd, cx, cz, radius, yMin, yMax) {
    let bestT = Infinity;
    const ox = ro[0] - cx, oz = ro[2] - cz;
    const a = rd[0] * rd[0] + rd[2] * rd[2];
    const b = 2 * (ox * rd[0] + oz * rd[2]);
    const c = ox * ox + oz * oz - radius * radius;
    if (a > 1e-6) {
      const disc = b * b - 4 * a * c;
      if (disc >= 0) {
        const sq = Math.sqrt(disc);
        const t1 = (-b - sq) / (2 * a);
        if (t1 > 0 && t1 < bestT) {
          const y = ro[1] + rd[1] * t1;
          if (y >= yMin && y <= yMax) bestT = t1;
        }
      }
    }
    if (Math.abs(rd[1]) > 1e-5) {
      const tt = (yMax - ro[1]) / rd[1];
      if (tt > 0 && tt < bestT) {
        const hx = ox + rd[0] * tt, hz = oz + rd[2] * tt;
        if (hx * hx + hz * hz <= radius * radius) bestT = tt;
      }
    }
    return bestT < Infinity ? bestT : -1;
  }

  // --- Studio GLSL Shaders ---
  const SHADERS = {
    skyVS: `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.9999, 1.0);
      }
    `,
    skyFS: `
      precision mediump float;
      uniform vec3 uTop;
      uniform vec3 uBottom;
      varying vec2 vUv;
      void main() {
        vec2 d = (vUv - vec2(0.5, 0.62)) * vec2(1.15, 1.0);
        float rad = clamp(1.0 - dot(d, d) * 0.85, 0.0, 1.0);
        float v = smoothstep(0.0, 1.0, clamp(vUv.y * 0.85 + rad * 0.22, 0.0, 1.0));
        vec3 col = mix(uBottom, uTop, v);
        // Subtle atmospheric horizon mist + warm-cool studio gradient + soft vignette
        float horizon = exp(-pow((vUv.y - 0.36) * 3.2, 2.0));
        col += vec3(0.025, 0.028, 0.035) * horizon;
        col += vec3(0.014, 0.008, -0.010) * (vUv.x - 0.5);
        float edge = length(vUv - vec2(0.5, 0.5));
        col *= 1.0 - smoothstep(0.35, 0.95, edge) * 0.09;
        col += vec3(0.010, 0.012, 0.015) * pow(rad, 3.0);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthVS: `
      attribute vec3 aPos;
      uniform mat4 uLightVP;
      uniform mat4 uModel;
      void main() {
        gl_Position = uLightVP * uModel * vec4(aPos, 1.0);
      }
    `,
    depthFS: `
      precision highp float;
      vec4 packDepth(float v) {
        vec4 enc = vec4(1.0, 255.0, 65025.0, 16581375.0) * v;
        enc = fract(enc);
        enc -= enc.yzww * vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0);
        return enc;
      }
      void main() {
        gl_FragColor = packDepth(clamp(gl_FragCoord.z, 0.0, 0.99999));
      }
    `,
    pbrVS: `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute float aShade;
      attribute float aZone;
      uniform mat4 uVP;
      uniform mat4 uLightVP;
      uniform mat4 uModel;
      uniform mat3 uNormalMat;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec4 vLightSpace;
      varying float vShade;
      varying float vZone;
      void main() {
        vec4 wp = uModel * vec4(aPos, 1.0);
        vWorldPos = wp.xyz;
        vNormal = normalize(uNormalMat * aNorm);
        vLightSpace = uLightVP * wp;
        vShade = aShade;
        vZone = aZone;
        gl_Position = uVP * wp;
      }
    `,
    pbrFS: `
      precision highp float;
      uniform vec3 uCamPos;
      uniform vec3 uKeyDir;
      uniform vec3 uRimDir;
      uniform vec3 uFillDir;
      uniform vec3 uHemiSky;
      uniform vec3 uHemiGround;
      uniform vec3 uFogColor;
      uniform vec2 uFogRange;
      uniform vec3 uTopColor;
      uniform vec3 uSideColor;
      uniform vec3 uEmissive;
      uniform float uRoughness;
      uniform float uMetalness;
      uniform float uClearcoat;
      uniform float uAlpha;
      uniform float uReceiveShadow;
      uniform float uTexel;
      uniform sampler2D uShadowMap;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec4 vLightSpace;
      varying float vShade;
      varying float vZone;

      float unpackDepth(vec4 rgba) {
        return dot(rgba, vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0));
      }

      float sampleShadow(vec3 N, vec3 L) {
        if (uReceiveShadow < 0.5) return 1.0;
        vec3 proj = vLightSpace.xyz / vLightSpace.w * 0.5 + 0.5;
        if (proj.x <= 0.01 || proj.x >= 0.99 || proj.y <= 0.01 || proj.y >= 0.99 || proj.z > 1.0) return 1.0;
        float ndl = max(dot(N, L), 0.0);
        float bias = max(0.0014 * (1.0 - ndl), 0.00055);
        float cur = proj.z - bias;
        float s = 0.0;
        float r = uTexel * 1.65;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy))) ? 1.0 : 0.0;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy + vec2( r,  r * 0.45)))) ? 1.0 : 0.0;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-r, -r * 0.45)))) ? 1.0 : 0.0;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-r * 0.45,  r)))) ? 1.0 : 0.0;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy + vec2( r * 0.45, -r)))) ? 1.0 : 0.0;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy + vec2( r * 1.5, -r * 0.9)))) ? 1.0 : 0.0;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-r * 1.5,  r * 0.9)))) ? 1.0 : 0.0;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy + vec2( r * 0.9,  r * 1.5)))) ? 1.0 : 0.0;
        s += (cur <= unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-r * 0.9, -r * 1.5)))) ? 1.0 : 0.0;
        return s / 9.0;
      }

      float ggxSpec(vec3 N, vec3 V, vec3 L, float rough) {
        vec3 H = normalize(V + L);
        float ndh = max(dot(N, H), 0.0);
        float a = max(0.055, rough * rough);
        float a2 = a * a;
        float d = ndh * ndh * (a2 - 1.0) + 1.0;
        return a2 / max(3.14159265 * d * d, 0.0005);
      }

      vec3 toLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
      vec3 acesMap(vec3 x) {
        return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      }

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(uCamPos - vWorldPos);
        vec3 baseSrgb = mix(uSideColor, uTopColor, clamp(vZone, 0.0, 1.0));
        float stackSep = mix(0.86, 1.0, clamp(vZone, 0.0, 1.0));
        vec3 albedo = toLinear(baseSrgb) * vShade * stackSep;

        float ndv = max(dot(N, V), 0.0);
        float fresnel = pow(1.0 - ndv, 4.0);

        // Luminous sky-to-bounce hemisphere ambient
        float hemiT = N.y * 0.5 + 0.5;
        vec3 hemi = mix(toLinear(uHemiGround), toLinear(uHemiSky), hemiT);

        // Softbox key directional light + crisp PCF shadow
        float sh = sampleShadow(N, uKeyDir);
        float keyDiff = max(dot(N, uKeyDir), 0.0);
        float wrapKey = clamp((dot(N, uKeyDir) + 0.24) / 1.24, 0.0, 1.0);
        float diffMix = mix(wrapKey * 0.36, keyDiff, 0.74) * mix(0.32, 1.0, sh);
        vec3 keyCol = vec3(0.96, 0.94, 0.90);

        // Cool rim kicker & pale pastel fill card
        float rimDiff = max(dot(N, uRimDir), 0.0);
        float fillDiff = max(dot(N, uFillDir), 0.0);

        vec3 diffuse = albedo * (1.0 - uMetalness * 0.78) * (
          hemi * 0.56 +
          keyCol * diffMix * 0.80 +
          vec3(0.76, 0.89, 1.0) * rimDiff * 0.16 +
          vec3(1.0, 0.94, 0.90) * fillDiff * 0.12
        );

        // Specular softbox reflections + metal tint
        vec3 F0 = mix(vec3(0.045), albedo, uMetalness);
        float specKey = ggxSpec(N, V, uKeyDir, uRoughness) * keyDiff * mix(0.28, 1.0, sh);
        float specRim = ggxSpec(N, V, uRimDir, max(0.22, uRoughness * 1.1)) * rimDiff;
        vec3 R = reflect(-V, N);
        float boxTop = smoothstep(0.48, 0.94, R.y) * (1.0 - uRoughness * 0.65);
        float boxSide = smoothstep(0.62, 0.96, dot(R, normalize(uKeyDir + vec3(0.0, 0.4, 0.0)))) * (1.0 - uRoughness * 0.55);
        vec3 envSpec = (vec3(1.0) * boxTop * 0.16 + vec3(1.0, 0.99, 0.96) * boxSide * 0.13 + toLinear(uHemiSky) * fresnel * (0.22 - uRoughness * 0.12));
        vec3 spec = mix(F0, vec3(1.0), fresnel * 0.75) * (specKey * 0.42 + specRim * 0.16) + F0 * envSpec * 0.95;
        spec += toLinear(uTopColor) * pow(1.0 - ndv, 3.4) * 0.08 * clamp(vZone, 0.0, 1.0);

        // Optional glossy lacquer / frosted crystal clearcoat sheen
        if (uClearcoat > 0.01) {
          float ccSpec = ggxSpec(N, V, uKeyDir, 0.14) * keyDiff * 0.45;
          spec += vec3(0.95, 0.99, 1.0) * uClearcoat * (ccSpec + fresnel * 0.42 + boxTop * 0.28);
        }

        vec3 col = diffuse + spec + toLinear(uEmissive) * 0.42;

        // Subtle airy studio fog blending distant backdrop plinths smoothly into sky
        float dist = length(uCamPos - vWorldPos);
        float fogF = smoothstep(uFogRange.x, uFogRange.y, dist);
        col = mix(col, toLinear(uFogColor), fogF);

        // Filmic tone curve back to calm, rich sRGB
        col = acesMap(col * 0.92);
        col = pow(col, vec3(1.0 / 2.2));
        gl_FragColor = vec4(col, uAlpha);
      }
    `,
    floorVS: `
      attribute vec3 aPos;
      uniform mat4 uVP;
      uniform mat4 uLightVP;
      uniform mat4 uModel;
      varying vec3 vWorldPos;
      varying vec4 vLightSpace;
      void main() {
        vec4 wp = uModel * vec4(aPos, 1.0);
        vWorldPos = wp.xyz;
        vLightSpace = uLightVP * wp;
        gl_Position = uVP * wp;
      }
    `,
    floorFS: `
      precision highp float;
      uniform sampler2D uShadowMap;
      uniform float uTexel;
      uniform vec3 uShadowCol;
      varying vec3 vWorldPos;
      varying vec4 vLightSpace;

      float unpackDepth(vec4 rgba) {
        return dot(rgba, vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0));
      }

      void main() {
        vec3 proj = vLightSpace.xyz / vLightSpace.w * 0.5 + 0.5;
        if (proj.x <= 0.01 || proj.x >= 0.99 || proj.y <= 0.01 || proj.y >= 0.99 || proj.z > 1.0) discard;
        float cur = proj.z - 0.0008;
        float s = 0.0;
        float r = uTexel * 2.5;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy))) ? 1.0 : 0.0;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy + vec2( r,  r * 0.4)))) ? 1.0 : 0.0;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-r, -r * 0.4)))) ? 1.0 : 0.0;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-r * 0.4,  r)))) ? 1.0 : 0.0;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy + vec2( r * 0.4, -r)))) ? 1.0 : 0.0;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy + vec2( r * 1.7, -r)))) ? 1.0 : 0.0;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-r * 1.7,  r)))) ? 1.0 : 0.0;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy + vec2( r,  r * 1.7)))) ? 1.0 : 0.0;
        s += (cur > unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-r, -r * 1.7)))) ? 1.0 : 0.0;
        float occ = s / 9.0;
        float edgeFade = 1.0 - smoothstep(10.0, 26.0, length(vWorldPos.xz));
        float alpha = occ * 0.175 * edgeFade;
        if (alpha < 0.002) discard;
        gl_FragColor = vec4(uShadowCol, alpha);
      }
    `,
    decalVS: `
      attribute vec3 aPos;
      attribute vec2 aUv;
      uniform mat4 uVP;
      uniform mat4 uModel;
      varying vec2 vUv;
      void main() {
        vUv = aUv;
        gl_Position = uVP * uModel * vec4(aPos, 1.0);
      }
    `,
    decalFS: `
      precision mediump float;
      uniform sampler2D uTex;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec4 c = texture2D(uTex, vUv);
        float a = c.a * uOpacity;
        if (a < 0.01) discard;
        gl_FragColor = vec4(c.rgb, a);
      }
    `,
    unlitVS: `
      attribute vec3 aPos;
      uniform mat4 uVP;
      uniform mat4 uModel;
      void main() {
        gl_Position = uVP * uModel * vec4(aPos, 1.0);
      }
    `,
    unlitFS: `
      precision mediump float;
      uniform vec3 uColor;
      uniform float uAlpha;
      void main() {
        gl_FragColor = vec4(uColor, uAlpha);
      }
    `
  };
  // =========================================================================
  // 3. PROCEDURAL SCULPTED 3D GEOMETRY & ZERO-DEPENDENCY WEBGL RENDERER
  // =========================================================================
  function createRoundedHexLoop(radius, cornerRadius, arcSegs) {
    const corners = [];
    for (let i = 0; i < 6; i++) {
      // Pointy-top vertices pointing along -Z/+Z, ordered CCW when viewed from +Y
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      corners.push([Math.cos(a) * radius, -Math.sin(a) * radius]);
    }
    const loop = [];
    for (let i = 0; i < 6; i++) {
      const prev = corners[(i + 5) % 6];
      const curr = corners[i];
      const next = corners[(i + 1) % 6];
      let v1x = prev[0] - curr[0], v1z = prev[1] - curr[1];
      const l1 = Math.hypot(v1x, v1z); v1x /= l1; v1z /= l1;
      let v2x = next[0] - curr[0], v2z = next[1] - curr[1];
      const l2 = Math.hypot(v2x, v2z); v2x /= l2; v2z /= l2;
      const sx = curr[0] + v1x * cornerRadius, sz = curr[1] + v1z * cornerRadius;
      const ex = curr[0] + v2x * cornerRadius, ez = curr[1] + v2z * cornerRadius;
      for (let k = 0; k <= arcSegs; k++) {
        const t = k / arcSegs;
        const it = 1 - t;
        const px = it * it * sx + 2 * it * t * curr[0] + t * t * ex;
        const pz = it * it * sz + 2 * it * t * curr[1] + t * t * ez;
        // Analytic outward 2D unit normal perpendicular-right of CCW tangent
        const tx = 2 * it * (curr[0] - sx) + 2 * t * (ex - curr[0]);
        const tz = 2 * it * (curr[1] - sz) + 2 * t * (ez - curr[1]);
        const tl = Math.hypot(tx, tz) || 1;
        const nx = -tz / tl, nz = tx / tl;
        loop.push([px, pz, nx, nz]);
      }
    }
    return loop;
  }

  function createMeshData() {
    return { verts: [], indices: [] }; // stride 8 floats: x,y,z, nx,ny,nz, shade, zone
  }
  function pushVert(md, x, y, z, nx, ny, nz, shade, zone) {
    const idx = md.verts.length / 8;
    md.verts.push(x, y, z, nx, ny, nz, shade, zone);
    return idx;
  }
  function pushTri(md, a, b, c) { md.indices.push(a, b, c); }

  function mergeMeshTransform(dst, src, m) {
    const nm = new Float32Array(9);
    M4.normalMat3(nm, m);
    const base = dst.verts.length / 8;
    const sv = src.verts;
    for (let i = 0; i < sv.length; i += 8) {
      const x = sv[i], y = sv[i + 1], z = sv[i + 2];
      const nx = sv[i + 3], ny = sv[i + 4], nz = sv[i + 5];
      const wx = m[0] * x + m[4] * y + m[8] * z + m[12];
      const wy = m[1] * x + m[5] * y + m[9] * z + m[13];
      const wz = m[2] * x + m[6] * y + m[10] * z + m[14];
      let rnx = nm[0] * nx + nm[3] * ny + nm[6] * nz;
      let rny = nm[1] * nx + nm[4] * ny + nm[7] * nz;
      let rnz = nm[2] * nx + nm[5] * ny + nm[8] * nz;
      const rl = 1 / (Math.hypot(rnx, rny, rnz) || 1);
      dst.verts.push(wx, wy, wz, rnx * rl, rny * rl, rnz * rl, sv[i + 6], sv[i + 7]);
    }
    for (let i = 0; i < src.indices.length; i++) dst.indices.push(base + src.indices[i]);
  }

  function buildBeveledHexPrism(radius, corner, height, bevSize, bevThick, bevSegs, arcSegs, bottomY, pokerAo) {
    const baseLoop = createRoundedHexLoop(radius, corner, arcSegs);
    const n = baseLoop.length;
    const md = createMeshData();
    const profile = []; // [offsetOut, y, nHoriz, nVert, zone]
    for (let i = 0; i <= bevSegs; i++) {
      const ang = -Math.PI * 0.5 + (i / bevSegs) * Math.PI * 0.5;
      profile.push([Math.cos(ang) * bevSize, bottomY + bevThick + Math.sin(ang) * bevThick, Math.cos(ang), Math.sin(ang), 0.0]);
    }
    for (let i = 0; i <= bevSegs; i++) {
      const ang = (i / bevSegs) * Math.PI * 0.5;
      const zone = i === bevSegs ? 1.0 : Math.pow(i / bevSegs, 2.2) * 0.55;
      profile.push([Math.cos(ang) * bevSize, bottomY + height - bevThick + Math.sin(ang) * bevThick, Math.cos(ang), Math.sin(ang), zone]);
    }

    function shadeAt(y) {
      if (!pokerAo) {
        const u = clamp((y - bottomY) / Math.max(0.001, height), 0, 1);
        return lerp(0.87, 1.02, u);
      }
      const u = clamp((y - bottomY) / Math.max(0.001, height), 0, 1);
      if (u < 0.22) return lerp(0.76, 0.95, u / 0.22);
      if (u < 0.78) return lerp(0.95, 1.01, (u - 0.22) / 0.56);
      if (u < 0.96) return lerp(1.01, 1.07, (u - 0.78) / 0.18);
      return 1.01;
    }

    const rings = [];
    for (const p of profile) {
      const ring = new Array(n);
      const sh = shadeAt(p[1]);
      for (let i = 0; i < n; i++) {
        const b = baseLoop[i];
        const px = b[0] + b[2] * p[0];
        const pz = b[1] + b[3] * p[0];
        ring[i] = pushVert(md, px, p[1], pz, b[2] * p[2], p[3], b[3] * p[2], sh, p[4]);
      }
      rings.push(ring);
    }

    for (let r = 0; r < rings.length - 1; r++) {
      const ra = rings[r], rb = rings[r + 1];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        pushTri(md, ra[i], ra[j], rb[j]);
        pushTri(md, ra[i], rb[j], rb[i]);
      }
    }

    // Flat sunlit top cap with subtle radial brightness falloff on poker chips
    const topY = bottomY + height;
    const topCenter = pushVert(md, 0, topY, 0, 0, 1, 0, pokerAo ? 1.04 : 1.01, 1.0);
    const topRing = new Array(n);
    for (let i = 0; i < n; i++) {
      const b = baseLoop[i];
      topRing[i] = pushVert(md, b[0], topY, b[1], 0, 1, 0, pokerAo ? 0.975 : 0.995, 1.0);
    }
    for (let i = 0; i < n; i++) pushTri(md, topCenter, topRing[i], topRing[(i + 1) % n]);

    // Flat bottom cap
    const botCenter = pushVert(md, 0, bottomY, 0, 0, -1, 0, 0.78, 1.0);
    const botRing = new Array(n);
    for (let i = 0; i < n; i++) {
      const b = baseLoop[i];
      botRing[i] = pushVert(md, b[0], bottomY, b[1], 0, -1, 0, 0.78, 1.0);
    }
    for (let i = 0; i < n; i++) pushTri(md, botCenter, botRing[(i + 1) % n], botRing[i]);

    return md;
  }

  function buildBeveledHexRing(outerR, innerR, outerCorner, innerCorner, height, bev, arcSegs, bottomY) {
    const outL = createRoundedHexLoop(outerR, outerCorner, arcSegs);
    const inL = createRoundedHexLoop(innerR, innerCorner, arcSegs);
    const n = outL.length;
    const md = createMeshData();
    const y0 = bottomY, y1 = bottomY + height - bev, y2 = bottomY + height;

    function addStrip(loopA, yA, nA, shA, zA, loopB, yB, nB, shB, zB, flip) {
      const ra = new Array(n), rb = new Array(n);
      for (let i = 0; i < n; i++) {
        const a = loopA[i], b = loopB[i];
        ra[i] = pushVert(md, a[0] + a[2] * nA[0], yA, a[1] + a[3] * nA[0], a[2] * nA[1], nA[2], a[3] * nA[1], shA, zA);
        rb[i] = pushVert(md, b[0] + b[2] * nB[0], yB, b[1] + b[3] * nB[0], b[2] * nB[1], nB[2], b[3] * nB[1], shB, zB);
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        if (!flip) { pushTri(md, ra[i], ra[j], rb[j]); pushTri(md, ra[i], rb[j], rb[i]); }
        else { pushTri(md, ra[i], rb[j], ra[j]); pushTri(md, ra[i], rb[i], rb[j]); }
      }
    }
    const s45 = Math.SQRT1_2;
    addStrip(outL, y0, [0, 1, 0], 0.9, 0, outL, y1, [0, 1, 0], 0.98, 0, false);
    addStrip(outL, y1, [0, s45, s45], 1.0, 0.5, outL, y2, [-bev, s45, s45], 1.04, 1.0, false);
    addStrip(outL, y2, [-bev, 0, 1], 1.02, 1.0, inL, y2, [bev, 0, 1], 1.02, 1.0, false);
    addStrip(inL, y2, [bev, -s45, s45], 0.96, 0.6, inL, y1, [0, -s45, s45], 0.88, 0.0, false);
    addStrip(inL, y1, [0, -1, 0], 0.86, 0, inL, y0, [0, -1, 0], 0.78, 0, false);
    return md;
  }

  function buildLatheMesh(pts, segs) {
    const md = createMeshData();
    const rings = [];
    for (let p = 0; p < pts.length; p++) {
      const r = pts[p][0], y = pts[p][1];
      const prev = pts[Math.max(0, p - 1)];
      const next = pts[Math.min(pts.length - 1, p + 1)];
      const dr = next[0] - prev[0], dy = next[1] - prev[1];
      const l = Math.hypot(dr, dy) || 1;
      const nr = dy / l, ny = -dr / l;
      const ring = new Array(segs);
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = -Math.sin(a);
        ring[i] = pushVert(md, ca * r, y, sa * r, ca * nr, ny, sa * nr, lerp(0.92, 1.04, p / Math.max(1, pts.length - 1)), 1.0);
      }
      rings.push(ring);
    }
    for (let p = 0; p < rings.length - 1; p++) {
      const ra = rings[p], rb = rings[p + 1];
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        pushTri(md, ra[i], ra[j], rb[j]);
        pushTri(md, ra[i], rb[j], rb[i]);
      }
    }
    return md;
  }

  function buildBoxMesh(w, h, d, cy = 0) {
    const md = createMeshData();
    const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    const faces = [
      { n: [0, 1, 0],  p: [[-hw, cy + hh, hd], [hw, cy + hh, hd], [hw, cy + hh, -hd], [-hw, cy + hh, -hd]] },
      { n: [0, -1, 0], p: [[-hw, cy - hh, -hd], [hw, cy - hh, -hd], [hw, cy - hh, hd], [-hw, cy - hh, hd]] },
      { n: [0, 0, 1],  p: [[-hw, cy - hh, hd], [hw, cy - hh, hd], [hw, cy + hh, hd], [-hw, cy + hh, hd]] },
      { n: [0, 0, -1], p: [[hw, cy - hh, -hd], [-hw, cy - hh, -hd], [-hw, cy + hh, -hd], [hw, cy + hh, -hd]] },
      { n: [1, 0, 0],  p: [[hw, cy - hh, hd], [hw, cy - hh, -hd], [hw, cy + hh, -hd], [hw, cy + hh, hd]] },
      { n: [-1, 0, 0], p: [[-hw, cy - hh, -hd], [-hw, cy - hh, hd], [-hw, cy + hh, hd], [-hw, cy + hh, -hd]] }
    ];
    for (const f of faces) {
      const b = md.verts.length / 8;
      for (const q of f.p) pushVert(md, q[0], q[1], q[2], f.n[0], f.n[1], f.n[2], 1.0, 1.0);
      pushTri(md, b, b + 1, b + 2); pushTri(md, b, b + 2, b + 3);
    }
    return md;
  }

  function buildFrostEmblemMesh() {
    const md = createMeshData();
    const bar = buildBoxMesh(0.96, 0.048, 0.088, 0);
    const tip = buildBoxMesh(0.27, 0.048, 0.068, 0);
    const core = buildBeveledHexPrism(0.15, 0.02, 0.056, 0.008, 0.008, 1, 1, -0.028, false);
    const m = M4.create();
    const mArm = M4.create();
    const mSub = M4.create();
    for (let i = 0; i < 3; i++) {
      M4.fromTRSY(mArm, 0, 0.365, 0, (i * Math.PI) / 3 + Math.PI / 6, 1, 1, 1);
      mergeMeshTransform(md, bar, mArm);
      for (const s of [-1, 1]) {
        M4.fromTRSY(mSub, s * 0.34, 0, 0.095, s * -0.78, 1, 1, 1);
        M4.multiply(m, mArm, mSub);
        mergeMeshTransform(md, tip, m);
        M4.fromTRSY(mSub, s * 0.34, 0, -0.095, s * 0.78, 1, 1, 1);
        M4.multiply(m, mArm, mSub);
        mergeMeshTransform(md, tip, m);
      }
    }
    M4.fromTRSY(m, 0, 0.368, 0, 0, 1, 1, 1);
    mergeMeshTransform(md, core, m);
    return md;
  }

  function buildRocketGeos() {
    const hull = buildLatheMesh([
      [0.01, -0.58], [0.18, -0.58], [0.27, -0.36], [0.32, -0.04],
      [0.315, 0.18], [0.275, 0.39], [0.205, 0.58], [0.01, 0.58]
    ], 18);

    const accent = createMeshData();
    const nose = buildLatheMesh([
      [0.208, 0.54], [0.185, 0.66], [0.125, 0.82], [0.048, 0.96], [0.002, 1.03]
    ], 18);
    const band = buildLatheMesh([
      [0.19, -0.59], [0.258, -0.40], [0.20, -0.40]
    ], 18);
    mergeMeshTransform(accent, nose, M4.identity(M4.create()));
    mergeMeshTransform(accent, band, M4.identity(M4.create()));

    // 3 swept rocket fins
    const fin = createMeshData();
    const poly = [[0, 0.2], [0.22, 0.05], [0.34, -0.34], [0.16, -0.38], [0.07, -0.18], [0, -0.18]];
    const hz = 0.032;
    const fBase = fin.verts.length / 8;
    for (const p of poly) pushVert(fin, p[0], p[1], hz, 0, 0, 1, 1.0, 1.0);
    for (let i = 1; i < poly.length - 1; i++) pushTri(fin, fBase, fBase + i + 1, fBase + i);
    const bBase = fin.verts.length / 8;
    for (const p of poly) pushVert(fin, p[0], p[1], -hz, 0, 0, -1, 0.92, 1.0);
    for (let i = 1; i < poly.length - 1; i++) pushTri(fin, bBase, bBase + i, bBase + i + 1);
    for (let i = 0; i < poly.length; i++) {
      const p0 = poly[i], p1 = poly[(i + 1) % poly.length];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l;
      const sb = fin.verts.length / 8;
      pushVert(fin, p0[0], p0[1], hz, nx, ny, 0, 0.95, 1.0);
      pushVert(fin, p0[0], p0[1], -hz, nx, ny, 0, 0.95, 1.0);
      pushVert(fin, p1[0], p1[1], -hz, nx, ny, 0, 0.95, 1.0);
      pushVert(fin, p1[0], p1[1], hz, nx, ny, 0, 0.95, 1.0);
      pushTri(fin, sb, sb + 1, sb + 2); pushTri(fin, sb, sb + 2, sb + 3);
    }
    const fm = M4.create();
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      M4.fromTRSY(fm, Math.cos(ang) * 0.21, -0.30, -Math.sin(ang) * 0.21, ang, 1, 1, 1);
      mergeMeshTransform(accent, fin, fm);
    }

    const nozzle = buildLatheMesh([
      [0.01, -0.76], [0.21, -0.76], [0.145, -0.57]
    ], 16);

    // Dual circular porthole gold bezels & glass discs along +Z/-Z
    const gold = createMeshData();
    const glass = createMeshData();
    const disc = buildLatheMesh([[0.005, 0], [0.145, 0], [0.15, 0.045], [0.115, 0.06], [0.005, 0.06]], 16);
    const lens = buildLatheMesh([[0.005, 0], [0.112, 0.01], [0.102, 0.055], [0.055, 0.08], [0.005, 0.086]], 14);
    for (const s of [-1, 1]) {
      const pm = M4.fromEulerXYZ(M4.create(), 0, 0.12, s * 0.275, s * Math.PI * 0.5, 0, 0, 1);
      mergeMeshTransform(gold, disc, pm);
      mergeMeshTransform(glass, lens, pm);
    }

    const flameOuter = buildLatheMesh([[0.002, -0.76], [0.12, -0.40], [0.21, 0], [0.002, 0]], 14);
    const flameInner = buildLatheMesh([[0.002, -0.46], [0.07, -0.22], [0.115, 0], [0.002, 0]], 12);
    return { hull, accent, nozzle, gold, glass, flameOuter, flameInner };
  }

  function buildCapsuleX(radius, halfLen) {
    const pts = [];
    const cap = 5;
    for (let i = 0; i <= cap; i++) {
      const a = -Math.PI * 0.5 + (i / cap) * Math.PI * 0.5;
      pts.push([Math.max(0.002, Math.cos(a) * radius), -halfLen + Math.sin(a) * radius]);
    }
    for (let i = 0; i <= cap; i++) {
      const a = (i / cap) * Math.PI * 0.5;
      pts.push([Math.max(0.002, Math.cos(a) * radius), halfLen + Math.sin(a) * radius]);
    }
    const cy = buildLatheMesh(pts, 12);
    const out = createMeshData();
    mergeMeshTransform(out, cy, M4.fromEulerXYZ(M4.create(), 0, 0, 0, 0, 0, Math.PI * 0.5, 1));
    return out;
  }

  function buildOctahedron(r) {
    const md = createMeshData();
    const v = [[0, r, 0], [r, 0, 0], [0, 0, -r], [-r, 0, 0], [0, 0, r], [0, -r, 0]];
    const tris = [[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,2,1],[5,3,2],[5,4,3],[5,1,4]];
    for (const t of tris) {
      const a = v[t[0]], b = v[t[1]], c = v[t[2]];
      let nx = (a[0] + b[0] + c[0]) / 3, ny = (a[1] + b[1] + c[1]) / 3, nz = (a[2] + b[2] + c[2]) / 3;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      const bi = md.verts.length / 8;
      pushVert(md, a[0], a[1], a[2], nx, ny, nz, 1, 1);
      pushVert(md, b[0], b[1], b[2], nx, ny, nz, 1, 1);
      pushVert(md, c[0], c[1], c[2], nx, ny, nz, 1, 1);
      pushTri(md, bi, bi + 1, bi + 2);
    }
    return md;
  }

  function buildSphere(r, lat, lon) {
    const pts = [];
    for (let i = 0; i <= lat; i++) {
      const a = -Math.PI * 0.5 + (i / lat) * Math.PI;
      pts.push([Math.max(0.002, Math.cos(a) * r), Math.sin(a) * r]);
    }
    return buildLatheMesh(pts, lon);
  }

  function buildHexWaveRing(innerR, outerR) {
    const verts = [], indices = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      const ca = Math.cos(a), sa = -Math.sin(a);
      verts.push(ca * outerR, 0, sa * outerR, ca * innerR, 0, sa * innerR);
      const j = (i + 1) % 6;
      indices.push(i * 2, j * 2, j * 2 + 1, i * 2, j * 2 + 1, i * 2 + 1);
    }
    return { verts, indices };
  }

  // --- Procedural Canvas2D Decal Drawing ---
  function drawColorSymbol(ctx, symbol, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (symbol === 'circle') {
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (symbol === 'diamond') {
      ctx.moveTo(0, -r); ctx.lineTo(r * 0.92, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.92, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (symbol === 'triangle') {
      ctx.moveTo(0, -r); ctx.lineTo(r * 0.98, r * 0.82); ctx.lineTo(-r * 0.98, r * 0.82);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (symbol === 'square') {
      ctx.fillRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
      ctx.strokeRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
    } else if (symbol === 'star') {
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r * 1.08 : r * 0.48;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (symbol === 'ring') {
      ctx.lineWidth = 6.5; ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    } else if (symbol === 'plus') {
      const t = r * 0.36, l = r * 0.96;
      ctx.fillRect(-l, -t, l * 2, t * 2);
      ctx.fillRect(-t, -l, t * 2, l * 2);
    } else {
      ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.moveTo(-r * 0.92, r * 0.36); ctx.lineTo(0, -r * 0.56); ctx.lineTo(r * 0.92, r * 0.36);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // --- Minimal Self-Contained WebGL Renderer ---
  class StudioRenderer {
    constructor(canvas) {
      const opts = {
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false
      };
      const gl = canvas.getContext('webgl', opts)
        || canvas.getContext('experimental-webgl', opts)
        || canvas.getContext('webgl', { alpha: false, failIfMajorPerformanceCaveat: false })
        || canvas.getContext('webgl2', { alpha: false, failIfMajorPerformanceCaveat: false })
        || canvas.getContext('webgl');
      if (!gl) throw new Error('WebGL not supported');
      this.gl = gl;
      this.anisoExt = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('MOZ_EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      this.maxAniso = this.anisoExt ? Math.min(8, gl.getParameter(this.anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4) : 1;
      this.shadowSize = 1536;
      this.activeProg = null;
      this.normalMat = new Float32Array(9);

      this.pSky = this.makeProgram(SHADERS.skyVS, SHADERS.skyFS, ['aPos'], ['uTop', 'uBottom']);
      this.pDepth = this.makeProgram(SHADERS.depthVS, SHADERS.depthFS, ['aPos'], ['uLightVP', 'uModel']);
      this.pPbr = this.makeProgram(
        SHADERS.pbrVS, SHADERS.pbrFS,
        ['aPos', 'aNorm', 'aShade', 'aZone'],
        ['uVP', 'uLightVP', 'uModel', 'uNormalMat', 'uCamPos', 'uKeyDir', 'uRimDir', 'uFillDir',
         'uHemiSky', 'uHemiGround', 'uFogColor', 'uFogRange', 'uTopColor', 'uSideColor', 'uEmissive',
         'uRoughness', 'uMetalness', 'uClearcoat', 'uAlpha', 'uReceiveShadow', 'uTexel', 'uShadowMap']
      );
      this.pFloor = this.makeProgram(SHADERS.floorVS, SHADERS.floorFS, ['aPos'], ['uVP', 'uLightVP', 'uModel', 'uShadowMap', 'uTexel', 'uShadowCol']);
      this.pDecal = this.makeProgram(SHADERS.decalVS, SHADERS.decalFS, ['aPos', 'aUv'], ['uVP', 'uModel', 'uTex', 'uOpacity']);
      this.pUnlit = this.makeProgram(SHADERS.unlitVS, SHADERS.unlitFS, ['aPos'], ['uVP', 'uModel', 'uColor', 'uAlpha']);

      this.initShadowTarget();
      this.initGeometries();

      this.capTexCache = new Map();
      this.lockTexCache = new Map();
      this.shadowBlobTex = this.buildContactShadowTex();

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
    }

    makeProgram(vsSrc, fsSrc, attribs, uniforms) {
      const gl = this.gl;
      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(s) || 'Shader compile failure');
        }
        return s;
      };
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(p) || 'Program link failure');
      }
      const a = {}, u = {};
      for (const k of attribs) a[k] = gl.getAttribLocation(p, k);
      for (const k of uniforms) u[k] = gl.getUniformLocation(p, k);
      return { p, a, u };
    }

    uploadPbr(md) {
      const gl = this.gl;
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(md.verts), gl.STATIC_DRAW);
      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(md.indices), gl.STATIC_DRAW);
      return { vb, ib, count: md.indices.length, stride: 32 };
    }

    uploadPos(verts, indices) {
      const gl = this.gl;
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      return { vb, ib, count: indices.length, stride: 12 };
    }

    initShadowTarget() {
      const gl = this.gl;
      const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 1024;
      this.shadowSize = maxTex >= 2048 ? 1536 : 1024;
      this.shadowFbo = gl.createFramebuffer();
      this.shadowTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.shadowSize, this.shadowSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      this.shadowRb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.shadowRb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, this.shadowSize, this.shadowSize);

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.shadowTex, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.shadowRb);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    initGeometries() {
      const gl = this.gl;
      this.skyVb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.skyVb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

      const dq = new Float32Array([
        -0.5, 0,  0.5, 0, 1,
         0.5, 0,  0.5, 1, 1,
         0.5, 0, -0.5, 1, 0,
        -0.5, 0, -0.5, 0, 0
      ]);
      this.decalVb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.decalVb);
      gl.bufferData(gl.ARRAY_BUFFER, dq, gl.STATIC_DRAW);
      this.decalIb = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.decalIb);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);

      this.geo = {
        tile: this.uploadPbr(buildBeveledHexPrism(0.84, 0.16, TILE_HEIGHT, 0.04, 0.04, 4, 4, 0, true)),
        shard: this.uploadPbr(buildBeveledHexPrism(0.20, 0.045, 0.076, 0.014, 0.014, 2, 2, -0.038, false)),
        plinthBody: this.uploadPbr(buildBeveledHexPrism(0.982, 0.135, 0.61, 0.034, 0.052, 3, 3, -0.61, false)),
        plinthFoot: this.uploadPbr(buildBeveledHexPrism(1.012, 0.145, 0.20, 0.028, 0.028, 2, 3, BOARD_FLOOR_Y, false)),
        socketDish: this.uploadPbr(buildBeveledHexPrism(0.875, 0.15, 0.046, 0.008, 0.008, 1, 3, -0.042, false)),
        socketRim: this.uploadPbr(buildBeveledHexRing(0.962, 0.865, 0.146, 0.142, 0.074, 0.02, 3, -0.016)),
        hoverRing: this.uploadPbr(buildBeveledHexRing(0.974, 0.845, 0.148, 0.14, 0.042, 0.012, 3, 0.038)),
        trayPad: this.uploadPbr(buildBeveledHexPrism(0.935, 0.175, 0.155, 0.03, 0.03, 3, 3, -0.155, false)),
        frostSlab: this.uploadPbr(buildBeveledHexPrism(0.815, 0.115, 0.355, 0.048, 0.058, 2, 3, 0, false)),
        frostEmblem: this.uploadPbr(buildFrostEmblemMesh()),
        lockPlate: this.uploadPbr(buildBeveledHexPrism(0.82, 0.14, 0.21, 0.036, 0.038, 3, 3, 0, false)),
        linkBar: this.uploadPbr(buildCapsuleX(0.088, 0.29)),
        spark: this.uploadPbr(buildOctahedron(0.115)),
        smoke: this.uploadPbr(buildSphere(0.24, 7, 10)),
        floor: this.uploadPos([-32, 0, 32, 32, 0, 32, 32, 0, -32, -32, 0, -32], [0, 1, 2, 0, 2, 3])
      };
      const wave = buildHexWaveRing(0.76, 1.0);
      this.geo.wave = this.uploadPos(wave.verts, wave.indices);

      const rg = buildRocketGeos();
      this.geo.rocketHull = this.uploadPbr(rg.hull);
      this.geo.rocketAccent = this.uploadPbr(rg.accent);
      this.geo.rocketNozzle = this.uploadPbr(rg.nozzle);
      this.geo.rocketGold = this.uploadPbr(rg.gold);
      this.geo.rocketGlass = this.uploadPbr(rg.glass);
      this.geo.rocketFlameOut = this.uploadPbr(rg.flameOuter);
      this.geo.rocketFlameIn = this.uploadPbr(rg.flameInner);
    }

    uploadCanvasTex(canvas, mipmap) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (mipmap) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (this.anisoExt && this.maxAniso > 1) {
          gl.texParameterf(gl.TEXTURE_2D, this.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, this.maxAniso);
        }
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }

    buildContactShadowTex() {
      const s = 128, c = document.createElement('canvas');
      c.width = s; c.height = s;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.05, s * 0.5, s * 0.5, s * 0.5);
      g.addColorStop(0, 'rgba(28,42,78,0.46)');
      g.addColorStop(0.55, 'rgba(28,42,78,0.20)');
      g.addColorStop(1, 'rgba(28,42,78,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      return this.uploadCanvasTex(c, false);
    }

    getCapBadgeTex(colorId, count, colorblind) {
      const key = colorId + '_' + count + '_' + (colorblind ? 1 : 0);
      if (this.capTexCache.has(key)) return this.capTexCache.get(key);
      const def = TILE_COLORS[colorId % TILE_COLORS.length];
      const s = 256, c = document.createElement('canvas');
      c.width = s; c.height = s;
      const ctx = c.getContext('2d');
      const fontSize = count >= 10 ? 114 : 128;
      const y = colorblind ? 104 : 132;
      ctx.font = `900 ${fontSize}px ui-rounded,"SF Pro Rounded","Fredoka","Nunito","Segoe UI",sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 16;
      ctx.strokeStyle = def.stroke;
      ctx.strokeText(String(count), s * 0.5, y + 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(count), s * 0.5, y);
      if (colorblind) drawColorSymbol(ctx, def.symbol, s * 0.5, 192, 22);
      const tex = this.uploadCanvasTex(c, true);
      this.capTexCache.set(key, tex);
      return tex;
    }

    getLockDecalTex(remaining) {
      const val = Math.max(0, remaining);
      if (this.lockTexCache.has(val)) return this.lockTexCache.get(val);
      const s = 256, c = document.createElement('canvas');
      c.width = s; c.height = s;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(255,248,224,0.95)';
      ctx.beginPath(); ctx.arc(128, 128, 88, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 8; ctx.strokeStyle = '#c88912'; ctx.stroke();

      ctx.save();
      ctx.translate(128, 84);
      ctx.strokeStyle = '#a46804'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -8, 17, Math.PI, 0);
      ctx.lineTo(17, 6);
      ctx.moveTo(-17, -8); ctx.lineTo(-17, 6);
      ctx.stroke();
      ctx.fillStyle = '#cf890c';
      drawRoundRect(ctx, -25, 4, 50, 34, 9);
      ctx.fill();
      ctx.fillStyle = '#fff5d1';
      ctx.beginPath(); ctx.arc(0, 20, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.font = '900 64px ui-rounded,"SF Pro Rounded","Fredoka","Nunito","Segoe UI",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#7c4c02';
      ctx.fillText(String(val), 128, 168);
      const tex = this.uploadCanvasTex(c, true);
      this.lockTexCache.set(val, tex);
      return tex;
    }

    use(prog) {
      if (this.activeProg === prog) return;
      const gl = this.gl;
      if (this.activeProg) {
        for (const k in this.activeProg.a) {
          const loc = this.activeProg.a[k];
          if (loc >= 0) gl.disableVertexAttribArray(loc);
        }
      }
      gl.useProgram(prog.p);
      for (const k in prog.a) {
        const loc = prog.a[k];
        if (loc >= 0) gl.enableVertexAttribArray(loc);
      }
      this.activeProg = prog;
    }

    beginShadowPass(lightVP) {
      const gl = this.gl;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
      gl.viewport(0, 0, this.shadowSize, this.shadowSize);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.use(this.pDepth);
      gl.uniformMatrix4fv(this.pDepth.u.uLightVP, false, lightVP);
    }

    drawDepth(mesh, model) {
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb);
      gl.vertexAttribPointer(this.pDepth.a.aPos, 3, gl.FLOAT, false, mesh.stride, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
      gl.uniformMatrix4fv(this.pDepth.u.uModel, false, model);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    beginMainPass(w, h, theme) {
      const gl = this.gl;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.clearDepth(1.0);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      // Gradient studio sky dome backdrop
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.disable(gl.BLEND);
      this.use(this.pSky);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.skyVb);
      gl.vertexAttribPointer(this.pSky.a.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(this.pSky.u.uTop, theme.skyTopRgb);
      gl.uniform3fv(this.pSky.u.uBottom, theme.skyBottomRgb);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
    }

    beginFloor(vp, lightVP, model, th) {
      const gl = this.gl;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      this.use(this.pFloor);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
      gl.uniform1i(this.pFloor.u.uShadowMap, 0);
      gl.uniform1f(this.pFloor.u.uTexel, 1 / this.shadowSize);
      const sb = th.skyBottomRgb;
      gl.uniform3f(this.pFloor.u.uShadowCol, sb[0] * 0.28, sb[1] * 0.28, sb[2] * 0.34);
      gl.uniformMatrix4fv(this.pFloor.u.uVP, false, vp);
      gl.uniformMatrix4fv(this.pFloor.u.uLightVP, false, lightVP);
      gl.uniformMatrix4fv(this.pFloor.u.uModel, false, model);
      const m = this.geo.floor;
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
      gl.vertexAttribPointer(this.pFloor.a.aPos, 3, gl.FLOAT, false, m.stride, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }

    beginPbr(vp, lightVP, camPos, keyDir, rimDir, fillDir, theme, transparent) {
      const gl = this.gl;
      if (transparent) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
      } else {
        gl.disable(gl.BLEND);
        gl.depthMask(true);
      }
      gl.enable(gl.CULL_FACE);
      const p = this.pPbr;
      this.use(p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
      gl.uniform1i(p.u.uShadowMap, 0);
      gl.uniform1f(p.u.uTexel, 1 / this.shadowSize);
      gl.uniformMatrix4fv(p.u.uVP, false, vp);
      gl.uniformMatrix4fv(p.u.uLightVP, false, lightVP);
      gl.uniform3fv(p.u.uCamPos, camPos);
      gl.uniform3fv(p.u.uKeyDir, keyDir);
      gl.uniform3fv(p.u.uRimDir, rimDir);
      gl.uniform3fv(p.u.uFillDir, fillDir);
      gl.uniform3fv(p.u.uHemiSky, theme.hemiSkyRgb);
      gl.uniform3fv(p.u.uHemiGround, theme.hemiGroundRgb);
      gl.uniform3fv(p.u.uFogColor, theme.fogRgb);
      const camDist = Math.hypot(camPos[0], camPos[1], camPos[2]);
      const fogStart = Math.max(28.0, camDist + 10.0);
      gl.uniform2f(p.u.uFogRange, fogStart, fogStart + 46.0);
    }

    drawPbr(mesh, model, topCol, sideCol, rough, metal, cc, alpha, recvShadow, emissive) {
      const gl = this.gl;
      const p = this.pPbr;
      M4.normalMat3(this.normalMat, model);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb);
      gl.vertexAttribPointer(p.a.aPos, 3, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(p.a.aNorm, 3, gl.FLOAT, false, 32, 12);
      gl.vertexAttribPointer(p.a.aShade, 1, gl.FLOAT, false, 32, 24);
      gl.vertexAttribPointer(p.a.aZone, 1, gl.FLOAT, false, 32, 28);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
      gl.uniformMatrix4fv(p.u.uModel, false, model);
      gl.uniformMatrix3fv(p.u.uNormalMat, false, this.normalMat);
      gl.uniform3fv(p.u.uTopColor, topCol);
      gl.uniform3fv(p.u.uSideColor, sideCol);
      gl.uniform3fv(p.u.uEmissive, emissive || ZERO3);
      gl.uniform1f(p.u.uRoughness, rough);
      gl.uniform1f(p.u.uMetalness, metal);
      gl.uniform1f(p.u.uClearcoat, cc);
      gl.uniform1f(p.u.uAlpha, alpha);
      gl.uniform1f(p.u.uReceiveShadow, recvShadow ? 1.0 : 0.0);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    beginUnlit(vp, doubleSided) {
      const gl = this.gl;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      if (doubleSided) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
      this.use(this.pUnlit);
      gl.uniformMatrix4fv(this.pUnlit.u.uVP, false, vp);
    }

    drawUnlit(mesh, model, color, alpha) {
      const gl = this.gl;
      const p = this.pUnlit;
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb);
      gl.vertexAttribPointer(p.a.aPos, 3, gl.FLOAT, false, mesh.stride, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
      gl.uniformMatrix4fv(p.u.uModel, false, model);
      gl.uniform3fv(p.u.uColor, color);
      gl.uniform1f(p.u.uAlpha, alpha);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    beginDecals(vp) {
      const gl = this.gl;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(-2, -2);
      this.use(this.pDecal);
      gl.uniformMatrix4fv(this.pDecal.u.uVP, false, vp);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.decalVb);
      gl.vertexAttribPointer(this.pDecal.a.aPos, 3, gl.FLOAT, false, 20, 0);
      gl.vertexAttribPointer(this.pDecal.a.aUv, 2, gl.FLOAT, false, 20, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.decalIb);
    }

    drawDecal(model, tex, opacity) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(this.pDecal.u.uTex, 0);
      gl.uniform1f(this.pDecal.u.uOpacity, opacity);
      gl.uniformMatrix4fv(this.pDecal.u.uModel, false, model);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }

    endDecals() {
      const gl = this.gl;
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.enable(gl.CULL_FACE);
      gl.depthMask(true);
    }
  }

  const ZERO3 = new Float32Array([0, 0, 0]);
  const WHITE3 = new Float32Array([1, 1, 1]);
  const FROST_COL = new Float32Array(hexToRgb('#8fe5ff'));
  const FROST_EMI = new Float32Array(hexToRgb('#3eb4e8'));
  const FROST_RIDGE = new Float32Array(hexToRgb('#f4fcff'));
  const FROST_RIDGE_EMI = new Float32Array(hexToRgb('#bdefff'));
  const LOCK_GOLD = new Float32Array(hexToRgb('#f5be3d'));
  const ROCKET_BODY = new Float32Array(hexToRgb('#fffaf3'));
  const ROCKET_NOZZLE = new Float32Array(hexToRgb('#4f5e7a'));
  const ROCKET_GOLD = new Float32Array(hexToRgb('#ffd147'));
  const ROCKET_GLASS = new Float32Array(hexToRgb('#30c5ff'));
  const ROCKET_FLAME_OUT = new Float32Array(hexToRgb('#ffaa00'));
  const ROCKET_FLAME_IN = new Float32Array(hexToRgb('#fff4b8'));
  const ROCKET_ACCENTS = [
    new Float32Array(hexToRgb('#ff445d')),
    new Float32Array(hexToRgb('#ff8c2b')),
    new Float32Array(hexToRgb('#8d5bff'))
  ];
  const RING_RED = new Float32Array(hexToRgb('#ff425e'));
  const RING_AMBER = new Float32Array(hexToRgb('#ffb020'));
  const RING_MINT = new Float32Array(hexToRgb('#34d399'));
  const WAVE_ORANGE = new Float32Array(hexToRgb('#ff6a4d'));
  const WAVE_YELLOW = new Float32Array(hexToRgb('#ffe066'));
  const ICE_SHARD_COL = new Float32Array(hexToRgb('#b6f1ff'));
  const GOLD_SHARD_COL = new Float32Array(hexToRgb('#ffd23f'));
  // =========================================================================
  // 4. GAME ENGINE, TWO-PASS RENDER LOOP & RESPONSIVE UI CONTROLLER
  // =========================================================================
  function defaultSave() {
    return {
      highestLevel: 1,
      currentLevel: 1,
      coins: 120,
      boosters: { rocket: 2, tripleRocket: 1, shuffle: 2 },
      endlessBest: 0,
      endlessBestCombo: 0,
      settings: { sfx: true, music: true, colorblind: false, haptics: true, themeMode: 'auto', customThemeHex: '#76b6dc' }
    };
  }

  function loadSave() {
    const b = defaultSave();
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return b;
      const p = JSON.parse(raw);
      if (p && p.f !== undefined && Array.isArray(p.b)) {
        const f = Number(p.f) || 0;
        return {
          highestLevel: Math.max(1, Number(p.h) || 1),
          currentLevel: Math.max(1, Number(p.l) || 1),
          coins: Math.max(0, Number.isFinite(p.c) ? Number(p.c) : b.coins),
          boosters: {
            rocket: Math.max(0, Number.isFinite(p.b[0]) ? Number(p.b[0]) : b.boosters.rocket),
            tripleRocket: Math.max(0, Number.isFinite(p.b[1]) ? Number(p.b[1]) : b.boosters.tripleRocket),
            shuffle: Math.max(0, Number.isFinite(p.b[2]) ? Number(p.b[2]) : b.boosters.shuffle)
          },
          endlessBest: Math.max(0, Number(p.e) || 0),
          endlessBestCombo: Math.max(0, Number(p.k) || 0),
          settings: {
            sfx: !!(f & 1),
            music: !!(f & 2),
            colorblind: !!(f & 4),
            haptics: !!(f & 8),
            themeMode: (f & 16) ? 'custom' : 'auto',
            customThemeHex: /^#[0-9a-fA-F]{6}$/.test(p.t || '') ? p.t : '#76b6dc'
          }
        };
      }
      return {
        highestLevel: Math.max(1, Number(p.highestLevel) || 1),
        currentLevel: Math.max(1, Number(p.currentLevel) || 1),
        coins: Math.max(0, Number.isFinite(p.coins) ? Number(p.coins) : b.coins),
        boosters: {
          rocket: Math.max(0, Number.isFinite(p.boosters && p.boosters.rocket) ? Number(p.boosters.rocket) : b.boosters.rocket),
          tripleRocket: Math.max(0, Number.isFinite(p.boosters && p.boosters.tripleRocket) ? Number(p.boosters.tripleRocket) : b.boosters.tripleRocket),
          shuffle: Math.max(0, Number.isFinite(p.boosters && p.boosters.shuffle) ? Number(p.boosters.shuffle) : b.boosters.shuffle)
        },
        endlessBest: Math.max(0, Number(p.endlessBest) || 0),
        endlessBestCombo: Math.max(0, Number(p.endlessBestCombo) || 0),
        settings: {
          sfx: p.settings && p.settings.sfx !== undefined ? !!p.settings.sfx : true,
          music: p.settings && p.settings.music !== undefined ? !!p.settings.music : true,
          colorblind: p.settings && p.settings.colorblind !== undefined ? !!p.settings.colorblind : false,
          haptics: p.settings && p.settings.haptics !== undefined ? !!p.settings.haptics : true,
          themeMode: p.settings && p.settings.themeMode === 'custom' ? 'custom' : 'auto',
          customThemeHex: p.settings && /^#[0-9a-fA-F]{6}$/.test(p.settings.customThemeHex || '') ? p.settings.customThemeHex : '#76b6dc'
        }
      };
    } catch (e) {
      return b;
    }
  }

  const STAR_SVG_ON = '<svg viewBox="0 0 36 36" width="100%" height="100%" fill="none"><path d="M18 3.6L22.2 12.2L31.7 13.6L24.8 20.3L26.5 29.8L18 25.3L9.5 29.8L11.2 20.3L4.3 13.6L13.8 12.2L18 3.6Z" fill="#ffd23f" stroke="#e09100" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 7.5L20.4 12.5L25.6 13.3L18 16.5L13.6 13.8L15.8 12.5L18 7.5Z" fill="#fff6b8" fill-opacity="0.85"/></svg>';
  const STAR_SVG_OFF = '<svg viewBox="0 0 36 36" width="100%" height="100%" fill="none"><path d="M18 3.6L22.2 12.2L31.7 13.6L24.8 20.3L26.5 29.8L18 25.3L9.5 29.8L11.2 20.3L4.3 13.6L13.8 12.2L18 3.6Z" fill="#d5deee" stroke="#b2c0d9" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  const MINI_COIN_SVG = '<svg viewBox="0 0 28 28" width="14" height="14" fill="none"><circle cx="14" cy="14" r="12" fill="#f59e0b"/><circle cx="14" cy="13" r="10.6" fill="#ffd84d"/><polygon points="14,8.2 18.2,10.6 18.2,15.4 14,17.8 9.8,15.4 9.8,10.6" fill="#fff8d1"/></svg>';
  const LOCK_MINI_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" fill-opacity="0.2"/><path d="M8 11V7.8a4 4 0 0 1 8 0V11"/></svg>';

  class HexellentGame {
    constructor() {
      this.canvas = document.getElementById('gl-canvas');
      this.appEl = document.getElementById('app');
      this.glr = new StudioRenderer(this.canvas);
      this.audio = new SoundEngine();
      this.save = loadSave();
      this.audio.configure(this.save.settings.sfx, this.save.settings.music);

      this.mode = 'levels';
      this.phase = 'playing';
      this.config = getLevelConfig(this.save.currentLevel);
      this.theme = STUDIO_THEMES[0];
      this.cells = new Map();
      this.cellAnim = new Map();
      this.tray = [null, null, null];
      this.trayAnim = [
        { spawn: 1, delay: 0, lift: 0, scale: 1 },
        { spawn: 1, delay: 0, lift: 0, scale: 1 },
        { spawn: 1, delay: 0, lift: 0, scale: 1 }
      ];

      this.progress = 0;
      this.score = 0;
      this.moves = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.activeColors = 3;
      this.armedBooster = null;
      this.selectedSlot = null;
      this.tutorial = null;
      this.lastStars = 0;
      this.lastCoins = 0;
      this.lastBonusText = '';
      this.prevCoins = this.save.coins;
      this.activeModal = null;
      this.bannerTimer = 0;
      this.lastBannerKey = '';
      this.showOrbitTip = true;
      this.runToken = 0;

      // Matrices & vectors reused per frame (zero GC spikes)
      this.fovRad = (34 * Math.PI) / 180;
      this.proj = M4.create();
      this.view = M4.create();
      this.vp = M4.create();
      this.invVP = M4.create();
      this.lightProj = M4.create();
      this.lightView = M4.create();
      this.lightVP = M4.create();
      this.floorMat = M4.fromTRSY(M4.create(), 0, BOARD_FLOOR_Y - 0.004, 0, 0, 1, 1, 1);
      this.camPos = new Float32Array([0, 18, 14]);
      this.keyDir = new Float32Array([-0.4, 0.78, 0.48]);
      this.rimDir = new Float32Array([0.55, 0.62, -0.56]);
      this.fillDir = new Float32Array([0.58, 0.44, 0.68]);

      // Framing & camera orbit
      this.boardRadius = 4.2;
      this.defaultYaw = 0;
      this.defaultPitch = 0.91;
      this.camYaw = 0;
      this.targetYaw = 0;
      this.camPitch = 0.91;
      this.targetPitch = 0.91;
      this.camZoom = 1.0;
      this.targetZoom = 1.0;
      this.baseDistance = 20;
      this.trayForwardDist = 6.0;
      this.traySpacing = 2.35;
      this.trayScale = 0.86;
      this.shakeMag = 0;
      this.viewW = 1;
      this.viewH = 1;
      this.dpr = 1;
      this.time = 0;
      this.lastCamMoved = false;
      this.contextLost = false;

      // Drag / pointer / pinch state
      this.pointers = new Map();
      this.primaryId = null;
      this.primaryType = 'mouse';
      this.downPos = { x: 0, y: 0 };
      this.downTime = 0;
      this.lastPos = { x: 0, y: 0 };
      this.isOrbiting = false;
      this.orbitButton = 0;
      this.dragSlot = null;
      this.dragPos = [0, 0, 0];
      this.dragTarget = [0, 0, 0];
      this.dragVel = [0, 0, 0];
      this.dragRotY = 0;
      this.dragScale = 0.86;
      this.hoveredCellKey = null;
      this.hoveredMatchKeys = [];
      this.hoveredWillClear = false;
      this.hoveredBoosterKeys = [];
      this.pinchDist0 = 0;
      this.pinchZoom0 = 1;
      this.pinchAngle = 0;
      this.heldKeys = new Set();

      // Ambient parallax background hex plinths
      this.backdropHexes = [
        [-21, -13.5, -14, 3.2], [22, -14.2, -12, 3.6], [-25, -16.0, 6, 3.8],
        [26, -13.5, 9, 3.1],   [-17, -18.5, -24, 4.0], [18, -17.0, -25, 3.5],
        [-16, -15.0, 18, 3.4], [17, -16.5, 17, 3.7]
      ].map((p, i) => ({ x: p[0], baseY: p[1], z: p[2], s: p[3], ry: (i * Math.PI) / 9, spd: 0.36 + (i % 4) * 0.1, ph: i * 1.15 }));

      // Dynamic animation queues
      this.tasks = [];
      this.flyingChips = [];
      this.flyingStacks = [];
      this.poppingChips = [];
      this.flyingLocks = [];
      this.particles = [];
      this.waves = [];
      this.rockets = [];

      this.matPool = [];
      this.matIdx = 0;
      this.opaqueList = [];
      this.shadowList = [];
      this.transList = [];
      this.unlitList = [];
      this.decalList = [];

      this.cacheDom();
      this.bindEvents();
      this.resize();
      this.loadLevel(this.save.currentLevel, 'levels');
      this.showTitle(true);

      window.setTimeout(() => {
        this.showOrbitTip = false;
        this.el.orbitTip.style.opacity = '0';
        window.setTimeout(() => this.el.orbitTip.classList.add('hidden'), 430);
      }, 6800);

      this.lastFrame = performance.now();
      this.raf = requestAnimationFrame(t => this.frame(t));
    }

    allocMat() {
      if (this.matIdx >= this.matPool.length) this.matPool.push(M4.create());
      return this.matPool[this.matIdx++];
    }

    cacheDom() {
      const g = id => document.getElementById(id);
      this.el = {
        btnLevels: g('btn-levels'),
        iconGrid: g('icon-mode-grid'),
        iconZen: g('icon-mode-zen'),
        levelText: g('hud-level-text'),
        progPill: g('hud-progress-pill'),
        barWrap: g('hud-bar-wrap'),
        barFill: g('hud-bar-fill'),
        barLabel: g('hud-bar-label'),
        endlessWrap: g('hud-endless-wrap'),
        scoreVal: g('hud-score-val'),
        bestVal: g('hud-best-val'),
        coinPill: g('hud-coin-pill'),
        coinsVal: g('hud-coins-val'),
        btnMute: g('btn-mute'),
        iconSoundOn: g('icon-sound-on'),
        iconSoundOff: g('icon-sound-off'),
        btnRestart: g('btn-restart'),
        btnSettings: g('btn-settings'),
        aimBanner: g('aim-banner'),
        aimText: g('aim-banner-text'),
        btnCancelAim: g('btn-cancel-aim'),
        selectChip: g('select-chip'),
        btnResetView: g('btn-reset-view'),
        levelBanner: g('level-banner'),
        levelBannerTitle: g('level-banner-title'),
        levelBannerNote: g('level-banner-note'),
        lowSpaceChip: g('low-space-chip'),
        orbitTip: g('orbit-tip'),
        boostRocket: g('boost-rocket'),
        boostTriple: g('boost-triple'),
        boostShuffle: g('boost-shuffle'),
        badgeRocket: g('badge-rocket'),
        badgeTriple: g('badge-triple'),
        badgeShuffle: g('badge-shuffle'),
        tutLayer: g('tutorial-layer'),
        tutPath: g('tut-path'),
        tutDot: g('tut-dot'),
        tutHand: g('tut-hand'),
        orbsLayer: g('orbs-layer'),
        calloutsLayer: g('callouts-layer'),
        modalWin: g('modal-win'),
        winBadge: g('win-badge'),
        winSubtitle: g('win-subtitle'),
        winStars: g('win-stars'),
        winTiles: g('win-tiles'),
        winCombo: g('win-combo'),
        winCoins: g('win-coins'),
        winBonus: g('win-bonus'),
        btnWinReplay: g('btn-win-replay'),
        btnWinNext: g('btn-win-next'),
        modalLose: g('modal-lose'),
        loseSubtitle: g('lose-subtitle'),
        loseRecapTrack: g('lose-recap-track'),
        loseRecapFill: g('lose-recap-fill'),
        btnRescue: g('btn-rescue'),
        btnLoseRetry: g('btn-lose-retry'),
        modalLevels: g('modal-levels'),
        modalLevelsPanel: g('modal-levels-panel'),
        btnCloseLevels: g('btn-close-levels'),
        btnStartEndless: g('btn-start-endless'),
        menuEndlessBest: g('menu-endless-best'),
        levelsGrid: g('levels-grid'),
        modalSettings: g('modal-settings'),
        modalSettingsPanel: g('modal-settings-panel'),
        btnCloseSettings: g('btn-close-settings'),
        togSfx: g('tog-sfx'),
        swSfx: g('sw-sfx'),
        togMusic: g('tog-music'),
        swMusic: g('sw-music'),
        togCb: g('tog-cb'),
        swCb: g('sw-cb'),
        togHaptics: g('tog-haptics'),
        swHaptics: g('sw-haptics'),
        themeActiveName: g('theme-active-name'),
        btnThemeAuto: g('btn-theme-auto'),
        lblThemeRgb: g('lbl-theme-rgb'),
        inpThemeRgb: g('inp-theme-rgb'),
        themeRgbDot: g('theme-rgb-dot'),
        btnSetRestart: g('btn-set-restart'),
        btnSetCamera: g('btn-set-camera'),
        btnSetHelp: g('btn-set-help'),
        btnSetHome: g('btn-set-home'),
        screenTitle: g('screen-title'),
        titleLevelSub: g('title-level-sub'),
        titleCoinsVal: g('title-coins-val'),
        titleEndlessBest: g('title-endless-best'),
        btnTitlePlay: g('btn-title-play'),
        btnTitleEndless: g('btn-title-endless'),
        btnTitleLevels: g('btn-title-levels'),
        btnTitleHelp: g('btn-title-help'),
        btnTitleSettings: g('btn-title-settings'),
        modalHelp: g('modal-help'),
        btnCloseHelp: g('btn-close-help'),
        btnHelpOk: g('btn-help-ok'),
        modalConfirm: g('modal-confirm'),
        confirmBadge: g('confirm-badge'),
        confirmHeading: g('confirm-heading'),
        confirmSubtitle: g('confirm-subtitle'),
        btnConfirmCancel: g('btn-confirm-cancel'),
        btnConfirmOk: g('btn-confirm-ok'),
        btnResetSave: g('btn-reset-save'),
        resetConfirmRow: g('reset-confirm-row'),
        btnResetKeep: g('btn-reset-keep'),
        btnResetWipe: g('btn-reset-wipe')
      };
    }

    persist() {
      try {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      } catch (e) {}
    }

    hideOrbitTip() {
      if (!this.showOrbitTip) return;
      this.showOrbitTip = false;
      this.el.orbitTip.classList.add('hidden');
    }

    canVibrateDevice() {
      return typeof navigator.vibrate === 'function' && (window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : /Android|Mobile/i.test(navigator.userAgent || ''));
    }

    vibe(ms) {
      if (!this.save.settings.haptics) return;
      try { if (this.canVibrateDevice()) navigator.vibrate(ms); } catch (e) {}
    }

    syncCursor(x, y) {
      if (!this.canvas) return;
      let cur = 'default';
      if (!this.inTitle && !this.activeModal && (this.phase === 'playing' || this.phase === 'resolving')) {
        if (this.armedBooster && this.phase === 'playing') cur = 'crosshair';
        else if (this.dragSlot !== null || this.isOrbiting) cur = 'grabbing';
        else if (x !== undefined && this.hitTestTray(x, y) !== null) cur = 'grab';
        else if (this.phase === 'playing' && this.selectedSlot !== null && this.hoveredCellKey) cur = 'pointer';
      }
      if (this.canvas.style.cursor !== cur) this.canvas.style.cursor = cur;
    }

    showTitle(initial) {
      this.inTitle = true;
      this.closeModals(true);
      this.appEl.classList.add('in-title');
      this.el.screenTitle.classList.remove('hidden');
      this.syncCursor();
      this.el.titleLevelSub.textContent = 'LEVEL ' + (this.save.currentLevel || 1);
      if (this.el.titleCoinsVal) this.el.titleCoinsVal.textContent = String(this.save.coins | 0);
      if (this.el.titleEndlessBest) {
        const eb = this.save.endlessBest | 0;
        this.el.titleEndlessBest.classList.toggle('hidden', eb <= 0);
        this.el.titleEndlessBest.textContent = 'BEST ' + eb;
      }
      if (!initial) {
        this.loadLevel(this.save.currentLevel || 1, 'levels');
      }
    }

    hideTitle() {
      if (!this.inTitle) return;
      this.inTitle = false;
      this.appEl.classList.remove('in-title');
      this.el.screenTitle.classList.add('hidden');
    }

    hasBoardProgress() {
      return !this.inTitle && this.phase === 'playing' && this.moves > 0;
    }

    requestConfirm(title, sub, okLabel, onConfirm) {
      if (!this.hasBoardProgress()) {
        onConfirm();
        return;
      }
      this.pendingConfirm = onConfirm;
      this.el.confirmBadge.textContent = okLabel === 'Restart' ? 'Restart' : 'Leave Board';
      this.el.confirmHeading.textContent = title;
      this.el.confirmSubtitle.textContent = sub;
      this.el.btnConfirmOk.textContent = okLabel;
      this.openModal('confirm');
    }

    openModal(kind) {
      this.audio.unlock();
      this.audio.playUiTap();
      this.vibe(8);
      this.activeModal = kind;
      this.el.modalLevels.classList.toggle('hidden', kind !== 'levels');
      this.el.modalSettings.classList.toggle('hidden', kind !== 'settings');
      this.el.modalHelp.classList.toggle('hidden', kind !== 'help');
      this.el.modalConfirm.classList.toggle('hidden', kind !== 'confirm');
      this.el.btnResetSave.classList.remove('hidden');
      this.el.resetConfirmRow.classList.add('hidden');
      if (kind === 'levels') this.renderLevelsGrid();
      if (kind === 'settings') this.syncSettingsUi();
    }

    closeModals(silent) {
      if (!this.activeModal) return;
      if (!silent) { this.audio.unlock(); this.audio.playUiTap(); this.vibe(8); }
      this.activeModal = null;
      this.el.modalLevels.classList.add('hidden');
      this.el.modalSettings.classList.add('hidden');
      this.el.modalHelp.classList.add('hidden');
      this.el.modalConfirm.classList.add('hidden');
    }

    renderLevelsGrid() {
      this.el.menuEndlessBest.textContent = String(this.save.endlessBest);
      const total = Math.max(HANDCRAFTED_LEVEL_COUNT, Math.ceil((this.save.highestLevel + 4) / 4) * 4);
      const frag = document.createDocumentFragment();
      for (let lvl = 1; lvl <= total; lvl++) {
        const unlocked = lvl <= this.save.highestLevel;
        const current = this.mode === 'levels' && this.config.level === lvl;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hex-btn lvl-tile ' + (current ? 'current' : unlocked ? 'unlocked' : 'locked');
        btn.disabled = !unlocked;
        if (unlocked) {
          btn.innerHTML = `<span class="lvl-num">${lvl}</span>`;
          btn.addEventListener('click', () => {
            this.audio.unlock();
            this.audio.playUiTap();
            if (this.inTitle) {
              this.hideTitle();
              this.closeModals(true);
              this.loadLevel(lvl, 'levels');
              return;
            }
            if (this.mode === 'levels' && this.config.level === lvl && !this.hasBoardProgress()) {
              this.closeModals(true);
              return;
            }
            const isSame = this.mode === 'levels' && this.config.level === lvl;
            this.requestConfirm(
              isSame ? `Restart Level ${lvl}?` : `Switch to Level ${lvl}?`,
              this.mode === 'endless' ? 'Your current Endless Zen run will be reset.' : `Your current moves on Level ${this.config.level} will be lost.`,
              isSame ? 'Restart' : 'Switch',
              () => { this.closeModals(true); this.loadLevel(lvl, 'levels'); }
            );
          });
        } else {
          btn.innerHTML = `${LOCK_MINI_SVG}<span class="lvl-num-sm">${lvl}</span>`;
        }
        frag.appendChild(btn);
      }
      this.el.levelsGrid.innerHTML = '';
      this.el.levelsGrid.appendChild(frag);
    }

    syncSettingsUi() {
      const s = this.save.settings;
      this.el.swSfx.classList.toggle('on', s.sfx);
      this.el.togSfx.setAttribute('aria-checked', String(s.sfx));
      this.el.swMusic.classList.toggle('on', s.music);
      this.el.togMusic.setAttribute('aria-checked', String(s.music));
      this.el.swCb.classList.toggle('on', s.colorblind);
      this.el.togCb.setAttribute('aria-checked', String(s.colorblind));
      if (this.el.togHaptics) {
        this.el.togHaptics.style.display = this.canVibrateDevice() ? '' : 'none';
        this.el.swHaptics.classList.toggle('on', s.haptics);
        this.el.togHaptics.setAttribute('aria-checked', String(s.haptics));
      }
      if (this.el.themeActiveName && this.el.btnThemeAuto && this.el.lblThemeRgb) {
        const isCustom = s.themeMode === 'custom';
        const autoIdx = this.mode === 'endless' ? Math.floor(this.progress / 140) % 6 : (this.config ? this.config.themeIndex : 0);
        const autoName = STUDIO_THEMES[((autoIdx % 6) + 6) % 6].name;
        this.el.themeActiveName.textContent = isCustom ? ('Custom (' + s.customThemeHex.toUpperCase() + ')') : ('Auto (' + autoName + ')');
        this.el.btnThemeAuto.classList.toggle('active', !isCustom);
        this.el.lblThemeRgb.classList.toggle('active', isCustom);
        if (this.el.inpThemeRgb) this.el.inpThemeRgb.value = s.customThemeHex;
        if (this.el.themeRgbDot) this.el.themeRgbDot.style.background = isCustom ? s.customThemeHex : '';
      }
    }

    updateSettings(partial) {
      this.audio.unlock();
      Object.assign(this.save.settings, partial);
      if (partial.themeMode !== undefined || partial.customThemeHex !== undefined) {
        const autoIdx = this.mode === 'endless' ? Math.floor(this.progress / 140) % 6 : (this.config ? this.config.themeIndex : 0);
        this.applyTheme(autoIdx);
      }
      this.audio.configure(this.save.settings.sfx, this.save.settings.music);
      if (!partial._silent) this.audio.playUiTap();
      this.persist();
      this.syncSettingsUi();
      this.syncHud();
    }

    bumpElement(el) {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    }

    applyTheme(themeIdx) {
      if (this.save && this.save.settings && this.save.settings.themeMode === 'custom') {
        this.theme = buildCustomStudioTheme(this.save.settings.customThemeHex);
      } else {
        this.theme = STUDIO_THEMES[((themeIdx % 6) + 6) % 6];
      }
      this.appEl.style.background = this.theme.cssBg;
      this.appEl.classList.toggle('ui-dark', !!this.theme.isDark);
      this.appEl.classList.toggle('ui-custom', !!this.theme.uiVars);
      const varKeys = ['--ui-bg-top', '--ui-bg-bot', '--ui-card-bg', '--ui-card-alt', '--ui-border', '--ui-shadow', '--ui-text', '--ui-sub', '--ui-accent'];
      for (const k of varKeys) {
        if (this.theme.uiVars && this.theme.uiVars[k]) this.appEl.style.setProperty(k, this.theme.uiVars[k]);
        else this.appEl.style.removeProperty(k);
      }
      document.documentElement.style.setProperty('--bar-from', this.theme.barFrom);
      document.documentElement.style.setProperty('--bar-to', this.theme.barTo);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', this.theme.fogColor);
    }

    showLevelBanner() {
      const key = this.mode + '_' + this.config.level;
      if (key === this.lastBannerKey) return;
      this.lastBannerKey = key;
      const note = this.mode === 'endless'
        ? 'Clear stacks endlessly as new colors arrive'
        : this.config.level === 5 ? 'Clear 10 tiles beside ice to melt it'
        : this.config.level === 7 ? 'Clear tiles to unlock golden slots'
        : '';
      this.el.levelBannerTitle.textContent = this.config.name;
      this.el.levelBannerNote.textContent = note;
      this.el.levelBannerNote.classList.toggle('hidden', !note);
      this.el.levelBanner.classList.remove('hidden');
      this.bumpElement(this.el.levelBanner);
      if (this.bannerTimer) window.clearTimeout(this.bannerTimer);
      this.bannerTimer = window.setTimeout(() => {
        this.bannerTimer = 0;
        this.el.levelBanner.classList.add('hidden');
      }, note ? 4200 : 2100);
    }

    clearEffects() {
      this.tasks.length = 0;
      this.flyingChips.length = 0;
      this.flyingStacks.length = 0;
      this.poppingChips.length = 0;
      this.flyingLocks.length = 0;
      this.particles.length = 0;
      this.waves.length = 0;
      this.rockets.length = 0;
    }

    loadLevel(levelNum, mode) {
      this.runToken++;
      this.clearEffects();
      this.cancelDrag(false);
      this.mode = mode || 'levels';
      this.phase = 'playing';
      this.armedBooster = null;
      this.selectedSlot = null;
      this.hoveredCellKey = null;
      this.hoveredMatchKeys = [];
      this.hoveredWillClear = false;
      this.hoveredBoosterKeys = [];
      this.progress = 0;
      this.score = 0;
      this.moves = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.lastStars = 0;
      this.lastCoins = 0;
      this.lastBonusText = '';

      if (this.mode === 'endless') {
        this.config = getEndlessConfig();
      } else {
        const clamped = Math.max(1, Math.floor(levelNum));
        this.config = getLevelConfig(clamped);
        this.save.currentLevel = clamped;
        this.persist();
      }

      this.activeColors = this.config.colorCount;
      this.tutorial = this.config.tutorial ? Object.assign({}, this.config.tutorial) : null;
      this.applyTheme(this.config.themeIndex);

      const bounds = computeBoardBounds(this.config.cells);
      this.boardRadius = bounds.maxRadius;
      this.cells.clear();
      this.cellAnim.clear();

      for (const seed of this.config.cells) {
        const key = axialKey(seed.q, seed.r);
        const wp = axialToWorld(seed.q, seed.r);
        const x = wp.x - bounds.centerX;
        const z = wp.z - bounds.centerZ;
        this.cells.set(key, {
          key, q: seed.q, r: seed.r, x, z,
          lock: seed.lock ? Object.assign({}, seed.lock) : { type: 'none' },
          tiles: seed.tiles ? seed.tiles.slice() : []
        });
        const dist = Math.hypot(x, z);
        const ca = { popScale: 0.001, rootY: 0, squash: 0, squashVel: 0, inflate: 0, bobY: 0, badgeHidden: false };
        this.cellAnim.set(key, ca);
        this.scheduleTask(0.34, dist * 0.028, null, t => { ca.popScale = Math.max(0.001, easeOutBack(t)); }, () => { ca.popScale = 1; });
      }

      this.tray = this.config.initialTray
        ? this.config.initialTray.map(t => (t ? t.slice() : null))
        : generateTrayBatch(this.cells, this.activeColors, this.config.level || 5);
      for (let i = 0; i < 3; i++) {
        this.trayAnim[i] = { spawn: 0, delay: i * 0.065, lift: 0, scale: 1 };
      }

      this.camYaw = this.targetYaw = this.defaultYaw;
      this.camPitch = this.targetPitch = this.defaultPitch;
      this.camZoom = this.targetZoom = 1.0;

      this.recomputeFraming();
      this.updateCamera(1);
      this.el.modalWin.classList.add('hidden');
      this.el.modalLose.classList.add('hidden');
      this.lastBannerKey = '';
      this.showLevelBanner();
      this.syncHud();
    }

    recomputeFraming() {
      const aspect = Math.max(0.4, this.viewW / Math.max(1, this.viewH));
      const tanV = Math.tan(this.fovRad * 0.5);
      const tanH = tanV * aspect;
      const sinP = Math.sin(this.defaultPitch);
      const cosP = Math.cos(this.defaultPitch);
      this.trayScale = aspect < 0.72 ? 0.78 : 0.87;
      this.traySpacing = clamp(this.boardRadius * (aspect < 0.72 ? 0.49 : 0.58), 1.92, 2.65);
      this.trayForwardDist = this.boardRadius + (aspect < 0.72 ? 1.85 : 2.15);
      const rearSpan = this.boardRadius * sinP + 1.55 * cosP;
      const frontSpan = (this.trayForwardDist + 1.05 * this.trayScale) * sinP;
      const vFill = aspect < 0.72 ? 0.66 : 0.70;
      const distV = (rearSpan + frontSpan) / (2 * tanV * vFill);
      const trayHalfW = this.traySpacing + 1.08 * this.trayScale;
      const distH = Math.max(this.boardRadius * 1.13, trayHalfW * 1.16) / tanH;
      this.baseDistance = Math.max(distV, distH, 15.2);
    }

    updateCamera(alpha) {
      this.camYaw = lerp(this.camYaw, this.targetYaw, alpha);
      this.camPitch = lerp(this.camPitch, this.targetPitch, alpha);
      this.camZoom = lerp(this.camZoom, this.targetZoom, alpha);
      const backX = Math.sin(this.camYaw);
      const backZ = Math.cos(this.camYaw);
      const shift = this.boardRadius * 0.21 + 0.56;
      let lx = backX * shift, ly = 0.28, lz = backZ * shift;
      if (this.shakeMag > 0.001) {
        lx += (Math.random() - 0.5) * this.shakeMag;
        ly += (Math.random() - 0.5) * this.shakeMag * 0.55;
        lz += (Math.random() - 0.5) * this.shakeMag;
      }
      const dist = this.baseDistance * this.camZoom;
      const hDist = dist * Math.cos(this.camPitch);
      this.camPos[0] = lx + backX * hDist;
      this.camPos[1] = ly + dist * Math.sin(this.camPitch);
      this.camPos[2] = lz + backZ * hDist;

      const aspect = Math.max(0.4, this.viewW / Math.max(1, this.viewH));
      M4.perspective(this.proj, this.fovRad, aspect, 0.5, 160);
      M4.lookAt(this.view, this.camPos[0], this.camPos[1], this.camPos[2], lx, ly, lz, 0, 1, 0);
      M4.multiply(this.vp, this.proj, this.view);
      M4.invert(this.invVP, this.vp);

      // Anchor softbox key & rim orientation softly to viewing angle
      const la = this.camYaw - 0.66;
      const kx = Math.sin(la) * 16, ky = 23, kz = Math.cos(la) * 16;
      const kl = 1 / Math.hypot(kx, ky, kz);
      this.keyDir[0] = kx * kl; this.keyDir[1] = ky * kl; this.keyDir[2] = kz * kl;

      const ra = this.camYaw + 2.38;
      const rx = Math.sin(ra) * 14, ry = 14, rz = Math.cos(ra) * 14;
      const rl = 1 / Math.hypot(rx, ry, rz);
      this.rimDir[0] = rx * rl; this.rimDir[1] = ry * rl; this.rimDir[2] = rz * rl;

      const fa = this.camYaw + 0.78;
      const fx = Math.sin(fa) * 12, fy = 8.5, fz = Math.cos(fa) * 12;
      const fl = 1 / Math.hypot(fx, fy, fz);
      this.fillDir[0] = fx * fl; this.fillDir[1] = fy * fl; this.fillDir[2] = fz * fl;

      const pad = this.boardRadius + 5.8;
      M4.ortho(this.lightProj, -pad, pad, -pad, pad, 5, 58);
      M4.lookAt(this.lightView, lx + kx, ky, lz + kz, lx, 0, lz, 0, 1, 0);
      M4.multiply(this.lightVP, this.lightProj, this.lightView);
    }

    trayWorldPos(index) {
      const backX = Math.sin(this.camYaw), backZ = Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw), rightZ = -Math.sin(this.camYaw);
      const off = (index - 1) * this.traySpacing;
      return [backX * this.trayForwardDist + rightX * off, -0.06, backZ * this.trayForwardDist + rightZ * off];
    }

    isCameraMoved() {
      const dy = Math.abs(Math.atan2(Math.sin(this.targetYaw - this.defaultYaw), Math.cos(this.targetYaw - this.defaultYaw)));
      return dy > 0.08 || Math.abs(this.targetPitch - this.defaultPitch) > 0.07 || Math.abs(this.targetZoom - 1) > 0.06;
    }

    project(x, y, z) {
      const m = this.vp;
      const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
      const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
      const cw = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
      return { x: (cx / cw * 0.5 + 0.5) * this.viewW, y: (-cy / cw * 0.5 + 0.5) * this.viewH };
    }

    screenRay(clientX, clientY, offsetY = 0) {
      const rect = this.canvas.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((clientY - rect.top + offsetY) / Math.max(1, rect.height)) * 2 + 1;
      const m = this.invVP;
      const fx = m[0] * nx + m[4] * ny + m[8] + m[12];
      const fy = m[1] * nx + m[5] * ny + m[9] + m[13];
      const fz = m[2] * nx + m[6] * ny + m[10] + m[14];
      const fw = m[3] * nx + m[7] * ny + m[11] + m[15] || 1;
      const ro = [this.camPos[0], this.camPos[1], this.camPos[2]];
      let dx = fx / fw - ro[0], dy = fy / fw - ro[1], dz = fz / fw - ro[2];
      const dl = 1 / (Math.hypot(dx, dy, dz) || 1);
      return { ro, rd: [dx * dl, dy * dl, dz * dl] };
    }

    hitTestTray(clientX, clientY) {
      const ray = this.screenRay(clientX, clientY, 0);
      let best = null, bestT = Infinity;
      for (let i = 0; i < 3; i++) {
        if (!this.tray[i]) continue;
        const p = this.trayWorldPos(i);
        const h = Math.max(1.5, this.tray[i].length * TILE_PITCH * this.trayScale + 0.8);
        const t = rayIntersectCylinderY(ray.ro, ray.rd, p[0], p[2], 1.18 * this.trayScale, p[1] - 0.25, p[1] + h);
        if (t > 0 && t < bestT) { bestT = t; best = i; }
      }
      if (best !== null) return best;
      // Touch-friendly screen distance cushion
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left, py = clientY - rect.top;
      let bestD = 58;
      for (let i = 0; i < 3; i++) {
        if (!this.tray[i]) continue;
        const p = this.trayWorldPos(i);
        const sp = this.project(p[0], p[1] + 0.55, p[2]);
        const d = Math.hypot(sp.x - px, sp.y - py);
        if (d < bestD) { bestD = d; best = i; }
      }
      return best;
    }

    hitTestOccupiedCell(clientX, clientY) {
      const ray = this.screenRay(clientX, clientY, 0);
      let best = null, bestT = Infinity;
      for (const c of this.cells.values()) {
        if (!isActiveOccupied(c)) continue;
        const h = Math.max(0.95, c.tiles.length * TILE_PITCH + 0.45);
        const t = rayIntersectCylinderY(ray.ro, ray.rd, c.x, c.z, 0.94, 0, h);
        if (t > 0 && t < bestT) { bestT = t; best = c.key; }
      }
      return best;
    }

    hitTestLockedCell(clientX, clientY) {
      const ray = this.screenRay(clientX, clientY, 0);
      let best = null, bestT = Infinity;
      for (const c of this.cells.values()) {
        if (c.lock.type === 'none') continue;
        const t = rayIntersectCylinderY(ray.ro, ray.rd, c.x, c.z, 0.92, 0, 0.45);
        if (t > 0 && t < bestT) { bestT = t; best = c; }
      }
      return best;
    }

    findClosestEmptyCell(clientX, clientY, offsetY) {
      const ray = this.screenRay(clientX, clientY, offsetY);
      const hit = rayIntersectPlaneY(ray.ro, ray.rd, 0.14);
      if (!hit) return null;
      let best = null, bestD = HEX_SIZE * 1.24;
      for (const c of this.cells.values()) {
        if (c.lock.type !== 'none' || c.tiles.length > 0) continue;
        const d = Math.hypot(c.x - hit[0], c.z - hit[2]);
        if (d < bestD) { bestD = d; best = c.key; }
      }
      return best;
    }

    refreshHoverMatches(tiles) {
      if (!this.hoveredCellKey || !tiles) {
        this.hoveredMatchKeys = [];
        this.hoveredWillClear = false;
        return;
      }
      const info = getTopRun(tiles);
      this.hoveredMatchKeys = info ? findMatchingNeighborsForDrop(this.cells, this.hoveredCellKey, info.color) : [];
      let sum = info ? info.count : 0;
      for (const nk of this.hoveredMatchKeys) {
        const nc = this.cells.get(nk);
        const ni = nc ? getTopRun(nc.tiles) : null;
        if (ni && info && ni.color === info.color) sum += ni.count;
      }
      this.hoveredWillClear = this.hoveredMatchKeys.length > 0 && sum >= CLEAR_THRESHOLD;
    }

    startDrag(slot, clientX, clientY, pType) {
      const tiles = this.tray[slot];
      if (!tiles || !tiles.length) return;
      this.dragSlot = slot;
      this.primaryType = pType;
      const wp = this.trayWorldPos(slot);
      this.dragPos = [wp[0], wp[1] + 0.45, wp[2]];
      this.dragTarget = this.dragPos.slice();
      this.dragVel = [0, 0, 0];
      this.dragRotY = this.camYaw;
      this.dragScale = this.trayScale;
      this.updateDrag(clientX, clientY);
      this.audio.playPickup();
      this.vibe(8);
    }

    updateDrag(clientX, clientY) {
      if (this.dragSlot === null) return;
      const tiles = this.tray[this.dragSlot];
      if (!tiles) return;
      const offY = this.primaryType === 'touch' ? -56 : -14;
      const nextHover = this.findClosestEmptyCell(clientX, clientY, offY);
      const ray = this.screenRay(clientX, clientY, offY);
      const hit = rayIntersectPlaneY(ray.ro, ray.rd, 1.05);
      let tx = this.dragTarget[0], tz = this.dragTarget[2], baseY = 1.18;
      if (nextHover) {
        const c = this.cells.get(nextHover);
        tx = hit ? lerp(hit[0], c.x, 0.74) : c.x;
        tz = hit ? lerp(hit[2], c.z, 0.74) : c.z;
        baseY = 1.16;
      } else if (hit) {
        tx = hit[0];
        tz = hit[2];
      }
      let maxNearH = 0;
      const nearLim = HEX_SIZE * 2.15;
      for (const c of this.cells.values()) {
        if (!c.tiles.length) continue;
        if (Math.hypot(c.x - tx, c.z - tz) <= nearLim) {
          const h = c.tiles.length * TILE_PITCH + TILE_HEIGHT;
          if (h > maxNearH) maxNearH = h;
        }
      }
      this.dragTarget[0] = tx;
      this.dragTarget[1] = Math.min(2.85, Math.max(baseY, maxNearH + 0.32));
      this.dragTarget[2] = tz;
      if (nextHover !== this.hoveredCellKey) {
        this.hoveredCellKey = nextHover;
        this.refreshHoverMatches(tiles);
        if (nextHover) {
          this.audio.playHoverSnap(this.hoveredMatchKeys.length);
          if (this.hoveredMatchKeys.length > 0) this.vibe(this.hoveredWillClear ? 14 : 7);
        }
      }
    }

    cancelDrag(playSound) {
      if (this.dragSlot === null) return;
      const slot = this.dragSlot;
      this.dragSlot = null;
      this.hoveredCellKey = null;
      this.hoveredMatchKeys = [];
      this.hoveredWillClear = false;
      if (this.tray[slot]) {
        this.trayAnim[slot].spawn = 0.55;
        this.trayAnim[slot].delay = 0;
      }
      if (playSound) this.audio.playReturn();
    }

    triggerBooster(type) {
      this.audio.unlock();
      if (this.inTitle || this.phase !== 'playing' || this.activeModal) return;
      if (this.armedBooster === type) {
        this.audio.playUiTap();
        this.armedBooster = null;
        this.hoveredBoosterKeys = [];
        this.syncHud();
        return;
      }
      const have = this.save.boosters[type] > 0;
      if (!have && this.save.coins < BOOSTER_COSTS[type]) {
        this.audio.playReturn();
        return;
      }
      if (type === 'shuffle') {
        this.audio.playUiTap();
        this.armedBooster = null;
        this.selectedSlot = null;
        this.executeShuffle();
        return;
      }
      const minOcc = type === 'tripleRocket' ? 2 : 1;
      if (this.countOccupied() < minOcc) {
        this.audio.playReturn();
        return;
      }
      this.audio.playUiTap();
      this.selectedSlot = null;
      this.hoveredCellKey = null;
      this.hoveredMatchKeys = [];
      this.armedBooster = type;
      this.hoveredBoosterKeys = [];
      this.syncHud();
    }

    cancelBooster() {
      if (!this.armedBooster) return;
      this.armedBooster = null;
      this.hoveredBoosterKeys = [];
      this.syncHud();
    }

    spendBooster(type) {
      if (this.save.boosters[type] > 0) {
        this.save.boosters[type]--;
        this.persist();
        return true;
      }
      const cost = BOOSTER_COSTS[type];
      if (this.save.coins >= cost) {
        this.save.coins -= cost;
        this.persist();
        return true;
      }
      return false;
    }

    useRescue() {
      this.audio.unlock();
      if (this.phase !== 'gameOver' || this.save.coins < RESCUE_COST) return;
      const occ = Array.from(this.cells.values()).filter(isActiveOccupied);
      if (!occ.length) return;
      this.save.coins -= RESCUE_COST;
      this.persist();
      this.el.modalLose.classList.add('hidden');
      occ.sort((a, b) => (b.tiles.length - a.tiles.length) || (Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)));
      const targets = findRocketCluster(this.cells, occ[0].key, 3);
      this.executeRocketSalvo(targets, true);
    }

    resetCamera() {
      this.audio.unlock();
      this.audio.playUiTap();
      this.targetYaw = this.defaultYaw;
      this.targetPitch = this.defaultPitch;
      this.targetZoom = 1.0;
      this.syncHud();
    }

    scheduleTask(duration, delay, onStart, onUpdate, onComplete) {
      return new Promise(resolve => {
        this.tasks.push({
          elapsed: 0,
          duration: Math.max(0.001, duration),
          delay: delay || 0,
          started: false,
          onStart, onUpdate, onComplete, resolve
        });
      });
    }

    wait(sec) { return this.scheduleTask(sec, 0); }

    spawnCallout(text, subtext, sx, sy, color, scale) {
      const div = document.createElement('div');
      div.className = 'callout-item';
      div.style.left = sx + 'px';
      div.style.top = sy + 'px';
      const main = document.createElement('span');
      main.className = 'callout-main text-stroke-soft';
      main.style.fontSize = Math.round(28 * scale) + 'px';
      main.style.webkitTextStroke = '4.5px ' + color;
      main.textContent = text;
      div.appendChild(main);
      if (subtext) {
        const sub = document.createElement('span');
        sub.className = 'callout-sub';
        sub.textContent = subtext;
        div.appendChild(sub);
      }
      this.el.calloutsLayer.appendChild(div);
      while (this.el.calloutsLayer.children.length > 8) {
        this.el.calloutsLayer.removeChild(this.el.calloutsLayer.firstChild);
      }
      window.setTimeout(() => { if (div.parentNode) div.parentNode.removeChild(div); }, 1120);
    }

    spawnFlyingOrbs(sx, sy, count, colorHex) {
      const rect = this.el.progPill.getBoundingClientRect();
      const ex = rect.width ? rect.left + rect.width * 0.5 : this.viewW * 0.5;
      const ey = rect.height ? rect.top + rect.height * 0.5 : 38;
      const created = [];
      for (let i = 0; i < count; i++) {
        const ox = (Math.random() - 0.5) * 90;
        const oy = (Math.random() - 0.5) * 44;
        const el = document.createElement('div');
        el.className = 'fly-orb';
        el.style.setProperty('--sx', (sx + ox * 0.35) + 'px');
        el.style.setProperty('--sy', (sy + oy * 0.35) + 'px');
        el.style.setProperty('--mx', (sx + ox * 1.45) + 'px');
        el.style.setProperty('--my', (sy - 62 + oy) + 'px');
        el.style.setProperty('--ex', ex + 'px');
        el.style.setProperty('--ey', ey + 'px');
        el.style.animationDelay = ((i % 5) * 32) + 'ms';
        el.innerHTML = `<svg viewBox="0 0 20 20" width="16" height="16"><polygon points="10,1 18,5.5 18,14.5 10,19 2,14.5 2,5.5" fill="${colorHex}" stroke="#fff" stroke-width="2.2"/></svg>`;
        this.el.orbsLayer.appendChild(el);
        created.push(el);
      }
      window.setTimeout(() => this.bumpElement(this.el.progPill), 430);
      window.setTimeout(() => {
        for (const el of created) if (el.parentNode) el.parentNode.removeChild(el);
      }, 620);
    }

    spawnWave(x, y, z, colRgb, s0, s1, maxLife, alpha) {
      this.waves.push({ x, y, z, col: colRgb, s0, s1, s: s0, life: 0, maxLife, a0: alpha, a: alpha });
    }

    spawnTileBurst(x, y, z, colorId, count) {
      const def = TILE_COLORS[colorId % TILE_COLORS.length];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.0 + Math.random() * 3.1;
        this.particles.push({
          kind: 'shard', top: def.topRgb, side: def.rgb,
          x: x + (Math.random() - 0.5) * 0.72, y, z: z + (Math.random() - 0.5) * 0.72,
          vx: Math.cos(a) * spd, vy: 3.1 + Math.random() * 3.2, vz: Math.sin(a) * spd,
          rx: 0, ry: Math.random() * 6, rz: 0,
          vrx: (Math.random() - 0.5) * 11, vry: (Math.random() - 0.5) * 11, vrz: (Math.random() - 0.5) * 11,
          g: 13.5, life: 0, maxLife: 0.46 + Math.random() * 0.28,
          s0: 0.96 + Math.random() * 0.4, s1: 0.02, alpha: 1, fade: false
        });
      }
      const sa = Math.random() * Math.PI * 2;
      this.particles.push({
        kind: 'spark', top: def.rimRgb, side: def.rimRgb,
        x: x + (Math.random() - 0.5) * 0.88, y: y + 0.14, z: z + (Math.random() - 0.5) * 0.88,
        vx: Math.cos(sa) * 1.4, vy: 2.2 + Math.random() * 2.0, vz: Math.sin(sa) * 1.4,
        rx: 0, ry: 0, rz: 0, vrx: 6, vry: 8, vrz: 5,
        g: 2.8, life: 0, maxLife: 0.36 + Math.random() * 0.16,
        s0: 1.28, s1: 0.02, alpha: 1, fade: true
      });
    }

    spawnColoredDebris(x, y, z, colRgb, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 2.4 + Math.random() * 3.0;
        this.particles.push({
          kind: 'shard', top: colRgb, side: colRgb,
          x: x + (Math.random() - 0.5) * 0.8, y, z: z + (Math.random() - 0.5) * 0.8,
          vx: Math.cos(a) * spd, vy: 3.4 + Math.random() * 3.2, vz: Math.sin(a) * spd,
          rx: 0, ry: Math.random() * 6, rz: 0,
          vrx: (Math.random() - 0.5) * 12, vry: (Math.random() - 0.5) * 12, vrz: (Math.random() - 0.5) * 12,
          g: 13.5, life: 0, maxLife: 0.52 + Math.random() * 0.25,
          s0: 1.15, s1: 0.04, alpha: 0.96, fade: true
        });
      }
    }

    spawnSmoke(x, y, z, scale) {
      this.particles.push({
        kind: 'smoke', top: WHITE3, side: WHITE3,
        x, y, z,
        vx: (Math.random() - 0.5) * 0.8, vy: 1.2 + Math.random() * 0.9, vz: (Math.random() - 0.5) * 0.8,
        rx: 0, ry: 0, rz: 0, vrx: 1.4, vry: 1.4, vrz: 1.4,
        g: -0.6, life: 0, maxLife: 0.42 + Math.random() * 0.14,
        s0: scale * 0.55, s1: scale * 1.55, alpha: 0.76, fade: true
      });
    }

    spawnVictoryConfetti() {
      for (let i = 0; i < 44; i++) {
        const def = TILE_COLORS[i % TILE_COLORS.length];
        const a = Math.random() * Math.PI * 2;
        const rad = Math.random() * (this.boardRadius * 0.72);
        const spd = 2.6 + Math.random() * 4.4;
        this.particles.push({
          kind: 'shard', top: def.topRgb, side: def.rgb,
          x: Math.cos(a) * rad, y: 1.4 + Math.random() * 1.2, z: Math.sin(a) * rad,
          vx: Math.cos(a) * spd, vy: 6.2 + Math.random() * 5.2, vz: Math.sin(a) * spd,
          rx: 0, ry: Math.random() * 6, rz: 0,
          vrx: (Math.random() - 0.5) * 14, vry: (Math.random() - 0.5) * 14, vrz: (Math.random() - 0.5) * 14,
          g: 11.2, life: 0, maxLife: 1.05 + Math.random() * 0.55,
          s0: 1.25 + Math.random() * 0.45, s1: 0.1, alpha: 1, fade: false
        });
      }
    }

    commitPlacement(slot, targetKey, startPos, startRotY) {
      const tiles = this.tray[slot];
      const cell = this.cells.get(targetKey);
      if (!tiles || !cell || cell.lock.type !== 'none' || cell.tiles.length > 0) {
        this.cancelDrag(true);
        return;
      }
      this.dragSlot = null;
      this.selectedSlot = null;
      this.hoveredCellKey = null;
      this.hoveredMatchKeys = [];
      this.hoveredWillClear = false;
      this.tray[slot] = null;
      this.moves++;
      if (this.moves >= 2) this.hideOrbitTip();
      this.tutorial = null;
      this.phase = 'resolving';
      this.syncHud();

      const hexStep = Math.PI / 3;
      const endRotY = Math.round(startRotY / hexStep) * hexStep;
      const dist = Math.hypot(cell.x - startPos[0], cell.z - startPos[2]);
      const arcH = Math.min(1.5, dist * 0.2);
      const fs = { x: startPos[0], y: startPos[1], z: startPos[2], ry: startRotY, tiles: tiles.slice() };
      this.flyingStacks.push(fs);
      const token = this.runToken;

      this.scheduleTask(0.13, 0, null, t => {
        const e = easeOutCubic(t);
        fs.x = lerp(startPos[0], cell.x, e);
        fs.y = lerp(startPos[1], 0, e) + Math.sin(t * Math.PI) * arcH;
        fs.z = lerp(startPos[2], cell.z, e);
        fs.ry = lerp(startRotY, endRotY, e);
      }, () => {
        const i = this.flyingStacks.indexOf(fs);
        if (i >= 0) this.flyingStacks.splice(i, 1);
        if (token !== this.runToken) return;
        cell.tiles = tiles.slice();
        this.cellAnim.get(targetKey).squashVel = -3.9;
        this.spawnWave(cell.x, 0.08, cell.z, WHITE3, 0.85, 1.56, 0.28, 0.68);
        this.audio.playDrop();
        this.vibe(12);
      }).then(() => {
        if (token !== this.runToken) return;
        this.resolveCascade(new Set([targetKey]), token);
      });
    }

    async resolveCascade(initialPref, token) {
      let preferred = new Set(initialPref);
      let combo = 0;
      this.combo = 0;
      let flipStep = 0;

      await this.wait(0.065);
      if (token !== this.runToken) return;

      for (let outer = 0; outer < 64; outer++) {
        for (let inner = 0; inner < 64; inner++) {
          const transfers = findNextMergeTransfers(this.cells, preferred);
          if (!transfers.length) break;
          const nextPref = new Set();
          for (const tr of transfers) {
            await this.animateTransfer(tr.fromKey, tr.toKey, tr.color, tr.count, flipStep, combo, token);
            if (token !== this.runToken) return;
            flipStep += Math.min(3, tr.count);
            nextPref.add(tr.toKey);
            if (this.cells.get(tr.fromKey).tiles.length > 0) nextPref.add(tr.fromKey);
          }
          preferred = nextPref;
          await this.wait(0.055);
          if (token !== this.runToken) return;
        }

        const clearKeys = findClearableKeys(this.cells);
        if (!clearKeys.length) break;
        const postPref = new Set();
        for (const ck of clearKeys) {
          const cell = this.cells.get(ck);
          const info = cell ? getTopRun(cell.tiles) : null;
          if (!info || info.count < CLEAR_THRESHOLD) continue;
          combo++;
          this.combo = combo;
          if (combo > this.maxCombo) this.maxCombo = combo;
          if (this.mode === 'endless' && combo > this.save.endlessBestCombo) this.save.endlessBestCombo = combo;

          await this.animateClear(ck, info.color, info.count, combo, token);
          if (token !== this.runToken) return;
          this.breakAdjacentFrost(cell.q, cell.r);
          if (cell.tiles.length > 0) postPref.add(ck);
          this.syncHud();
          await this.wait(0.08);
          if (token !== this.runToken) return;
        }

        this.checkThresholdUnlocks();
        this.checkEndlessScaling();
        preferred = postPref;
        flipStep = Math.min(5, combo * 2);
        await this.wait(0.07);
        if (token !== this.runToken) return;
      }

      this.combo = 0;
      if (this.mode === 'levels' && this.progress >= this.config.goal) {
        this.handleVictory(token);
        return;
      }

      if (this.tray.every(s => s === null)) {
        this.tray = generateTrayBatch(this.cells, this.activeColors, this.config.level || 6);
        for (let i = 0; i < 3; i++) this.trayAnim[i] = { spawn: 0, delay: i * 0.065, lift: 0, scale: 1 };
        this.audio.playTrayDeal();
        await this.wait(0.18);
        if (token !== this.runToken) return;
      }

      if (this.countFree() === 0) {
        this.phase = 'gameOver';
        this.audio.playGameOver();
        this.persist();
        this.showLoseModal();
        this.syncHud();
        return;
      }

      this.phase = 'playing';
      this.syncHud();
    }

    animateTransfer(fromKey, toKey, color, count, baseTone, combo, token) {
      const fc = this.cells.get(fromKey), tc = this.cells.get(toKey);
      const ta = this.cellAnim.get(toKey);
      const dx = tc.x - fc.x, dz = tc.z - fc.z;
      const dl = Math.hypot(dx, dz) || 1;
      const ax = dz / dl, az = -dx / dl;
      const startFromLen = fc.tiles.length;
      const startToLen = tc.tiles.length;
      const stagger = clamp(0.24 / Math.max(3, count), 0.028, 0.046);
      const halfH = TILE_HEIGHT * 0.5;
      const promises = [];

      for (let i = 0; i < count; i++) {
        const sy = (startFromLen - 1 - i) * TILE_PITCH + halfH;
        const ey = (startToLen + i) * TILE_PITCH + halfH;
        const py = Math.max(sy, ey) + 1.2 + Math.min(0.45, i * 0.045);
        let chip = null;
        promises.push(this.scheduleTask(0.205, i * stagger, () => {
          if (token !== this.runToken) return;
          fc.tiles.pop();
          chip = { color, x: fc.x, y: sy, z: fc.z, ax, az, angle: 0 };
          this.flyingChips.push(chip);
        }, t => {
          if (!chip) return;
          const e = easeInOutQuad(t);
          const it = 1 - t;
          chip.x = lerp(fc.x, tc.x, e);
          chip.y = it * it * sy + 2 * it * t * py + t * t * ey;
          chip.z = lerp(fc.z, tc.z, e);
          chip.angle = e * Math.PI;
        }, () => {
          if (chip) {
            const idx = this.flyingChips.indexOf(chip);
            if (idx >= 0) this.flyingChips.splice(idx, 1);
          }
          if (token !== this.runToken) return;
          tc.tiles.push(color);
          ta.squashVel = -2.35;
          this.audio.playChipLand(baseTone + i, combo);
        }));
      }
      return Promise.all(promises);
    }

    async animateClear(key, color, count, combo, token) {
      const cell = this.cells.get(key);
      const ca = this.cellAnim.get(key);
      const def = TILE_COLORS[color % TILE_COLORS.length];
      const topY = cell.tiles.length * TILE_PITCH + 0.35;

      await this.scheduleTask(0.095, 0, null, t => { ca.inflate = Math.sin(t * Math.PI * 0.5) * 0.12; });
      if (token !== this.runToken) return;

      const comboCoins = combo >= 4 ? 10 : combo === 3 ? 6 : combo === 2 ? 3 : 0;
      const pts = Math.round(count * (1 + (combo - 1) * 0.5));
      this.progress += count;
      this.score += pts;
      if (this.mode === 'endless' && this.score > this.save.endlessBest) {
        this.save.endlessBest = this.score;
        this.persist();
      }
      if (comboCoins > 0) {
        this.save.coins += comboCoins;
        this.persist();
      }

      const sp = this.project(cell.x, topY, cell.z);
      let title = '+' + count, sub = '', sc = 1.0;
      const cTag = comboCoins ? `  +${comboCoins} coins` : '';
      if (combo >= 4 || count >= 18) { title = 'HEXELLENT!'; sub = `×${combo}  +${count}${cTag}`; sc = 1.28; }
      else if (combo === 3 || count >= 15) { title = 'SUPER!'; sub = `×${combo}  +${count}${cTag}`; sc = 1.18; }
      else if (combo === 2 || count >= 12) { title = combo >= 2 ? 'GREAT!' : 'NICE!'; sub = combo >= 2 ? `×${combo}  +${count}${cTag}` : '+' + count; sc = 1.1; }
      this.spawnCallout(title, sub, sp.x, sp.y, def.hex, sc);
      this.spawnFlyingOrbs(sp.x, sp.y, clamp(Math.floor(count / 2), 4, 7), def.topHex);

      this.audio.playClearChord(combo);
      this.vibe(combo >= 2 ? [14, 18, Math.min(34, 18 + combo * 4)] : 18);
      this.shakeMag = Math.min(0.28, 0.08 + combo * 0.045);
      const midY = (cell.tiles.length - count * 0.5) * TILE_PITCH;
      this.spawnWave(cell.x, midY, cell.z, def.topRgb, 0.9, 2.28, 0.42, 0.85);
      this.spawnWave(cell.x, topY - 0.1, cell.z, WHITE3, 0.72, 1.88, 0.32, 0.8);

      const stagger = clamp(0.34 / count, 0.022, 0.036);
      const baseLen = cell.tiles.length;
      ca.badgeHidden = true;
      const ps = [];
      for (let i = 0; i < count; i++) {
        const y0 = (baseLen - 1 - i) * TILE_PITCH;
        let pop = null;
        ps.push(this.scheduleTask(0.135, i * stagger, () => {
          if (token !== this.runToken) return;
          cell.tiles.pop();
          pop = { color, x: cell.x, y: y0, z: cell.z, s: 1, ry: 0 };
          this.poppingChips.push(pop);
          this.audio.playTilePop(i, count, combo);
          if (i % 2 === 0 || i === count - 1) {
            this.spawnTileBurst(cell.x, y0 + 0.12, cell.z, color, i === count - 1 ? 6 : 3);
          }
        }, t => {
          if (!pop) return;
          pop.s = Math.max(0.001, t < 0.32 ? 1 + (t / 0.32) * 0.24 : 1.24 * (1 - (t - 0.32) / 0.68));
          pop.y = y0 + easeOutCubic(t) * 0.52;
          pop.ry = t * 0.85;
        }, () => {
          if (pop) {
            const idx = this.poppingChips.indexOf(pop);
            if (idx >= 0) this.poppingChips.splice(idx, 1);
          }
        }));
      }
      await Promise.all(ps);
      if (token !== this.runToken) return;
      ca.inflate = 0;
      ca.badgeHidden = false;
    }

    breakAdjacentFrost(q, r) {
      let broke = false;
      for (const nk of getNeighborKeys(q, r)) {
        const nc = this.cells.get(nk);
        if (!nc || nc.lock.type !== 'frost') continue;
        nc.lock = { type: 'none' };
        broke = true;
        this.cellAnim.get(nk).squashVel = -3.2;
        this.spawnWave(nc.x, 0.25, nc.z, FROST_COL, 0.75, 2.02, 0.38, 0.88);
        this.spawnColoredDebris(nc.x, 0.30, nc.z, ICE_SHARD_COL, 10);
        this.spawnColoredDebris(nc.x, 0.36, nc.z, WHITE3, 5);
        const sp = this.project(nc.x, 0.8, nc.z);
        this.spawnCallout('ICE CLEAR!', '', sp.x, sp.y, '#19a9e5', 0.92);
      }
      if (broke) { this.audio.playIceBreak(); this.vibe([12, 16, 18]); }
    }

    checkThresholdUnlocks() {
      let any = false;
      for (const c of this.cells.values()) {
        if (c.lock.type !== 'threshold' || this.progress < c.lock.required) continue;
        c.lock = { type: 'none' };
        any = true;
        const fl = { x: c.x, y: 0.02, z: c.z, ry: 0, s: 1 };
        this.flyingLocks.push(fl);
        this.scheduleTask(0.48, 0, null, t => {
          const e = easeOutCubic(t);
          fl.y = 0.02 + e * 2.15;
          fl.ry = e * Math.PI * 2.2;
          fl.s = Math.max(0.001, 1 - t * t);
        }, () => {
          const idx = this.flyingLocks.indexOf(fl);
          if (idx >= 0) this.flyingLocks.splice(idx, 1);
        });
        this.spawnWave(c.x, 0.2, c.z, GOLD_SHARD_COL, 0.78, 2.08, 0.4, 0.9);
        this.spawnColoredDebris(c.x, 0.28, c.z, GOLD_SHARD_COL, 9);
        const sp = this.project(c.x, 0.8, c.z);
        this.spawnCallout('UNLOCKED!', '', sp.x, sp.y, '#e59500', 0.95);
      }
      if (any) this.audio.playSlotUnlock();
    }

    checkEndlessScaling() {
      if (this.mode !== 'endless') return;
      const nc = getEndlessColorCount(this.progress);
      if (nc > this.activeColors) {
        this.activeColors = nc;
        const def = TILE_COLORS[(nc - 1) % TILE_COLORS.length];
        this.spawnCallout('NEW COLOR!', def.name, this.viewW * 0.5, this.viewH * 0.32, def.hex, 1.08);
      }
      const ti = Math.floor(this.progress / 140) % 6;
      if (this.save.settings.themeMode === 'auto' && STUDIO_THEMES[ti] !== this.theme) this.applyTheme(ti);
    }

    executeRocketSalvo(targetKeys, isRescue) {
      if (!targetKeys.length) return;
      this.phase = 'resolving';
      this.tutorial = null;
      this.syncHud();
      const token = this.runToken;
      let rem = targetKeys.length;
      const impacted = new Set();

      targetKeys.forEach((key, i) => {
        const cell = this.cells.get(key);
        if (!cell) { rem--; return; }
        const ang = this.camYaw + (i - (targetKeys.length - 1) * 0.5) * 0.55;
        const p0 = [cell.x + Math.sin(ang) * 7.5, 15.5, cell.z + Math.cos(ang) * 7.5];
        const p2 = [cell.x, Math.max(0.25, cell.tiles.length * TILE_PITCH * 0.65), cell.z];
        const p1 = [(p0[0] + p2[0]) * 0.5 + (i - 1) * 1.6, 10.5, (p0[2] + p2[2]) * 0.5 - 1.5];
        this.rockets.push({
          accent: ROCKET_ACCENTS[i % ROCKET_ACCENTS.length],
          p0, p1, p2, pos: p0.slice(), dir: [0, -1, 0],
          elapsed: 0, delay: i * 0.1, duration: 0.44, launched: false, smokeAcc: 0,
          onImpact: () => {
            if (token !== this.runToken) return;
            this.audio.playRocketImpact();
            this.vibe([18, 16, 26]);
            this.shakeMag = 0.34;
            const cleared = cell.tiles.length;
            const copy = cell.tiles.slice();
            cell.tiles = [];
            this.cellAnim.get(key).squashVel = -4.6;
            this.spawnWave(cell.x, 0.25, cell.z, WAVE_ORANGE, 0.7, 2.75, 0.42, 0.92);
            this.spawnWave(cell.x, 0.40, cell.z, WAVE_YELLOW, 0.55, 2.1, 0.3, 0.9);
            const burstN = clamp(cleared * 2, 8, 14);
            for (let s = 0; s < burstN; s++) {
              this.spawnTileBurst(cell.x, 0.45 + (s % 4) * 0.25, cell.z, copy[s % Math.max(1, copy.length)] || 0, 1);
            }
            this.spawnSmoke(cell.x, 0.5, cell.z, 1.35);
            if (cleared > 0) {
              this.progress += cleared;
              this.score += cleared;
              if (this.mode === 'endless' && this.score > this.save.endlessBest) {
                this.save.endlessBest = this.score;
                this.persist();
              }
              const sp = this.project(cell.x, 1.1, cell.z);
              this.spawnCallout(isRescue ? 'SAVED!' : 'BOOM!', '+' + cleared, sp.x, sp.y, '#ff4757', 1.08);
              const def = TILE_COLORS[(copy[0] || 0) % TILE_COLORS.length];
              this.spawnFlyingOrbs(sp.x, sp.y, Math.min(5, cleared), def.topHex);
            }
            this.breakAdjacentFrost(cell.q, cell.r);
            this.checkThresholdUnlocks();
            this.checkEndlessScaling();
            impacted.add(key);
            this.syncHud();
            rem--;
            if (rem <= 0) this.resolveCascade(impacted, token);
          }
        });
      });
    }

    async executeShuffle() {
      const plan = computeSmartShuffle(this.cells);
      const hasBoard = plan.length >= 2;
      const hasTray = this.tray.some(s => s !== null);
      if (!hasBoard && !hasTray) { this.audio.playReturn(); return; }
      if (!this.spendBooster('shuffle')) return;
      this.phase = 'resolving';
      this.tutorial = null;
      this.syncHud();
      this.audio.playShuffle();
      const token = this.runToken;

      if (hasBoard) {
        const items = plan.map((a, i) => {
          const fc = this.cells.get(a.fromKey), tc = this.cells.get(a.toKey);
          const obj = { fx: fc.x, fz: fc.z, tx: tc.x, tz: tc.z, x: fc.x, y: 0, z: fc.z, ry: 0, toKey: a.toKey, tiles: a.tiles.slice(), dir: i % 2 === 0 ? 1 : -1 };
          this.flyingStacks.push(obj);
          return obj;
        });
        for (const a of plan) this.cells.get(a.fromKey).tiles = [];

        await this.scheduleTask(0.58, 0, null, t => {
          const e = easeInOutQuad(t);
          const lift = Math.sin(t * Math.PI);
          for (let i = 0; i < items.length; i++) {
            const f = items[i];
            const bx = lerp(f.fx, f.tx, e), bz = lerp(f.fz, f.tz, e);
            const dx = f.tx - f.fx, dz = f.tz - f.fz;
            const len = Math.max(0.5, Math.hypot(dx, dz));
            const sw = lift * 0.65 * f.dir;
            f.x = bx - (dz / len) * sw;
            f.y = lift * (2.15 + (i % 3) * 0.25);
            f.z = bz + (dx / len) * sw;
            f.ry = e * Math.PI * 0.666 * f.dir;
          }
        }, () => {
          for (const f of items) {
            const idx = this.flyingStacks.indexOf(f);
            if (idx >= 0) this.flyingStacks.splice(idx, 1);
          }
        });
        if (token !== this.runToken) return;

        const touched = new Set();
        for (const f of items) {
          this.cells.get(f.toKey).tiles = f.tiles.slice();
          this.cellAnim.get(f.toKey).squashVel = -3.1;
          touched.add(f.toKey);
        }
        this.audio.playDrop();
        this.vibe(12);
        const fresh = generateTrayBatch(this.cells, this.activeColors, this.config.level || 5);
        for (let i = 0; i < 3; i++) {
          if (this.tray[i] !== null) {
            this.tray[i] = fresh[i];
            this.trayAnim[i] = { spawn: 0, delay: i * 0.055, lift: 0, scale: 1 };
          }
        }
        this.spawnCallout('SHUFFLED!', '', this.viewW * 0.5, this.viewH * 0.36, '#7c5cff', 1.05);
        await this.resolveCascade(touched, token);
        return;
      }

      const fresh = generateTrayBatch(this.cells, this.activeColors, this.config.level || 5);
      for (let i = 0; i < 3; i++) {
        if (this.tray[i] !== null) {
          this.tray[i] = fresh[i];
          this.trayAnim[i] = { spawn: 0, delay: i * 0.055, lift: 0, scale: 1 };
        }
      }
      this.audio.playTrayDeal();
      this.phase = 'playing';
      this.syncHud();
    }

    handleVictory(token) {
      this.cancelDrag(false);
      const lvl = this.config.level;
      const stars = (this.maxCombo >= 3 || this.progress >= this.config.goal + 10) ? 3
        : (this.maxCombo >= 2 || this.countFree() >= 5) ? 2 : 1;
      const first = lvl >= this.save.highestLevel;
      const coins = first
        ? this.config.rewardCoins + (stars === 3 ? 15 : stars === 2 ? 5 : 0)
        : Math.max(12, Math.round(this.config.rewardCoins * 0.45));
      this.lastStars = stars;
      this.lastCoins = coins;
      this.save.coins += coins;
      const bonuses = [];
      if (lvl >= this.save.highestLevel) {
        this.save.highestLevel = lvl + 1;
        if (lvl % 3 === 0) { this.save.boosters.rocket++; bonuses.push('+1 Rocket'); }
        if (lvl % 4 === 0) { this.save.boosters.shuffle++; bonuses.push('+1 Shuffle'); }
        if (lvl % 6 === 0) { this.save.boosters.tripleRocket++; bonuses.push('+1 Triple Rocket'); }
      }
      this.lastBonusText = bonuses.length ? 'Milestone Bonus: ' + bonuses.join(' · ') : '';
      this.persist();
      this.audio.playVictory();
      this.vibe([16, 28, 22, 32, 34]);
      this.spawnVictoryConfetti();

      for (const c of this.cells.values()) {
        const ca = this.cellAnim.get(c.key);
        this.scheduleTask(0.36, Math.hypot(c.x, c.z) * 0.045,
          () => { ca.squashVel = -3.4; },
          t => { ca.rootY = Math.sin(t * Math.PI) * 0.38; },
          () => { ca.rootY = 0; }
        );
      }
      this.wait(0.46).then(() => {
        if (token !== this.runToken) return;
        this.phase = 'levelComplete';
        this.showWinModal();
        this.syncHud();
      });
    }

    showWinModal() {
      this.el.winBadge.textContent = 'Level ' + this.config.level + ' Clear';
      this.el.winSubtitle.textContent = this.config.name;
      this.el.winTiles.textContent = String(this.progress);
      this.el.winCombo.textContent = '×' + Math.max(1, this.maxCombo);
      this.el.winCoins.innerHTML = MINI_COIN_SVG + '+' + this.lastCoins;
      this.el.winBonus.textContent = this.lastBonusText;
      this.el.winBonus.classList.toggle('hidden', !this.lastBonusText);
      let html = '';
      for (let i = 1; i <= 3; i++) {
        const sz = i === 2 ? 56 : 44;
        html += `<div class="star-slot ${i === 2 ? 'mid' : ''}" style="width:${sz}px;height:${sz}px;animation-delay:${i * 110}ms">${i <= this.lastStars ? STAR_SVG_ON : STAR_SVG_OFF}</div>`;
      }
      this.el.winStars.innerHTML = html;
      this.el.modalWin.classList.remove('hidden');
    }

    showLoseModal() {
      this.cancelDrag(false);
      const isZen = this.mode === 'endless';
      this.el.loseSubtitle.textContent = isZen
        ? `Score ${this.score} • Best ${this.save.endlessBest}`
        : `${this.progress} / ${this.config.goal} tiles cleared`;
      this.el.loseRecapTrack.classList.toggle('hidden', isZen);
      if (!isZen) {
        const pct = clamp((this.progress / Math.max(1, this.config.goal)) * 100, 0, 100);
        this.el.loseRecapFill.style.width = pct + '%';
      }
      this.el.btnRescue.disabled = !(this.save.coins >= RESCUE_COST && this.countOccupied() > 0);
      this.el.modalLose.classList.remove('hidden');
    }

    countFree() {
      let n = 0;
      for (const c of this.cells.values()) if (c.lock.type === 'none' && c.tiles.length === 0) n++;
      return n;
    }

    countOccupied() {
      let n = 0;
      for (const c of this.cells.values()) if (isActiveOccupied(c)) n++;
      return n;
    }

    syncBoosterButton(btn, badge, type, occCount) {
      const charges = this.save.boosters[type];
      const cost = BOOSTER_COSTS[type];
      const armed = this.armedBooster === type;
      const needsTarget = type !== 'shuffle';
      const minOcc = type === 'tripleRocket' ? 2 : 1;
      const valid = !needsTarget || occCount >= minOcc;
      const afford = charges > 0 || this.save.coins >= cost;
      btn.disabled = this.phase !== 'playing' || (!armed && (!afford || !valid));
      btn.classList.toggle('armed', armed);
      if (charges > 0) {
        badge.className = 'booster-badge free';
        badge.textContent = String(charges);
      } else {
        badge.className = 'booster-badge ' + (this.save.coins >= cost ? 'paid' : 'poor');
        badge.innerHTML = MINI_COIN_SVG + cost;
      }
    }

    syncHud() {
      const isZen = this.mode === 'endless';
      this.el.iconGrid.classList.toggle('hidden', isZen);
      this.el.iconZen.classList.toggle('hidden', !isZen);
      this.el.levelText.textContent = isZen ? 'ZEN' : 'LEVEL ' + this.config.level;
      this.el.barWrap.classList.toggle('hidden', isZen);
      this.el.endlessWrap.classList.toggle('hidden', !isZen);
      if (isZen) {
        this.el.scoreVal.textContent = String(this.score);
        this.el.bestVal.textContent = String(this.save.endlessBest);
      } else {
        const pct = clamp((this.progress / Math.max(1, this.config.goal)) * 100, 0, 100);
        this.el.barFill.style.width = (pct > 0 ? Math.max(8, pct) : 0) + '%';
        this.el.barLabel.textContent = `${Math.min(this.progress, this.config.goal)} / ${this.config.goal}`;
      }

      if (this.save.coins > this.prevCoins) this.bumpElement(this.el.coinPill);
      this.prevCoins = this.save.coins;
      this.el.coinsVal.textContent = String(this.save.coins);

      this.el.iconSoundOn.classList.toggle('hidden', !this.save.settings.sfx);
      this.el.iconSoundOff.classList.toggle('hidden', this.save.settings.sfx);

      const armed = this.armedBooster;
      this.canvas.classList.toggle('aiming', !!armed);
      this.el.aimBanner.classList.toggle('hidden', !armed);
      if (armed) {
        this.el.aimText.textContent = armed === 'tripleRocket'
          ? 'Tap a stack to blast up to 3 nearby stacks'
          : 'Tap any stack to blast it clear';
      }
      const selVis = !armed && this.selectedSlot !== null && this.phase === 'playing';
      this.el.selectChip.classList.toggle('hidden', !selVis);

      const moved = this.isCameraMoved();
      this.lastCamMoved = moved;
      this.el.btnResetView.classList.toggle('hidden', !!armed || selVis || !moved);
      if (moved) this.hideOrbitTip();

      const showBanner = !armed && !selVis && !moved && this.bannerTimer !== 0;
      this.el.levelBanner.classList.toggle('hidden', !showBanner);

      const free = this.countFree();
      const occ = this.countOccupied();
      const tight = this.phase === 'playing' && !armed && free === 1;
      this.el.lowSpaceChip.classList.toggle('hidden', !tight);
      if (this.showOrbitTip) this.el.orbitTip.classList.toggle('hidden', tight);

      this.syncBoosterButton(this.el.boostRocket, this.el.badgeRocket, 'rocket', occ);
      this.syncBoosterButton(this.el.boostTriple, this.el.badgeTriple, 'tripleRocket', occ);
      this.syncBoosterButton(this.el.boostShuffle, this.el.badgeShuffle, 'shuffle', occ);

      const canRestart = this.moves > 0 && (this.phase === 'playing' || this.phase === 'resolving');
      this.el.btnRestart.disabled = !canRestart;
      this.el.btnSetRestart.disabled = !canRestart;
    }

    updateTutorialOverlay(nowMs) {
      const active = this.tutorial && this.phase === 'playing' && this.dragSlot === null &&
        !this.inTitle && !this.activeModal && this.tray[this.tutorial.slotIndex];
      const target = active ? this.cells.get(this.tutorial.targetKey) : null;
      if (!active || !target || target.tiles.length > 0) {
        this.el.tutLayer.classList.add('hidden');
        return;
      }
      this.el.tutLayer.classList.remove('hidden');
      const tw = this.trayWorldPos(this.tutorial.slotIndex);
      const th = this.tray[this.tutorial.slotIndex].length * TILE_PITCH * 0.55;
      const from = this.project(tw[0], tw[1] + th, tw[2]);
      const to = this.project(target.x, 0.18, target.z);
      const cx = (from.x + to.x) * 0.5 - 38;
      const cy = Math.min(from.y, to.y) - 46;
      const cycle = (nowMs % 1900) / 1900;
      const mt = cycle < 0.14 ? 0 : cycle > 0.72 ? 1 : (cycle - 0.14) / 0.58;
      const e = easeInOutQuad(mt);
      const ie = 1 - e;
      const hx = ie * ie * from.x + 2 * ie * e * cx + e * e * to.x;
      const hy = ie * ie * from.y + 2 * ie * e * cy + e * e * to.y;
      const op = cycle > 0.86 ? (1 - cycle) / 0.14 : cycle < 0.08 ? cycle / 0.08 : 1;
      const sc = (cycle < 0.14 || cycle > 0.72) ? 1.0 : 0.9;
      this.el.tutLayer.style.opacity = op.toFixed(3);
      this.el.tutPath.setAttribute('d', `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`);
      this.el.tutDot.setAttribute('cx', to.x.toFixed(1));
      this.el.tutDot.setAttribute('cy', to.y.toFixed(1));
      this.el.tutHand.style.transform = `translate(${(hx - 18).toFixed(1)}px, ${(hy - 8).toFixed(1)}px) scale(${sc})`;
    }

    bindEvents() {
      const c = this.canvas;
      c.addEventListener('webglcontextlost', e => {
        e.preventDefault();
        this.contextLost = true;
      });
      c.addEventListener('webglcontextrestored', () => {
        try {
          this.glr = new StudioRenderer(this.canvas);
          this.resize();
          this.contextLost = false;
        } catch (err) {
          window.location.reload();
        }
      });
      window.addEventListener('pagehide', e => {
        if (e.persisted) return;
        try {
          const ext = this.glr && this.glr.gl && this.glr.gl.getExtension('WEBGL_lose_context');
          if (ext) ext.loseContext();
        } catch (_) {}
      });
      c.addEventListener('contextmenu', e => e.preventDefault());

      c.addEventListener('pointerdown', e => {
        this.audio.unlock();
        if (this.inTitle || this.activeModal) return;
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.pointers.size === 2) {
          this.cancelDrag(false);
          this.isOrbiting = false;
          this.primaryId = null;
          const pts = Array.from(this.pointers.values());
          this.pinchDist0 = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
          this.pinchZoom0 = this.targetZoom;
          this.pinchAngle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
          return;
        }
        if (this.primaryId !== null) return;
        this.primaryId = e.pointerId;
        this.primaryType = e.pointerType;
        this.downPos = { x: e.clientX, y: e.clientY };
        this.lastPos = { x: e.clientX, y: e.clientY };
        this.downTime = performance.now();
        this.orbitButton = e.button;

        if (e.button === 1 || e.button === 2) { this.isOrbiting = true; return; }
        if (this.armedBooster && this.phase === 'playing') {
          const hit = this.hitTestOccupiedCell(e.clientX, e.clientY);
          this.hoveredBoosterKeys = hit ? findRocketCluster(this.cells, hit, this.armedBooster === 'tripleRocket' ? 3 : 1) : [];
          this.isOrbiting = true;
          return;
        }
        if (this.phase === 'playing' || this.phase === 'resolving') {
          const slot = this.hitTestTray(e.clientX, e.clientY);
          if (slot !== null) {
            this.startDrag(slot, e.clientX, e.clientY, e.pointerType);
            return;
          }
        }
        this.isOrbiting = true;
      });

      window.addEventListener('pointermove', e => {
        if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this.pointers.size >= 2) {
          const pts = Array.from(this.pointers.values());
          const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
          this.targetZoom = clamp(this.pinchZoom0 * (this.pinchDist0 / dist), 0.74, 1.38);
          const ang = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
          let da = ang - this.pinchAngle;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          this.targetYaw += da * 0.9;
          this.pinchAngle = ang;
          return;
        }
        if (this.primaryId === null && this.phase === 'playing' && e.pointerType === 'mouse' && !this.inTitle && !this.activeModal) {
          if (this.armedBooster) {
            const hit = this.hitTestOccupiedCell(e.clientX, e.clientY);
            this.hoveredBoosterKeys = hit ? findRocketCluster(this.cells, hit, this.armedBooster === 'tripleRocket' ? 3 : 1) : [];
          } else if (this.selectedSlot !== null && this.tray[this.selectedSlot]) {
            const nh = this.findClosestEmptyCell(e.clientX, e.clientY, 0);
            if (nh !== this.hoveredCellKey) {
              this.hoveredCellKey = nh;
              this.refreshHoverMatches(this.tray[this.selectedSlot]);
            }
          }
          this.syncCursor(e.clientX, e.clientY);
          return;
        }
        if (e.pointerId !== this.primaryId) return;
        if (this.dragSlot !== null) { this.updateDrag(e.clientX, e.clientY); this.syncCursor(e.clientX, e.clientY); return; }
        if (this.isOrbiting) {
          const dx = e.clientX - this.lastPos.x, dy = e.clientY - this.lastPos.y;
          this.lastPos = { x: e.clientX, y: e.clientY };
          if (Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 6 || this.orbitButton !== 0) {
            this.targetYaw -= dx * 0.0068;
            this.targetPitch = clamp(this.targetPitch + dy * 0.0054, 0.46, 1.26);
            this.syncCursor(e.clientX, e.clientY);
          }
        }
      });

      const onUp = e => {
        this.pointers.delete(e.pointerId);
        if (e.pointerId !== this.primaryId) return;
        const moved = Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y);
        const wasTap = moved < 12 && (performance.now() - this.downTime) < 360 && e.button === 0;
        this.primaryId = null;

        if (this.dragSlot !== null) {
          const slot = this.dragSlot;
          const target = this.hoveredCellKey;
          if (target && this.phase === 'playing') {
            this.commitPlacement(slot, target, this.dragPos.slice(), this.dragRotY);
          } else if (wasTap && this.phase === 'playing') {
            this.cancelDrag(false);
            this.selectedSlot = this.selectedSlot === slot ? null : slot;
            this.syncHud();
          } else {
            this.cancelDrag(true);
          }
          this.syncCursor(e.clientX, e.clientY);
          return;
        }
        if (this.isOrbiting) {
          this.isOrbiting = false;
          this.syncCursor(e.clientX, e.clientY);
          if (wasTap && this.phase === 'playing') {
            if (this.armedBooster) {
              const hit = this.hitTestOccupiedCell(e.clientX, e.clientY);
              if (hit) {
                const targets = findRocketCluster(this.cells, hit, this.armedBooster === 'tripleRocket' ? 3 : 1);
                if (targets.length && this.spendBooster(this.armedBooster)) {
                  this.armedBooster = null;
                  this.hoveredBoosterKeys = [];
                  this.executeRocketSalvo(targets, false);
                  return;
                }
              }
              this.cancelBooster();
            } else if (this.selectedSlot !== null && this.tray[this.selectedSlot]) {
              const empty = this.findClosestEmptyCell(e.clientX, e.clientY, 0);
              if (empty) {
                const slot = this.selectedSlot;
                const wp = this.trayWorldPos(slot);
                this.commitPlacement(slot, empty, [wp[0], wp[1] + 0.55, wp[2]], this.camYaw);
              } else {
                this.selectedSlot = null;
                this.hoveredCellKey = null;
                this.hoveredMatchKeys = [];
                this.hoveredWillClear = false;
                this.syncHud();
              }
            } else {
              const locked = this.hitTestLockedCell(e.clientX, e.clientY);
              if (locked) {
                this.audio.playReturn();
                const ca = this.cellAnim.get(locked.key);
                this.scheduleTask(0.24, 0, null, t => { ca.rootY = Math.sin(t * Math.PI * 2) * 0.08 * (1 - t); }, () => { ca.rootY = 0; });
                const sp = this.project(locked.x, 0.72, locked.z);
                const msg = locked.lock.type === 'frost'
                  ? 'Clear beside ice'
                  : Math.max(0, locked.lock.required - this.progress) + ' more to unlock';
                this.spawnCallout(locked.lock.type === 'frost' ? 'FROZEN' : 'LOCKED', msg, sp.x, sp.y, locked.lock.type === 'frost' ? '#19a9e5' : '#d98a00', 0.78);
              }
            }
          }
        }
      };
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);

      c.addEventListener('wheel', e => {
        e.preventDefault();
        if (this.inTitle || this.activeModal) return;
        this.targetZoom = clamp(this.targetZoom + e.deltaY * 0.00075, 0.74, 1.38);
      }, { passive: false });

      window.addEventListener('resize', () => this.resize());
      window.addEventListener('keydown', e => {
        const k = e.key.toLowerCase();
        this.heldKeys.add(k);
        if (k === 'escape') {
          if (this.activeModal) this.closeModals();
          else if (!this.inTitle && this.armedBooster) this.cancelBooster();
          else if (!this.inTitle && this.selectedSlot !== null) {
            this.selectedSlot = null;
            this.hoveredCellKey = null;
            this.hoveredMatchKeys = [];
            this.hoveredWillClear = false;
            this.syncHud();
          }
        } else if (!this.inTitle && !this.activeModal) {
          if (k === '1') this.triggerBooster('rocket');
          else if (k === '2') this.triggerBooster('tripleRocket');
          else if (k === '3') this.triggerBooster('shuffle');
          else if (k === 'r') this.resetCamera();
        }
      });
      window.addEventListener('keyup', e => this.heldKeys.delete(e.key.toLowerCase()));

      // DOM buttons
      const el = this.el;
      el.btnLevels.addEventListener('click', () => this.openModal('levels'));
      el.btnCloseLevels.addEventListener('click', () => this.closeModals());
      el.modalLevels.addEventListener('click', e => { if (e.target === el.modalLevels) this.closeModals(); });
      el.btnStartEndless.addEventListener('click', () => {
        this.audio.unlock(); this.audio.playUiTap(); this.vibe(10);
        if (this.inTitle) {
          this.hideTitle(); this.closeModals(true); this.loadLevel(0, 'endless');
          return;
        }
        this.requestConfirm(
          'Switch to Endless Zen?',
          this.mode === 'endless' ? 'Your current Endless Zen run will be reset.' : `Your current moves on Level ${this.config.level} will be lost.`,
          'Switch',
          () => { this.closeModals(true); this.loadLevel(0, 'endless'); }
        );
      });
      el.btnTitlePlay.addEventListener('click', () => {
        this.audio.unlock(); this.audio.playUiTap(); this.vibe(12); this.hideTitle();
      });
      el.btnTitleEndless.addEventListener('click', () => {
        this.audio.unlock(); this.audio.playUiTap(); this.vibe(12); this.hideTitle(); this.loadLevel(0, 'endless');
      });
      el.btnTitleLevels.addEventListener('click', () => this.openModal('levels'));
      el.btnTitleHelp.addEventListener('click', () => this.openModal('help'));
      el.btnTitleSettings.addEventListener('click', () => this.openModal('settings'));
      el.btnCloseHelp.addEventListener('click', () => this.closeModals());
      el.btnHelpOk.addEventListener('click', () => this.closeModals());
      el.modalHelp.addEventListener('click', e => { if (e.target === el.modalHelp) this.closeModals(); });
      el.btnSetHelp.addEventListener('click', () => this.openModal('help'));
      el.btnSetHome.addEventListener('click', () => {
        this.audio.unlock(); this.audio.playUiTap(); this.vibe(10);
        this.requestConfirm(
          this.mode === 'endless' ? 'Leave Endless Zen?' : `Leave Level ${this.config.level}?`,
          'Your current progress on this board will be lost.',
          'Leave',
          () => this.showTitle()
        );
      });
      el.btnConfirmCancel.addEventListener('click', () => { this.pendingConfirm = null; this.closeModals(); });
      el.modalConfirm.addEventListener('click', e => { if (e.target === el.modalConfirm) { this.pendingConfirm = null; this.closeModals(); } });
      el.btnConfirmOk.addEventListener('click', () => {
        this.audio.unlock(); this.audio.playUiTap(); this.vibe(10);
        const fn = this.pendingConfirm; this.pendingConfirm = null;
        this.closeModals(true);
        if (fn) fn();
      });
      el.togHaptics.addEventListener('click', () => this.updateSettings({ haptics: !this.save.settings.haptics }));
      el.btnSettings.addEventListener('click', () => this.openModal('settings'));
      el.btnCloseSettings.addEventListener('click', () => this.closeModals());
      el.modalSettings.addEventListener('click', e => { if (e.target === el.modalSettings) this.closeModals(); });
      el.btnMute.addEventListener('click', () => this.updateSettings({ sfx: !this.save.settings.sfx }));
      el.btnRestart.addEventListener('click', () => {
        this.audio.unlock(); this.audio.playUiTap();
        this.requestConfirm(
          this.mode === 'endless' ? 'Restart Endless Zen?' : `Restart Level ${this.config.level}?`,
          'Your current moves on this board will be reset.',
          'Restart',
          () => this.loadLevel(this.config.level || this.save.currentLevel, this.mode)
        );
      });
      el.btnCancelAim.addEventListener('click', () => { this.audio.playUiTap(); this.cancelBooster(); });
      el.btnResetView.addEventListener('click', () => this.resetCamera());
      el.boostRocket.addEventListener('click', () => this.triggerBooster('rocket'));
      el.boostTriple.addEventListener('click', () => this.triggerBooster('tripleRocket'));
      el.boostShuffle.addEventListener('click', () => this.triggerBooster('shuffle'));
      el.btnWinReplay.addEventListener('click', () => { this.audio.unlock(); this.audio.playUiTap(); this.loadLevel(this.config.level, 'levels'); });
      el.btnWinNext.addEventListener('click', () => { this.audio.unlock(); this.audio.playUiTap(); this.loadLevel(this.config.level + 1, 'levels'); });
      el.btnRescue.addEventListener('click', () => this.useRescue());
      el.btnLoseRetry.addEventListener('click', () => { this.audio.unlock(); this.audio.playUiTap(); this.loadLevel(this.config.level || this.save.currentLevel, this.mode); });
      el.togSfx.addEventListener('click', () => this.updateSettings({ sfx: !this.save.settings.sfx }));
      el.togMusic.addEventListener('click', () => this.updateSettings({ music: !this.save.settings.music }));
      el.togCb.addEventListener('click', () => this.updateSettings({ colorblind: !this.save.settings.colorblind }));
      if (el.btnThemeAuto) {
        el.btnThemeAuto.addEventListener('click', () => this.updateSettings({ themeMode: 'auto' }));
      }
      if (el.inpThemeRgb) {
        el.inpThemeRgb.addEventListener('input', e => this.updateSettings({ themeMode: 'custom', customThemeHex: e.target.value, _silent: true }));
        el.inpThemeRgb.addEventListener('change', e => this.updateSettings({ themeMode: 'custom', customThemeHex: e.target.value }));
      }
      el.btnSetRestart.addEventListener('click', () => {
        this.audio.unlock(); this.audio.playUiTap();
        this.requestConfirm(
          this.mode === 'endless' ? 'Restart Endless Zen?' : `Restart Level ${this.config.level}?`,
          'Your current moves on this board will be reset.',
          'Restart',
          () => { this.closeModals(true); this.loadLevel(this.config.level || this.save.currentLevel, this.mode); }
        );
      });
      el.btnSetCamera.addEventListener('click', () => { this.resetCamera(); this.closeModals(true); });
      el.btnResetSave.addEventListener('click', () => {
        this.audio.playUiTap();
        el.btnResetSave.classList.add('hidden');
        el.resetConfirmRow.classList.remove('hidden');
      });
      el.btnResetKeep.addEventListener('click', () => {
        this.audio.playUiTap();
        el.resetConfirmRow.classList.add('hidden');
        el.btnResetSave.classList.remove('hidden');
      });
      el.btnResetWipe.addEventListener('click', () => {
        this.audio.playUiTap();
        const keep = Object.assign({}, this.save.settings);
        this.save = defaultSave();
        this.save.settings = keep;
        this.prevCoins = this.save.coins;
        this.persist();
        this.closeModals(true);
        if (this.inTitle && this.el.titleLevelSub) this.el.titleLevelSub.textContent = 'LEVEL 1';
        this.loadLevel(1, 'levels');
      });
    }

    resize() {
      const w = Math.max(1, this.appEl.clientWidth);
      const h = Math.max(1, this.appEl.clientHeight);
      const isMobile = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const dpr = isMobile
        ? Math.min(window.devicePixelRatio || 1, 2)
        : clamp(window.devicePixelRatio || 1, 1.25, 2);
      this.viewW = w;
      this.viewH = h;
      this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.recomputeFraming();
      this.updateCamera(1);
    }

    pushOpaque(geo, m, top, side, rough, metal, cc, cast, recv, emi) {
      this.opaqueList.push([geo, m, top, side, rough, metal, cc, recv, emi]);
      if (cast) this.shadowList.push([geo, m]);
    }

    updateSimulation(dt) {
      if (this.inTitle && !this.activeModal) this.targetYaw += 0.16 * dt;
      if (!this.inTitle && !this.activeModal) {
        if (this.heldKeys.has('q') || this.heldKeys.has('arrowleft')) this.targetYaw -= 1.65 * dt;
        if (this.heldKeys.has('e') || this.heldKeys.has('arrowright')) this.targetYaw += 1.65 * dt;
      }
      this.shakeMag *= Math.exp(-15 * dt);
      if (this.shakeMag < 0.001) this.shakeMag = 0;
      this.updateCamera(1 - Math.exp(-11 * dt));

      if (this.isCameraMoved() !== this.lastCamMoved) this.syncHud();

      for (let i = this.tasks.length - 1; i >= 0; i--) {
        const tk = this.tasks[i];
        if (tk.delay > 0) { tk.delay -= dt; continue; }
        if (!tk.started) { tk.started = true; if (tk.onStart) tk.onStart(); }
        tk.elapsed += dt;
        const u = Math.min(1, tk.elapsed / tk.duration);
        if (tk.onUpdate) tk.onUpdate(u);
        if (u >= 1) {
          this.tasks.splice(i, 1);
          if (tk.onComplete) tk.onComplete();
          tk.resolve();
        }
      }

      const exp14 = 1 - Math.exp(-14 * dt);
      for (const [key, ca] of this.cellAnim) {
        if (Math.abs(ca.squash) > 0.0005 || Math.abs(ca.squashVel) > 0.0005) {
          ca.squashVel += (-220 * ca.squash - 16 * ca.squashVel) * dt;
          ca.squash += ca.squashVel * dt;
        } else { ca.squash = 0; ca.squashVel = 0; }
        const showHints = this.mode === 'levels' && this.config && this.config.level <= 5;
        const preview = showHints && this.hoveredCellKey !== null && this.hoveredMatchKeys.includes(key);
        const wantBob = preview ? (this.hoveredWillClear ? 0.16 : 0.09) + Math.sin(this.time * 8.5) * 0.045 : 0;
        ca.bobY = lerp(ca.bobY, wantBob, exp14);
      }

      const exp12 = 1 - Math.exp(-12 * dt);
      for (let i = 0; i < 3; i++) {
        const ta = this.trayAnim[i];
        if (ta.spawn < 1) {
          if (ta.delay > 0) ta.delay -= dt;
          else ta.spawn = Math.min(1, ta.spawn + dt * 3.8);
        } else {
          const wantLift = this.selectedSlot === i
            ? 0.48 + Math.sin(this.time * 5.2) * 0.08
            : (this.tutorial && this.tutorial.slotIndex === i && this.dragSlot === null)
              ? 0.14 + Math.sin(this.time * 4.2) * 0.09 : 0;
          ta.lift = lerp(ta.lift, wantLift, exp12);
          ta.scale = lerp(ta.scale, this.selectedSlot === i ? 1.09 : 1.0, exp12);
        }
      }

      if (this.dragSlot !== null) {
        const px = this.dragPos[0], pz = this.dragPos[2];
        const f = 1 - Math.exp(-26 * dt);
        const fy = 1 - Math.exp(-18 * dt);
        this.dragPos[0] = lerp(this.dragPos[0], this.dragTarget[0], f);
        this.dragPos[1] = lerp(this.dragPos[1], this.dragTarget[1], fy);
        this.dragPos[2] = lerp(this.dragPos[2], this.dragTarget[2], f);
        const vf = 1 - Math.exp(-14 * dt);
        this.dragVel[0] = lerp(this.dragVel[0], (this.dragPos[0] - px) / dt, vf);
        this.dragVel[2] = lerp(this.dragVel[2], (this.dragPos[2] - pz) / dt, vf);
        const hexStep = Math.PI / 3;
        const wantRot = this.hoveredCellKey ? Math.round(this.camYaw / hexStep) * hexStep : this.camYaw;
        this.dragRotY = lerp(this.dragRotY, wantRot, 1 - Math.exp(-18 * dt));
        this.dragScale = lerp(this.dragScale, this.hoveredWillClear ? 1.06 : 1.03, 1 - Math.exp(-16 * dt));
      }

      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        if (r.delay > 0) { r.delay -= dt; continue; }
        if (!r.launched) { r.launched = true; this.audio.playRocketLaunch(); }
        r.elapsed += dt;
        const t = Math.min(1, r.elapsed / r.duration);
        const e = t * t * (2.2 - 1.2 * t);
        const ie = 1 - e;
        r.pos[0] = ie * ie * r.p0[0] + 2 * ie * e * r.p1[0] + e * e * r.p2[0];
        r.pos[1] = ie * ie * r.p0[1] + 2 * ie * e * r.p1[1] + e * e * r.p2[1];
        r.pos[2] = ie * ie * r.p0[2] + 2 * ie * e * r.p1[2] + e * e * r.p2[2];
        const tx = 2 * ie * (r.p1[0] - r.p0[0]) + 2 * e * (r.p2[0] - r.p1[0]);
        const ty = 2 * ie * (r.p1[1] - r.p0[1]) + 2 * e * (r.p2[1] - r.p1[1]);
        const tz = 2 * ie * (r.p1[2] - r.p0[2]) + 2 * e * (r.p2[2] - r.p1[2]);
        const tl = 1 / (Math.hypot(tx, ty, tz) || 1);
        r.dir[0] = tx * tl; r.dir[1] = ty * tl; r.dir[2] = tz * tl;
        r.smokeAcc += dt;
        if (r.smokeAcc >= 0.028) {
          r.smokeAcc = 0;
          this.spawnSmoke(r.pos[0] - r.dir[0] * 0.9, r.pos[1] - r.dir[1] * 0.9, r.pos[2] - r.dir[2] * 0.9, 0.7);
        }
        if (t >= 1) {
          this.rockets.splice(i, 1);
          r.onImpact();
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) { this.particles.splice(i, 1); continue; }
        p.vy -= p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.rx += p.vrx * dt; p.ry += p.vry * dt; p.rz += p.vrz * dt;
      }

      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        w.life += dt;
        if (w.life >= w.maxLife) { this.waves.splice(i, 1); continue; }
        const u = easeOutCubic(w.life / w.maxLife);
        w.s = lerp(w.s0, w.s1, u);
        w.a = (1 - u) * w.a0;
      }
    }

    renderScene() {
      const r = this.glr;
      const g = r.geo;
      const th = this.theme;
      const cb = this.save.settings.colorblind;

      this.matIdx = 0;
      this.opaqueList.length = 0;
      this.shadowList.length = 0;
      this.transList.length = 0;
      this.unlitList.length = 0;
      this.decalList.length = 0;

      // 1. Distant low-contrast parallax backdrop hex pads
      for (const bh of this.backdropHexes) {
        const by = bh.baseY + Math.sin(this.time * bh.spd + bh.ph) * 0.42;
        const m = M4.fromTRSY(this.allocMat(), bh.x, by, bh.z, bh.ry, bh.s, bh.s * 1.4, bh.s);
        this.pushOpaque(g.trayPad, m, th.trayPadRgb, th.plinthBaseRgb, 0.72, 0, 0, false, false, null);
      }

      // 2. Sculpted board cells, recessed dishes, stacks, frost ice & golden locks
      const lowFree = [];
      for (const c of this.cells.values()) {
        const ca = this.cellAnim.get(c.key);
        const ps = ca.popScale;
        const ry = ca.rootY;
        const baseM = M4.fromTRSY(this.allocMat(), c.x, ry, c.z, 0, ps, ps, ps);
        this.pushOpaque(g.plinthBody, baseM, th.plinthTopRgb, th.plinthSideRgb, 0.56, 0.02, 0, true, true, null);
        this.pushOpaque(g.plinthFoot, baseM, th.plinthBaseRgb, th.plinthBaseRgb, 0.72, 0.03, 0, true, true, null);
        this.pushOpaque(g.socketDish, baseM, th.socketInnerRgb, th.socketInnerRgb, 0.72, 0.01, 0, false, true, null);
        this.pushOpaque(g.socketRim, baseM, th.socketRimRgb, th.plinthTopRgb, 0.38, 0.02, 0.12, false, true, null);

        if (c.lock.type === 'frost') {
          const fs = ps * (1 + Math.sin(this.time * 2.2 + c.x) * 0.012);
          const fm = M4.fromTRSY(this.allocMat(), c.x, ry, c.z, 0, fs, ps, fs);
          this.shadowList.push([g.frostSlab, fm]);
          this.transList.push([g.frostSlab, fm, FROST_COL, FROST_COL, 0.14, 0.02, 1.0, 0.86, true, FROST_EMI]);
          this.pushOpaque(g.frostEmblem, fm, FROST_RIDGE, FROST_RIDGE, 0.22, 0.05, 0.4, false, false, FROST_RIDGE_EMI);
        } else if (c.lock.type === 'threshold') {
          this.pushOpaque(g.lockPlate, baseM, LOCK_GOLD, th.plinthBaseRgb, 0.30, 0.42, 0.35, true, true, null);
          const dm = M4.fromTRSY(this.allocMat(), c.x, ry + 0.214 * ps, c.z, this.camYaw, 1.16 * ps, 1, 1.16 * ps);
          this.decalList.push([dm, r.getLockDecalTex(c.lock.required - this.progress), 1.0]);
        } else if (c.tiles.length > 0) {
          const sy = Math.max(0.76, 1 + ca.squash + ca.inflate * 0.65) * ps;
          const sxz = Math.max(0.84, 1 - ca.squash * 0.45 + ca.inflate) * ps;
          const by = ry + ca.bobY;
          for (let i = 0; i < c.tiles.length; i++) {
            const def = TILE_COLORS[c.tiles[i] % TILE_COLORS.length];
            const tm = M4.fromTRSY(this.allocMat(), c.x, by + i * TILE_PITCH * sy, c.z, 0, sxz, sy, sxz);
            this.pushOpaque(g.tile, tm, def.topRgb, def.rgb, 0.30, 0.03, 0.16, true, true, null);
          }
          if (!ca.badgeHidden) {
            const info = getTopRun(c.tiles);
            if (info) {
              const topY = by + ((c.tiles.length - 1) * TILE_PITCH + TILE_HEIGHT + 0.008) * sy;
              const dm = M4.fromTRSY(this.allocMat(), c.x, topY, c.z, this.camYaw, 1.18 * sxz, 1, 1.18 * sxz);
              this.decalList.push([dm, r.getCapBadgeTex(info.color, info.count, cb), 1.0]);
            }
          }
        } else if (this.phase === 'playing' && !this.armedBooster) {
          lowFree.push(c);
        }
      }

      // 3. Camera-anchored 3-slot foreground piece tray (hidden on Title Screen)
      if (!this.inTitle) for (let i = 0; i < 3; i++) {
        const wp = this.trayWorldPos(i);
        const tiles = this.tray[i];
        const ta = this.trayAnim[i];
        const padS = this.trayScale * (tiles ? 1.0 : 0.84);
        const pm = M4.fromTRSY(this.allocMat(), wp[0], wp[1], wp[2], this.camYaw, padS, padS, padS);
        this.pushOpaque(g.trayPad, pm, th.trayPadRgb, th.plinthSideRgb, 0.50, 0.02, 0, true, true, null);
        const prm = M4.fromTRSY(this.allocMat(), wp[0], wp[1] - 0.04 * padS, wp[2], this.camYaw, padS * 1.01, padS, padS * 1.01);
        this.pushOpaque(g.socketRim, prm, th.socketRimRgb, th.plinthTopRgb, 0.38, 0.02, 0.12, false, true, null);

        if (!tiles || !tiles.length || this.dragSlot === i) continue;
        let stScale = this.trayScale * ta.scale;
        let stLift = ta.lift;
        if (ta.spawn < 1) {
          stScale = Math.max(0.001, easeOutBack(ta.spawn)) * this.trayScale;
          stLift = (1 - easeOutCubic(ta.spawn)) * 0.85 * this.trayScale;
        }
        const sm = M4.fromTRSY(this.allocMat(), wp[0], wp[1] + 0.003, wp[2], this.camYaw, 1.86 * this.trayScale, 1, 1.86 * this.trayScale);
        this.decalList.push([sm, r.shadowBlobTex, 0.34]);

        for (let j = 0; j < tiles.length; j++) {
          const def = TILE_COLORS[tiles[j] % TILE_COLORS.length];
          const tm = M4.fromTRSY(this.allocMat(), wp[0], wp[1] + stLift + j * TILE_PITCH * stScale, wp[2], this.camYaw, stScale, stScale, stScale);
          this.pushOpaque(g.tile, tm, def.topRgb, def.rgb, 0.30, 0.03, 0.16, true, true, null);
        }
        const info = getTopRun(tiles);
        if (info && stScale > 0.2) {
          const topY = wp[1] + stLift + ((tiles.length - 1) * TILE_PITCH + TILE_HEIGHT + 0.008) * stScale;
          const dm = M4.fromTRSY(this.allocMat(), wp[0], topY, wp[2], this.camYaw, 1.18 * stScale, 1, 1.18 * stScale);
          this.decalList.push([dm, r.getCapBadgeTex(info.color, info.count, cb), 1.0]);
        }
      }

      // 4. Actively dragged stack with pendulum shear tilt + soft contact shadow
      if (this.dragSlot !== null && this.tray[this.dragSlot]) {
        const tiles = this.tray[this.dragSlot];
        const ds = this.dragScale;
        const lc = Math.cos(-this.dragRotY), ls = Math.sin(-this.dragRotY);
        const lvx = this.dragVel[0] * lc - this.dragVel[2] * ls;
        const lvz = this.dragVel[0] * ls + this.dragVel[2] * lc;
        const shX = clamp(-lvx * 0.0085, -0.065, 0.065);
        const shZ = clamp(-lvz * 0.0085, -0.065, 0.065);
        const wc = Math.cos(this.dragRotY), ws = Math.sin(this.dragRotY);

        for (let i = 0; i < tiles.length; i++) {
          const def = TILE_COLORS[tiles[i] % TILE_COLORS.length];
          const lx = shX * i * ds, lz = shZ * i * ds;
          const wx = this.dragPos[0] + lx * wc + lz * ws;
          const wz = this.dragPos[2] - lx * ws + lz * wc;
          const tm = M4.fromTRSY(this.allocMat(), wx, this.dragPos[1] + i * TILE_PITCH * ds, wz, this.dragRotY, ds, ds, ds);
          this.pushOpaque(g.tile, tm, def.topRgb, def.rgb, 0.28, 0.03, 0.20, true, false, null);
        }
        const info = getTopRun(tiles);
        if (info) {
          const topI = tiles.length - 1;
          const lx = shX * topI * ds, lz = shZ * topI * ds;
          const wx = this.dragPos[0] + lx * wc + lz * ws;
          const wz = this.dragPos[2] - lx * ws + lz * wc;
          const dm = M4.fromTRSY(this.allocMat(), wx, this.dragPos[1] + (topI * TILE_PITCH + TILE_HEIGHT + 0.008) * ds, wz, this.camYaw, 1.18 * ds, 1, 1.18 * ds);
          this.decalList.push([dm, r.getCapBadgeTex(info.color, info.count, cb), 1.0]);
        }
        if (this.hoveredCellKey) {
          const hc = this.cells.get(this.hoveredCellKey);
          this.decalList.push([M4.fromTRSY(this.allocMat(), hc.x, 0.009, hc.z, 0, 1.78, 1, 1.78), r.shadowBlobTex, 0.44]);
        } else {
          this.decalList.push([M4.fromTRSY(this.allocMat(), this.dragPos[0], 0.068, this.dragPos[2], 0, 2.08, 1, 2.08), r.shadowBlobTex, 0.24]);
        }
      }

      // 5. Transient dropping/shuffling stacks, flipping chips, zip-popping chips & unlock lids
      for (const fs of this.flyingStacks) {
        for (let i = 0; i < fs.tiles.length; i++) {
          const def = TILE_COLORS[fs.tiles[i] % TILE_COLORS.length];
          const tm = M4.fromTRSY(this.allocMat(), fs.x, fs.y + i * TILE_PITCH, fs.z, fs.ry, 1, 1, 1);
          this.pushOpaque(g.tile, tm, def.topRgb, def.rgb, 0.30, 0.03, 0.16, true, true, null);
        }
      }
      const halfH = TILE_HEIGHT * 0.5;
      for (const ch of this.flyingChips) {
        const def = TILE_COLORS[ch.color % TILE_COLORS.length];
        const piv = M4.fromAxisAngleTranslate(this.allocMat(), ch.x, ch.y, ch.z, ch.ax, 0, ch.az, ch.angle);
        // Shift chip vertically so axis passes through exact center-of-mass
        piv[12] -= piv[4] * halfH;
        piv[13] -= piv[5] * halfH;
        piv[14] -= piv[6] * halfH;
        this.pushOpaque(g.tile, piv, def.topRgb, def.rgb, 0.28, 0.03, 0.22, true, false, null);
      }
      for (const pop of this.poppingChips) {
        const def = TILE_COLORS[pop.color % TILE_COLORS.length];
        const pm = M4.fromTRSY(this.allocMat(), pop.x, pop.y, pop.z, pop.ry, pop.s, pop.s, pop.s);
        this.pushOpaque(g.tile, pm, def.topRgb, def.rgb, 0.26, 0.03, 0.25, false, false, def.rimRgb);
      }
      for (const fl of this.flyingLocks) {
        const lm = M4.fromTRSY(this.allocMat(), fl.x, fl.y, fl.z, fl.ry, fl.s, fl.s, fl.s);
        this.pushOpaque(g.lockPlate, lm, LOCK_GOLD, th.plinthBaseRgb, 0.28, 0.45, 0.4, false, false, null);
        const fdm = M4.fromTRSY(this.allocMat(), fl.x, fl.y + 0.214 * fl.s, fl.z, fl.ry, 1.16 * fl.s, 1, 1.16 * fl.s);
        this.decalList.push([fdm, r.getLockDecalTex(0), Math.min(1, fl.s * 1.4)]);
      }

      // 6. Diving 3D Rocket booster assemblies
      for (const rk of this.rockets) {
        if (!rk.launched) continue;
        const rm = M4.fromUpSpin(this.allocMat(), rk.pos[0], rk.pos[1], rk.pos[2], rk.dir[0], rk.dir[1], rk.dir[2], rk.elapsed * 9.5, 1.04);
        this.pushOpaque(g.rocketHull, rm, ROCKET_BODY, ROCKET_BODY, 0.24, 0.08, 0.25, true, false, null);
        this.pushOpaque(g.rocketAccent, rm, rk.accent, rk.accent, 0.22, 0.1, 0.3, true, false, null);
        this.pushOpaque(g.rocketNozzle, rm, ROCKET_NOZZLE, ROCKET_NOZZLE, 0.34, 0.72, 0.1, false, false, null);
        this.pushOpaque(g.rocketGold, rm, ROCKET_GOLD, ROCKET_GOLD, 0.24, 0.6, 0.25, false, false, null);
        this.pushOpaque(g.rocketGlass, rm, ROCKET_GLASS, ROCKET_GLASS, 0.09, 0.05, 1.0, false, false, null);

        const flScale = 0.85 + Math.sin(this.time * 48) * 0.28;
        const flOff = M4.fromTRSY(this.allocMat(), 0, -0.74, 0, 0, flScale, flScale, flScale);
        const fm = M4.multiply(this.allocMat(), rm, flOff);
        this.unlitList.push([g.rocketFlameOut, fm, ROCKET_FLAME_OUT, 0.92, false]);
        this.unlitList.push([g.rocketFlameIn, fm, ROCKET_FLAME_IN, 0.98, false]);
      }

      // 7. Particles (hex chip confetti debris, sparkling diamond flecks, soft smoke puffs)
      for (const p of this.particles) {
        const u = p.life / p.maxLife;
        const s = Math.max(0.001, lerp(p.s0, p.s1, u * u));
        const pm = M4.fromEulerXYZ(this.allocMat(), p.x, p.y, p.z, p.rx, p.ry, p.rz, s);
        const a = p.fade ? (1 - u) * p.alpha : p.alpha;
        if (p.kind === 'spark') {
          this.unlitList.push([g.spark, pm, p.top, a, false]);
        } else if (p.kind === 'smoke') {
          this.transList.push([g.smoke, pm, p.top, p.side, 0.94, 0, 0, a, false, null]);
        } else if (p.fade) {
          this.transList.push([g.shard, pm, p.top, p.side, 0.25, 0.12, 0.2, a, false, null]);
        } else {
          this.pushOpaque(g.shard, pm, p.top, p.side, 0.28, 0.04, 0.18, false, false, null);
        }
      }

      // 8. Hover preview bezel, shared-edge match links, booster target rings, low-space pulse & Level 1 halo
      const activeTiles = this.dragSlot !== null ? this.tray[this.dragSlot] : (this.selectedSlot !== null ? this.tray[this.selectedSlot] : null);
      if (this.hoveredCellKey && activeTiles) {
        const showMatchHints = this.mode === 'levels' && this.config && this.config.level <= 5;
        const hc = this.cells.get(this.hoveredCellKey);
        const info = getTopRun(activeTiles);
        const accent = (showMatchHints && this.hoveredMatchKeys.length > 0 && info) ? TILE_COLORS[info.color % TILE_COLORS.length].topRgb : WHITE3;
        const willClearHint = showMatchHints && this.hoveredWillClear;
        const pulse = willClearHint ? 1.04 + Math.sin(this.time * 11) * 0.052 : 1 + Math.sin(this.time * 7.2) * 0.036;
        this.unlitList.push([g.hoverRing, M4.fromTRSY(this.allocMat(), hc.x, 0.024, hc.z, 0, pulse, 1, pulse), willClearHint ? WHITE3 : accent, 0.95, false]);
        if (showMatchHints) {
          const linkSy = (willClearHint ? 1.24 : 1.0) * (0.88 + Math.sin(this.time * 8.5) * 0.16);
          for (const nk of this.hoveredMatchKeys) {
            const nc = this.cells.get(nk);
            const ang = Math.atan2(nc.x - hc.x, nc.z - hc.z);
            const bm = M4.fromTRSY(this.allocMat(), (hc.x + nc.x) * 0.5, 0.145, (hc.z + nc.z) * 0.5, ang, 1, linkSy, linkSy);
            this.unlitList.push([g.linkBar, bm, accent, 0.96, false]);
            const nm = M4.fromTRSY(this.allocMat(), nc.x, 0.022, nc.z, 0, pulse * 0.99, 1, pulse * 0.99);
            this.unlitList.push([g.hoverRing, nm, accent, willClearHint ? 0.94 : 0.72, false]);
          }
        }
      }

      if (this.armedBooster && this.hoveredBoosterKeys.length) {
        const bp = 1.02 + Math.sin(this.time * 9.5) * 0.055;
        for (const bk of this.hoveredBoosterKeys) {
          const bc = this.cells.get(bk);
          if (bc) this.unlitList.push([g.hoverRing, M4.fromTRSY(this.allocMat(), bc.x, 0.03, bc.z, 0, bp, 1, bp), RING_RED, 0.92, false]);
        }
      }

      if (!this.inTitle && this.tutorial && this.phase === 'playing') {
        const tc = this.cells.get(this.tutorial.targetKey);
        if (tc && tc.tiles.length === 0 && this.hoveredCellKey !== tc.key) {
          const tp = 1 + Math.sin(this.time * 5.2) * 0.05;
          this.unlitList.push([g.hoverRing, M4.fromTRSY(this.allocMat(), tc.x, 0.03, tc.z, 0, tp, 1, tp), RING_MINT, 0.58 + Math.sin(this.time * 5.2) * 0.28, false]);
        }
      }

      if (!this.inTitle && lowFree.length > 0 && lowFree.length <= 2) {
        const op = 0.34 + Math.sin(this.time * 4.4) * 0.22;
        for (const ec of lowFree) {
          if (ec.key !== this.hoveredCellKey) {
            this.unlitList.push([g.hoverRing, M4.fromTRSY(this.allocMat(), ec.x, 0.02, ec.z, 0, 1, 1, 1), RING_AMBER, op, false]);
          }
        }
      }

      for (const w of this.waves) {
        this.unlitList.push([g.wave, M4.fromTRSY(this.allocMat(), w.x, w.y, w.z, 0, w.s, 1, w.s), w.col, w.a, true]);
      }

      // --- Pass A: Soft directional orthographic depth shadow map ---
      r.beginShadowPass(this.lightVP);
      for (const s of this.shadowList) r.drawDepth(s[0], s[1]);

      // --- Pass B: Sunlit gradient backdrop, shadow floor, PBR geometry, accents & decals ---
      r.beginMainPass(this.canvas.width, this.canvas.height, th);
      r.beginFloor(this.vp, this.lightVP, this.floorMat, th);

      r.beginPbr(this.vp, this.lightVP, this.camPos, this.keyDir, this.rimDir, this.fillDir, th, false);
      for (const o of this.opaqueList) r.drawPbr(o[0], o[1], o[2], o[3], o[4], o[5], o[6], 1.0, o[7], o[8]);

      if (this.transList.length) {
        r.beginPbr(this.vp, this.lightVP, this.camPos, this.keyDir, this.rimDir, this.fillDir, th, true);
        for (const t of this.transList) r.drawPbr(t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8], t[9]);
      }

      if (this.unlitList.length) {
        let curDouble = null;
        for (const u of this.unlitList) {
          if (u[4] !== curDouble) { curDouble = u[4]; r.beginUnlit(this.vp, curDouble); }
          r.drawUnlit(u[0], u[1], u[2], u[3]);
        }
      }

      if (this.decalList.length) {
        r.beginDecals(this.vp);
        for (const d of this.decalList) r.drawDecal(d[0], d[1], d[2]);
        r.endDecals();
      }
    }

    frame(now) {
      this.raf = requestAnimationFrame(t => this.frame(t));
      if (this.contextLost) return;
      const dt = clamp((now - this.lastFrame) / 1000, 0.001, 0.05);
      this.lastFrame = now;
      this.time += dt;
      this.updateSimulation(dt);
      this.renderScene();
      this.updateTutorialOverlay(now);
    }
  }

  function bootGame(attempt = 0) {
    try {
      new HexellentGame();
      try { sessionStorage.removeItem('hexellent_gl_retry'); } catch (_) {}
    } catch (err) {
      const isGlErr = err && /webgl/i.test(String(err.message || ''));
      if (isGlErr && attempt < 2) {
        setTimeout(() => bootGame(attempt + 1), attempt === 0 ? 180 : 450);
        return;
      }
      if (isGlErr) {
        try {
          if (!sessionStorage.getItem('hexellent_gl_retry')) {
            sessionStorage.setItem('hexellent_gl_retry', '1');
            window.location.reload();
            return;
          }
        } catch (_) {}
      }
      console.error(err);
    }
  }
  bootGame();
})();
